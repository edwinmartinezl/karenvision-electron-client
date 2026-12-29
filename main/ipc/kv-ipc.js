const { ipcMain, dialog, BrowserWindow } = require("electron");

const {
  normalizeBaseUrl,
  generateInstanceId,
  readClientConfig,
  writeClientConfig
} = require("../config/client-config");
const { readI18nCache, writeI18nCache } = require("../config/i18n-cache");
const {
  runtimeState,
  clearRuntimeSession,
  setRuntimeSession,
  getWindowStats,
  getSessionInfoPayload
} = require("../session/runtime-state");
const { apiRequest, callViewApi } = require("../api/api-client");
const { createViewerWindow, createDetachedWindow, isDetachedWindowOpen } = require("../windows/viewer-window");
const { viewerWindows } = require("../windows/window-state");
const { ensurePlaybackProxy } = require("../playback/playback-proxy");
const { scheduleCodeSessionRefresh, stopCodeSessionRefresh } = require("../session/code-session-refresh");

const IS_UI_ONLY = process.env.KV_DEV_UI_ONLY === "1";

// API key del cliente: la que entrega el servidor al conectarse (/client/provision, guardada en config.json)
// o KV_API_KEY. El build ya no busca api_keys.json de desarrollo en el disco (reporte 099).
function _resolveApiKey() {
  const cfg = readClientConfig();
  if (cfg.api_key) return cfg.api_key;
  const envKey = String(process.env.KV_API_KEY || "").trim();
  return envKey || null;
}

// Resolve the elevation PIN for sensitive operations (storage path, restore, etc).
// Priority: client config → KV_ELEVATION_CODE env.
function _resolveElevationCode() {
  const cfg = readClientConfig();
  if (cfg.elevation_code) return String(cfg.elevation_code).trim();
  const envCode = String(process.env.KV_ELEVATION_CODE || "").trim();
  return envCode || null;
}

// Returns the client_instance_id, generating and persisting one if missing.
function _resolveInstanceId() {
  const cfg = readClientConfig();
  if (cfg.client_instance_id) return cfg.client_instance_id;
  const id = generateInstanceId();
  writeClientConfig({ client_instance_id: id });
  return id;
}

// Build the standard sender headers for every SDK request.
function _senderHeaders() {
  return {
    "x-sender-type": "ui",
    "x-sender-id":   _resolveInstanceId(),
  };
}

function createUiOnlyMockLoginBody() {
  return {
    ok: true,
    session_token: "dev-session",
    expires_in: 3600,
    client: {
      label: "DEV CLIENT",
      max_groups: 25,
      max_windows: 4
    }
  };
}

function registerKvIpcHandlers() {
  ipcMain.handle("kv:config:get", async () => {
    return { ok: true, ...readClientConfig() };
  });

  ipcMain.handle("kv:config:set", async (_event, payload) => {
    try {
      const normalized = normalizeBaseUrl(payload && payload.base_url);
      writeClientConfig(normalized);
      if (runtimeState.session && runtimeState.session.baseUrl !== normalized) {
        clearRuntimeSession();
      }
      return { ok: true, base_url: normalized };
    } catch (err) {
      return { ok: false, error: String(err && err.message ? err.message : err) };
    }
  });

  ipcMain.handle("kv:view:session-info", async () => {
    return getSessionInfoPayload();
  });

  ipcMain.handle("kv:i18n:read-cache", async (_event, payload) => {
    const cached = readI18nCache(payload && payload.locale);
    return cached ? { ok: true, ...cached } : { ok: false };
  });

  // Idioma activo y textos de la pantalla, sin sesión: la pantalla de acceso
  // los necesita antes de entrar (son públicos en la API). Solo estas dos rutas.
  ipcMain.handle("kv:i18n:fetch", async (_event, payload) => {
    const what = payload && payload.what;
    const pathName = what === "status" ? "/system/locale/status"
      : what === "translations" ? "/system/locale/translations" : null;
    if (!pathName) return { ok: false, error: "invalid_request" };
    try {
      const baseUrl = (runtimeState.session && runtimeState.session.baseUrl)
        || readClientConfig().base_url
        || "";
      const query = what === "translations" ? { locale: String((payload && payload.locale) || "es") } : undefined;
      const result = await apiRequest({ baseUrl, method: "GET", pathName, query, headers: _senderHeaders() });
      return { ok: result.okHttp, status: result.status, data: result.data };
    } catch (err) {
      return { ok: false, error: "network_error", detail: String(err && err.message ? err.message : err) };
    }
  });

  ipcMain.handle("kv:i18n:write-cache", async (_event, payload) => {
    const ok = writeI18nCache(payload && payload.locale, (payload && payload.translations) || {});
    return { ok };
  });

  // Reconexión al servidor guardado (ya no se sondean puertos de localhost)
  // (renderer CSP blocks direct fetch to ports not in connect-src).
  ipcMain.handle("kv:client:autodiscover", async () => {
    const cfg = readClientConfig();
    if (cfg.api_key && cfg.base_url) {
      return { ok: true, found: true, base_url: cfg.base_url, api_key: cfg.api_key, already_provisioned: true };
    }

    // Sin IP incrustada (reporte 101): solo se prueba el servidor que el usuario escribió y guardó antes.
    // En el primer uso no hay ninguno y la app pide IP:puerto a mano.
    const CANDIDATES = [cfg.base_url].filter(Boolean);

    for (const candidate of CANDIDATES) {
      try {
        const normalizedUrl = normalizeBaseUrl(candidate);
        const healthResult = await apiRequest({ baseUrl: normalizedUrl, method: "GET", pathName: "/health" });
        if (!healthResult.okHttp) continue;
        const svc = healthResult.data && healthResult.data.service;
        if (svc && !String(svc).toLowerCase().includes("karen")) continue;

        // SDK found — provision
        const provResult = await apiRequest({ baseUrl: normalizedUrl, method: "POST", pathName: "/client/provision", body: {} });
        if (!provResult.okHttp || !provResult.data || !provResult.data.ok) continue;

        const { api_key } = provResult.data;
        const instanceId = cfg.client_instance_id || generateInstanceId();
        writeClientConfig({ base_url: normalizedUrl, api_key, client_instance_id: instanceId, connected_at: new Date().toISOString() });

        return { ok: true, found: true, base_url: normalizedUrl, api_key, client_instance_id: instanceId };
      } catch (_) {}
    }

    return { ok: false, found: false };
  });

  // Provision: obtain (or create) the Electron API key from the SDK.
  // Called automatically on first run or when api_key is missing from config.
  ipcMain.handle("kv:client:provision", async (_event, payload) => {
    try {
      const baseUrlRaw = (payload && payload.base_url) || readClientConfig().base_url || "";
      const baseUrl = normalizeBaseUrl(baseUrlRaw);

      const result = await apiRequest({
        baseUrl,
        method: "POST",
        pathName: "/client/provision",
        body: {},
      });

      if (!result.okHttp || !result.data || !result.data.ok) {
        return { ok: false, error: result.data?.error || "provision_failed", status: result.status };
      }

      const { api_key } = result.data;
      const cfg = readClientConfig();
      const instanceId = cfg.client_instance_id || generateInstanceId();

      writeClientConfig({
        base_url: baseUrl,
        api_key,
        client_instance_id: instanceId,
        connected_at: new Date().toISOString(),
      });

      return { ok: true, api_key, client_instance_id: instanceId, base_url: baseUrl };
    } catch (err) {
      return { ok: false, error: "network_error", detail: String(err && err.message ? err.message : err) };
    }
  });

  // Modo NVR: la primera vez se crea la clave (PIN de 6 dígitos) contra el
  // SDK; después solo se pide esa clave. Ver karenvision/api/routers/view.py.
  function _setupBaseUrl(payload) {
    const raw = (payload && payload.base_url) || readClientConfig().base_url || "";
    return normalizeBaseUrl(raw);
  }

  ipcMain.handle("kv:view:setup-status", async (_event, payload) => {
    try {
      const result = await apiRequest({
        baseUrl: _setupBaseUrl(payload),
        method: "GET",
        pathName: "/view/setup/status",
      });
      const body = result.data && typeof result.data === "object" ? result.data : {};
      if (!result.okHttp || !body.ok) {
        return { ok: false, error: body.error || "setup_status_failed", status: result.status };
      }
      // Desde la Fase 3, "configured" es la primera configuración del equipo (clave + ruta); si ya hay PIN lo dice
      // "pin_configured". La pantalla de "Crear clave" depende del PIN. Las API anteriores solo traen "configured".
      const pin = typeof body.pin_configured === "boolean" ? body.pin_configured : body.configured;
      return { ok: true, configured: Boolean(pin), setup_required: Boolean(body.setup_required) };
    } catch (err) {
      return { ok: false, error: "network_error", detail: String(err && err.message ? err.message : err) };
    }
  });

  ipcMain.handle("kv:view:setup", async (_event, payload) => {
    try {
      const code = String((payload && payload.code) || "").trim();
      const result = await apiRequest({
        baseUrl: _setupBaseUrl(payload),
        method: "POST",
        pathName: "/view/setup",
        body: { code },
      });
      const body = result.data && typeof result.data === "object" ? result.data : {};
      if (!result.okHttp || !body.ok) {
        return { ok: false, error: body.error || "setup_failed", status: result.status };
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: "network_error", detail: String(err && err.message ? err.message : err) };
    }
  });

  // Primera configuración del servidor desde la app (reporte 101). /setup/volumes y /setup/run solo están abiertos
  // mientras el servidor no tenga su primera configuración; después exigen sesión.
  ipcMain.handle("kv:setup:volumes", async (_event, payload) => {
    try {
      const result = await apiRequest({ baseUrl: _setupBaseUrl(payload), method: "GET", pathName: "/setup/volumes" });
      const body = result.data && typeof result.data === "object" ? result.data : {};
      return result.okHttp && body.ok ? { ok: true, volumes: body.volumes || [] } : { ok: false, error: body.error || "volumes_failed" };
    } catch (err) {
      return { ok: false, error: "network_error" };
    }
  });

  ipcMain.handle("kv:setup:run", async (_event, payload) => {
    try {
      const p = payload || {};
      const result = await apiRequest({
        baseUrl: _setupBaseUrl(p), method: "POST", pathName: "/setup/run", timeoutMs: 30000,
        body: { password: String(p.password || ""), admin_email: String(p.admin_email || ""),
                storage_path: String(p.storage_path || ""), create: Boolean(p.create) },
      });
      const body = result.data && typeof result.data === "object" ? result.data : {};
      if (!result.okHttp || !body.ok) {
        // El motivo concreto (p. ej. «Espacio libre insuficiente: 1.7 GB (mínimo 10 GB).») viene en details.
        const det = body.details;
        const motivos = (Array.isArray(det) ? det : (det && Array.isArray(det.errors) ? det.errors : []))
          .map((e) => (e && e.message) || "").filter(Boolean);
        const message = [body.message, ...motivos].filter(Boolean).join(" ");
        return { ok: false, error: body.error || "setup_run_failed", message: message || null };
      }
      return { ok: true, storage_path: body.storage_path };
    } catch (err) {
      return { ok: false, error: "network_error", message: "No se pudo conectar con el servidor." };
    }
  });

  ipcMain.handle("kv:view:login", async (_event, payload) => {
    try {
      const code = String((payload && payload.code) || "").trim();
      if (IS_UI_ONLY) {
        console.log("[KV][ui-only] handler=kv:view:login enabled");
        let effectiveBaseUrl = "http://ui-only.invalid";
        if (payload && payload.base_url) {
          try {
            effectiveBaseUrl = normalizeBaseUrl(payload.base_url);
          } catch (_err) {
            effectiveBaseUrl = "http://ui-only.invalid";
          }
        }
        writeClientConfig(effectiveBaseUrl);
        const mockBody = createUiOnlyMockLoginBody();
        setRuntimeSession(effectiveBaseUrl, mockBody);
        return {
          status: 200,
          base_url: effectiveBaseUrl,
          ok: true,
          session_token: mockBody.session_token,
          expires_in: mockBody.expires_in,
          client: mockBody.client,
          current_windows: viewerWindows.size,
          max_windows: 4
        };
      }

      const baseUrl = normalizeBaseUrl(payload && payload.base_url);
      const effectiveBaseUrl = baseUrl;
      writeClientConfig(effectiveBaseUrl);

      const result = await apiRequest({
        baseUrl: effectiveBaseUrl,
        method: "POST",
        pathName: "/view/login",
        body: { code }
      });

      const body = result.data && typeof result.data === "object" ? result.data : {};
      if (!result.okHttp || !body.ok) {
        clearRuntimeSession();
        return {
          status: result.status,
          ok: false,
          error: body.error || "login_failed",
          // Bloqueo por intentos fallidos (ver karenvision/api/services/view_service.py)
          attempts_left: Number.isFinite(body.attempts_left) ? body.attempts_left : null,
          retry_after: Number.isFinite(body.retry_after) ? body.retry_after : null
        };
      }

      setRuntimeSession(effectiveBaseUrl, body, { code });
      // Login manual sin usuario (código de 6 dígitos, ver colaboracion/054)
      // — se renueva solo en segundo plano para no tener que reingresar el
      // código cada 10 min mientras la app siga corriendo.
      scheduleCodeSessionRefresh(body.expires_in);
      return {
        status: result.status,
        base_url: effectiveBaseUrl,
        ...body,
        ...getWindowStats()
      };
    } catch (err) {
      return {
        ok: false,
        error: "network_error",
        detail: String(err && err.message ? err.message : err),
        status: 0
      };
    }
  });

  ipcMain.handle("kv:view:logout", async () => {
    stopCodeSessionRefresh();
    clearRuntimeSession();
    return { ok: true };
  });

  ipcMain.handle("kv:dialog:pick-folder", async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(win, {
      title: "Seleccionar carpeta de grabación",
      properties: ["openDirectory", "createDirectory"],
      buttonLabel: "Seleccionar carpeta",
    });
    if (result.canceled || !result.filePaths.length) return { ok: false };
    return { ok: true, path: result.filePaths[0] };
  });

  // Ruta de destino para exportar un clip — el usuario elige el archivo
  // exacto (no solo la carpeta), ver colaboracion/035.
  ipcMain.handle("kv:dialog:pick-save-file", async (event, payload) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const defaultName = String((payload && payload.defaultName) || "export.mp4");
    const result = await dialog.showSaveDialog(win, {
      title: "Exportar grabación",
      defaultPath: defaultName,
      buttonLabel: "Exportar",
      filters: [{ name: "Video MP4", extensions: ["mp4"] }],
    });
    if (result.canceled || !result.filePath) return { ok: false };
    return { ok: true, path: result.filePath };
  });

  ipcMain.handle("kv:view:groups", async () => {
    const response = await callViewApi("/view/groups");
    return {
      ...response,
      ...getWindowStats()
    };
  });

  ipcMain.handle("kv:client:state", async () => {
    if (IS_UI_ONLY) {
      console.log("[KV][ui-only] handler=kv:client:state enabled");
      if (!runtimeState.session) {
        const cfg = readClientConfig();
        const baseUrl = (cfg && typeof cfg.base_url === "string" && cfg.base_url.trim())
          ? cfg.base_url.trim()
          : "http://ui-only.invalid";
        setRuntimeSession(baseUrl, createUiOnlyMockLoginBody());
      }
      return {
        status: 200,
        ok: true,
        client: {
          label: "DEV CLIENT",
          rev: 1
        },
        modules: [
          { id: "view", title: "View", enabled: true }
        ],
        current_windows: viewerWindows.size,
        max_windows: 4
      };
    }

    const response = await callViewApi("/client/state");
    if (response.ok && runtimeState.session && response.client && typeof response.client === "object") {
      runtimeState.session.client = {
        ...(runtimeState.session.client || {}),
        ...response.client
      };
    }
    return {
      ...response,
      ...getWindowStats()
    };
  });

  ipcMain.handle("kv:view:state", async (_event, payload) => {
    const group = String((payload && payload.group) || "").trim();
    const response = await callViewApi("/view/state", { query: { group } });
    return {
      ...response,
      ...getWindowStats()
    };
  });

  ipcMain.handle("kv:stream:token", async (_event, payload) => {
    const channel = Number(payload && payload.channel);
    const group   = String((payload && payload.group) || "").trim();

    if (!Number.isFinite(channel) || channel < 1) {
      return { ok: false, error: "invalid_channel" };
    }
    if (!group) {
      return { ok: false, error: "group_required" };
    }

    const baseUrl = (runtimeState.session && runtimeState.session.baseUrl)
      || readClientConfig().base_url
      || "";

    // El endpoint /stream/play/{channel} ya no exige x-api-key (ver
    // karenvision/api/routers/stream.py) — solo el JWT de stream que viaja
    // como Authorization: Bearer. api_key queda como campo informativo.
    const apiKey = _resolveApiKey() || null;

    if (IS_UI_ONLY || !(runtimeState.session && runtimeState.session.sessionToken)) {
      return { ok: false, error: "not_logged_in" };
    }

    const response = await callViewApi("/view/state", { query: { group } });
    if (response.ok) {
      const streams = Array.isArray(response.contract && response.contract.streams)
        ? response.contract.streams : [];
      const entry = streams.find((s) => Number(s.channel) === channel);
      if (entry) {
        return {
          ok:         true,
          channel:    Number(entry.channel),
          token:      String(entry.token),
          expires_in: Number(entry.expires_in || 60),
          play_url:   `${baseUrl}/stream/play/${channel}`,
          api_key:    apiKey
        };
      }
    }
    // Solo un 401 real significa sesión vencida; cualquier otro fallo
    // (grupo sin cámaras, canal fuera del contrato, cámara caída) no debe
    // sacar al usuario al login.
    if (Number(response.status) === 401) {
      return { ok: false, error: "not_logged_in", status: 401 };
    }
    return {
      ok: false,
      error: response.ok ? "channel_not_in_group" : (response.error || "view_state_failed"),
      status: response.status
    };
  });

  // Info del proxy local de Playback (ver main/playback/playback-proxy.js) —
  // <video src="http://127.0.0.1:<port>/serve?path=...&token=..."> pega
  // directo ahí, que reenvía a /playback/serve con la sesión del PIN y
  // soporta Range requests, así el navegador puede pedir por partes en vez
  // de bajar el segmento entero (~150MB) antes de poder reproducir.
  ipcMain.handle("kv:playback:proxy-info", async () => {
    return ensurePlaybackProxy();
  });

  // Generic SDK API request using the admin API key — used by Commands module
  ipcMain.handle("kv:api:request", async (_event, payload) => {
    const method   = String((payload && payload.method) || "GET").toUpperCase();
    const pathName = String((payload && payload.path)   || "/version");
    const body     = (payload && typeof payload.body === "object") ? payload.body : undefined;
    const query    = (payload && typeof payload.query === "object") ? payload.query : undefined;
    // Algunos endpoints tardan mas que el timeout default de 8s — el caller
    // (renderer) pasa timeoutMs explicito para esos casos. undefined deja el
    // default de apiRequest().
    const timeoutMs = (payload && Number.isFinite(payload.timeoutMs)) ? payload.timeoutMs : undefined;
    // Clave maestra del dueño para los comandos destructivos: solo viaja en
    // la cabecera de esta llamada; no se guarda ni se escribe en ningún registro.
    const masterKey = (payload && typeof payload.masterKey === "string") ? payload.masterKey : "";

    const baseUrl = (runtimeState.session && runtimeState.session.baseUrl)
      || readClientConfig().base_url
      || "";

    const elevationCode = _resolveElevationCode();
    const sessionToken = runtimeState.session && runtimeState.session.sessionToken;
    if (!sessionToken) return { ok: false, error: "not_logged_in" };

    const result = await apiRequest({
      baseUrl, method, pathName, body, query, timeoutMs,
      headers: {
        "x-view-session": sessionToken,
        ..._senderHeaders(),
        ...(elevationCode ? { "x-kv-secret-code": elevationCode } : {}),
        ...(masterKey ? { "x-master-key": masterKey } : {})
      }
    });
    return { ok: result.okHttp, status: result.status, data: result.data };
  });

  ipcMain.handle("kv:view:duplicate-window", async (_event, payload) => {
    if (!runtimeState.session?.client) {
      return { ok: false, error: "not_logged_in", ...getWindowStats() };
    }
    const maxWindows = Number(runtimeState.session.client.max_windows || 0);
    const currentWindows = viewerWindows.size;
    if (!Number.isFinite(maxWindows) || maxWindows <= 0) {
      return { ok: false, error: "invalid_max_windows", ...getWindowStats() };
    }
    if (currentWindows >= maxWindows) {
      return { ok: false, error: "max_windows_reached", ...getWindowStats() };
    }
    const initialGroup = String((payload && payload.initialGroup) || "").trim().toLowerCase() || null;
    createViewerWindow({ useSplash: false, initialGroup });
    return { ok: true, ...getWindowStats() };
  });

  ipcMain.handle("kv:view:detach-window", async (_event, payload) => {
    const initialGroup = String((payload && payload.initialGroup) || "").trim().toLowerCase() || null;
    const result = createDetachedWindow({ initialGroup });
    return { ok: true, action: result.action, ...getWindowStats() };
  });

  ipcMain.handle("kv:view:detach-status", async () => {
    return { ok: true, isOpen: isDetachedWindowOpen() };
  });
}

module.exports = {
  registerKvIpcHandlers
};
