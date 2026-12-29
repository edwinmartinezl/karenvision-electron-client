// Pantalla de acceso estilo NVR tradicional:
//   - "setup": primer inicio, se crea la clave (PIN de 6 dígitos) con
//     POST /view/setup — solo posible mientras el SDK no tenga ninguna.
//   - "code": se pide la clave (POST /view/login).
// Ver karenvision/api/services/view_service.py.

const SPINNER_SVG = `
<span class="login-spinner" aria-hidden="true"></span>
`.trim();

const CODE_LENGTH = 6;

// Fin del bloqueo por intentos fallidos (lo decide el SDK; acá solo se recuerda
// para mostrar la cuenta regresiva aunque se cierre y abra la app).
const LOCK_UNTIL_KEY = "kv.pinLockUntil";

function _lockUntil() {
  try { return Number(window.localStorage.getItem(LOCK_UNTIL_KEY)) || 0; } catch (_) { return 0; }
}

function _setLockUntil(ts) {
  try {
    if (ts) window.localStorage.setItem(LOCK_UNTIL_KEY, String(ts));
    else window.localStorage.removeItem(LOCK_UNTIL_KEY);
  } catch (_) { /* sin almacenamiento */ }
}

function _mmss(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const CODE_ERROR_MESSAGES = {
  invalid_code: "Clave incorrecta.",
  client_disabled: "Esta clave fue deshabilitada.",
  network_error: "No se pudo conectar con el NVR.",
  base_url_required: "No se pudo determinar la URL del SDK.",
};

export class LoginPanel {
  constructor(rootEl, deps = {}) {
    this._el = rootEl;
    this._deps = deps || {};
    this._root = null;
    this._busy = false;
    this._mode = "checking"; // "checking" | "server" | "setup" | "code"
    this._unbind = null;
  }

  mount() {
    if (!this._el) return;
    this._root = document.createElement("div");
    this._root.className = "login-card";
    this._el.innerHTML = "";
    this._el.appendChild(this._root);
    this._detectAndRender();
  }

  destroy() {
    this._unbind?.();
    this._unbind = null;
    this._root?.remove();
    this._root = null;
  }

  // Se llama cada vez que la app está por mostrar la pantalla de login (boot,
  // reconexión tras sesión vencida) para que el chequeo de "ya hay clave"
  // sea del momento, no el de cuando se montó el componente al arrancar.
  refreshMode() {
    this._detectAndRender();
  }

  // Modo NVR. Se le pregunta al SDK si ya existe una clave:
  //   - no existe -> "setup": crear la clave (PIN de 6 dígitos, dos veces)
  //   - existe    -> "code": pedir la clave
  // Si el SDK no responde, se muestra "code" (el login dará el error real).
  async _detectAndRender() {
    this._mode = "checking";
    this._renderChecking();
    let configured = true;
    let serverSetup = false;
    try {
      const resp = await window.kvClient?.setupStatus?.({ base_url: this._deps.getBaseUrl?.() });
      if (resp?.ok) {
        configured = Boolean(resp.configured);
        serverSetup = Boolean(resp.setup_required);
      }
    } catch (_err) {
      configured = true;
    }
    // Reporte 101: si el servidor no tiene su primera configuración (se instaló sin install.sh), la app pide lo
    // mismo que el instalador: clave maestra, correo del administrador y carpeta de grabación.
    this._mode = serverSetup ? "server" : (configured ? "code" : "setup");
    this._render();
  }

  _renderChecking() {
    if (!this._root) return;
    this._unbind?.();
    this._unbind = null;
    this._root.innerHTML = `
      <div class="login-logo" aria-hidden="true"></div>
      <div class="login-title">KARENVISION</div>
      <div class="login-subtitle">Conectando con el NVR…</div>
      <span class="login-spinner login-spinner-standalone" aria-hidden="true"></span>
    `;
  }

  _render() {
    if (!this._root) return;
    this._unbind?.();
    this._unbind = this._mode === "server" ? this._renderServerSetup()
      : this._mode === "setup" ? this._renderSetup() : this._renderCode();
  }

  _footerHtml() {
    return `
      <div class="login-footer">
        <span>KarenVision NVR</span>
        <span class="login-footer-sep">·</span>
        <span>v1.0.1</span>
      </div>
    `;
  }

  _pinInputHtml(id, label) {
    return `
        <input
          type="password"
          id="${id}"
          class="login-code-input"
          inputmode="numeric"
          autocomplete="off"
          maxlength="${CODE_LENGTH}"
          placeholder="••••••"
          aria-label="${label}"
        />
    `;
  }

  // ── Servidor sin configurar: 3 pasos, cada uno en su pantalla (como install.sh) ──
  //   1 · clave maestra   2 · correo del administrador   3 · carpeta de grabación (reporte 101)

  _renderServerSetup() {
    if (!this._srv) this._srv = { step: 1, pass: "", email: "", ruta: "" };
    const st = this._srv;
    const titulos = { 1: "Clave maestra", 2: "Correo del administrador", 3: "Carpeta de grabación" };
    let cuerpo = "";
    if (st.step === 1) {
      cuerpo = `
        <p class="login-note">La clave maestra protege los cambios importantes del servidor (correo, carpeta, clave). Guárdala en un lugar seguro.</p>
        <label class="login-field" for="srv-pass">
          <span class="login-field-label">Clave maestra (mínimo 8 caracteres)</span>
          <input type="password" id="srv-pass" class="login-text-input" autocomplete="new-password">
        </label>
        <label class="login-field" for="srv-pass2">
          <span class="login-field-label">Repetir clave maestra</span>
          <input type="password" id="srv-pass2" class="login-text-input" autocomplete="new-password">
        </label>`;
    } else if (st.step === 2) {
      cuerpo = `
        <p class="login-note">Este correo será el único destinatario de los códigos de acceso para agentes de IA y para la API. Cada código caduca solo y se puede revocar. Cambiar este correo exige la clave maestra.</p>
        <label class="login-field" for="srv-email">
          <span class="login-field-label">Correo del administrador</span>
          <input type="email" id="srv-email" class="login-text-input" autocomplete="off" placeholder="nombre@dominio.com">
        </label>`;
    } else {
      cuerpo = `
        <p class="login-note">Elige dónde se guardan las grabaciones. Es obligatorio.</p>
        <label class="login-field" for="srv-volume">
          <span class="login-field-label">Carpeta de grabación (obligatoria)</span>
          <select id="srv-volume" class="login-text-input"><option value="">Cargando discos…</option></select>
        </label>
        <label class="login-field" for="srv-path">
          <span class="login-field-label">O escribe una ruta</span>
          <input type="text" id="srv-path" class="login-text-input" autocomplete="off" placeholder="/srv/karenvision/grabaciones">
        </label>`;
    }
    this._root.innerHTML = `
      <div class="login-logo" aria-hidden="true"></div>
      <div class="login-title">KARENVISION</div>
      <div class="login-subtitle">Primera configuración del servidor.</div>
      <div class="login-step">Paso ${st.step} de 3 · ${titulos[st.step]}</div>
      <form id="login-server-form" class="login-code-form login-setup-form login-server-form" autocomplete="off" novalidate>
        ${cuerpo}
        <div class="login-step-actions">
          ${st.step > 1 ? '<button type="button" class="login-btn-secondary" id="srv-back">Atrás</button>' : ""}
          <button type="submit" class="login-btn-primary" id="srv-btn">
            <span class="login-btn-label">${st.step < 3 ? "Siguiente" : "Configurar"}</span>
          </button>
        </div>
      </form>
      <div class="login-error" id="login-error" hidden></div>
      ${this._footerHtml()}
    `;
    const $ = (sel) => this._root.querySelector(sel);
    const form = $("#login-server-form");
    const btn = $("#srv-btn");
    const btnLabel = btn.querySelector(".login-btn-label");
    const errorEl = $("#login-error");
    const baseUrl = this._deps.getBaseUrl?.();
    const showError = (m) => { errorEl.textContent = m; errorEl.hidden = false; };
    const irA = (paso, error) => { st.step = paso; this._render(); if (error) this._root.querySelector("#login-error") && (this._root.querySelector("#login-error").textContent = error, this._root.querySelector("#login-error").hidden = false); };

    if (st.step === 1 && st.pass) { $("#srv-pass").value = st.pass; $("#srv-pass2").value = st.pass; }
    if (st.step === 2 && st.email) $("#srv-email").value = st.email;
    if (st.step === 3) {
      if (st.ruta) $("#srv-path").value = st.ruta;
      const select = $("#srv-volume");
      const gb = (b) => (Number(b || 0) / 1e9).toFixed(1);
      (async () => {
        const resp = await window.kvClient?.setupVolumes?.({ base_url: baseUrl }).catch(() => null);
        const vols = (resp?.ok && Array.isArray(resp.volumes)) ? resp.volumes : [];
        vols.sort((a, b) => Number(a.is_system_disk) - Number(b.is_system_disk) || b.free_bytes - a.free_bytes);
        if (!select.isConnected) return;
        select.innerHTML = `<option value="">— Elige un disco —</option>` + vols.map((v) => {
          const ruta = v.is_system_disk ? "/var/lib/karenvision/grabaciones"
            : `${String(v.mountpoint).replace(/\/$/, "")}/karenvision`;
          const tag = v.is_system_disk ? " · disco del sistema" : "";
          return `<option value="${ruta}">${ruta} — ${gb(v.free_bytes)} GB libres${tag}</option>`;
        }).join("");
      })();
    }

    const onBack = () => {
      if (st.step === 3) st.ruta = $("#srv-path").value.trim();
      if (st.step === 2) st.email = $("#srv-email").value.trim();
      irA(st.step - 1);
    };
    const onSubmit = async (evt) => {
      evt.preventDefault();
      if (this._busy) return;
      if (st.step === 1) {
        const pass = $("#srv-pass").value;
        if (pass.length < 8) return showError("La clave maestra debe tener al menos 8 caracteres.");
        if (pass !== $("#srv-pass2").value) return showError("Las claves no coinciden.");
        st.pass = pass;
        return irA(2);
      }
      if (st.step === 2) {
        const email = $("#srv-email").value.trim();
        if (!/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(email)) return showError("El correo no es válido (ejemplo: nombre@dominio.com).");
        st.email = email;
        return irA(3);
      }
      const ruta = $("#srv-path").value.trim() || $("#srv-volume").value;
      if (!ruta || !ruta.startsWith("/")) return showError("Elige un disco o escribe una ruta absoluta (empieza por /).");
      st.ruta = ruta;
      this._busy = true;
      btn.disabled = true;
      btnLabel.textContent = "Configurando...";
      try {
        const r = await window.kvClient?.setupRun?.({ base_url: baseUrl, password: st.pass, admin_email: st.email,
          storage_path: ruta, create: true });
        if (!r?.ok) {
          const msg = r?.message || "No se pudo completar la primera configuración.";
          if (r?.error === "weak_password") return irA(1, msg);
          if (/email|correo/i.test(String(r?.error || ""))) return irA(2, msg);
          return showError(msg);
        }
        this._srv = null;                      // la clave no se queda en memoria
        // Ahora sí el servidor entrega la llave del cliente; después, crear el PIN de la app (o pedirlo).
        await window.kvClient?.provision?.({ base_url: baseUrl }).catch(() => null);
        this._detectAndRender();
      } finally {
        this._busy = false;
        if (this._root?.contains(btn)) { btn.disabled = false; btnLabel.textContent = "Configurar"; }
      }
    };
    form.addEventListener("submit", onSubmit);
    $("#srv-back")?.addEventListener("click", onBack);
    (form.querySelector("input, select"))?.focus();
    return () => { form.removeEventListener("submit", onSubmit); $("#srv-back")?.removeEventListener("click", onBack); };
  }

  // ── Primera vez: crear la clave del NVR ─────────────────────────────────

  _renderSetup() {
    this._root.innerHTML = `
      <div class="login-logo" aria-hidden="true"></div>
      <div class="login-title">KARENVISION</div>
      <div class="login-subtitle">
        Primer inicio. Cree la clave de acceso del NVR (${CODE_LENGTH} dígitos).
      </div>

      <form id="login-setup-form" class="login-code-form login-setup-form" autocomplete="off">
        <label class="login-field" for="login-setup-pin">
          <span class="login-field-label">Crear clave</span>
          ${this._pinInputHtml("login-setup-pin", "Crear clave de 6 dígitos")}
        </label>
        <label class="login-field" for="login-setup-confirm">
          <span class="login-field-label">Repetir clave</span>
          ${this._pinInputHtml("login-setup-confirm", "Repetir clave")}
        </label>
        <button type="submit" class="login-btn-primary" id="login-btn-setup">
          <span class="login-btn-label">Crear</span>
        </button>
      </form>

      <div class="login-error" id="login-error" hidden></div>
      ${this._footerHtml()}
    `;

    const form = this._root.querySelector("#login-setup-form");
    const pin = this._root.querySelector("#login-setup-pin");
    const confirm = this._root.querySelector("#login-setup-confirm");
    const btn = this._root.querySelector("#login-btn-setup");
    const btnLabel = btn.querySelector(".login-btn-label");
    const errorEl = this._root.querySelector("#login-error");

    const setBusy = (busy) => {
      this._busy = busy;
      btn.disabled = busy;
      pin.disabled = busy;
      confirm.disabled = busy;
      btnLabel.textContent = busy ? "Creando..." : "Crear";
    };

    const showError = (message) => {
      errorEl.textContent = message;
      errorEl.hidden = false;
    };

    const onInput = (evt) => {
      const el = evt.target;
      const digitsOnly = el.value.replace(/\D+/g, "").slice(0, CODE_LENGTH);
      if (digitsOnly !== el.value) el.value = digitsOnly;
      errorEl.hidden = true;
    };

    const onSubmit = async (evt) => {
      evt.preventDefault();
      if (this._busy) return;
      const code = pin.value.trim();
      if (!/^\d{6}$/.test(code)) {
        showError(`La clave debe tener ${CODE_LENGTH} dígitos.`);
        return;
      }
      if (code !== confirm.value.trim()) {
        showError("Las claves no coinciden.");
        return;
      }
      setBusy(true);
      try {
        const baseUrl = this._deps.getBaseUrl?.();
        const setupResp = await window.kvClient?.setup?.({ code, base_url: baseUrl });
        if (!setupResp?.ok) {
          if (setupResp?.error === "already_configured") {
            // Otro equipo creó la clave mientras tanto: pedirla.
            this._mode = "code";
            this._render();
            return;
          }
          showError(CODE_ERROR_MESSAGES[setupResp?.error] || "No se pudo crear la clave. Intenta de nuevo.");
          return;
        }
        const resp = await window.kvClient?.login?.({ code, base_url: baseUrl });
        if (resp?.ok) {
          await this._deps.onLoginSuccess?.(resp);
        } else {
          this._mode = "code";
          this._render();
        }
      } catch (err) {
        showError(err?.message || String(err));
      } finally {
        if (this._root?.contains(btn)) setBusy(false);
      }
    };

    pin.addEventListener("input", onInput);
    confirm.addEventListener("input", onInput);
    form.addEventListener("submit", onSubmit);
    pin.focus();

    return () => {
      pin.removeEventListener("input", onInput);
      confirm.removeEventListener("input", onInput);
      form.removeEventListener("submit", onSubmit);
    };
  }

  // ── Ingresar la clave del NVR ──────────────────────────────────────────

  _renderCode() {
    this._root.innerHTML = `
      <div class="login-logo" aria-hidden="true"></div>
      <div class="login-title">KARENVISION</div>
      <div class="login-subtitle">Ingrese la clave de acceso del NVR.</div>

      <form id="login-code-form" class="login-code-form" autocomplete="off">
        ${this._pinInputHtml("login-code-input", "Clave de acceso de 6 dígitos")}
        <button type="submit" class="login-btn-primary" id="login-btn-code">
          <span class="login-btn-label">Ingresar</span>
        </button>
      </form>

      <div class="login-error" id="login-error" hidden></div>

      ${this._footerHtml()}
    `;

    const form = this._root.querySelector("#login-code-form");
    const input = this._root.querySelector("#login-code-input");
    const btn = this._root.querySelector("#login-btn-code");
    const btnLabel = btn.querySelector(".login-btn-label");
    const errorEl = this._root.querySelector("#login-error");

    const setBusy = (busy) => {
      this._busy = busy;
      btn.disabled = busy;
      input.disabled = busy;
      btnLabel.textContent = busy ? "Ingresando..." : "Ingresar";
    };

    const showError = (message) => {
      errorEl.textContent = message;
      errorEl.hidden = false;
    };

    // Bloqueo: campo y botón deshabilitados con cuenta regresiva hasta que el
    // SDK vuelva a aceptar intentos.
    let lockTimer = null;
    const stopLock = () => {
      if (lockTimer) clearInterval(lockTimer);
      lockTimer = null;
    };
    const startLock = (until) => {
      stopLock();
      _setLockUntil(until);
      const tick = () => {
        const left = (until - Date.now()) / 1000;
        if (left <= 0) {
          stopLock();
          _setLockUntil(0);
          setBusy(false);
          errorEl.hidden = true;
          input.focus();
          return;
        }
        btn.disabled = true;
        input.disabled = true;
        showError(`Demasiados intentos fallidos. Acceso bloqueado por ${_mmss(left)}.`);
      };
      tick();
      if (until > Date.now()) lockTimer = setInterval(tick, 1000);
    };

    const onInput = () => {
      const digitsOnly = input.value.replace(/\D+/g, "").slice(0, CODE_LENGTH);
      if (digitsOnly !== input.value) input.value = digitsOnly;
      errorEl.hidden = true;
    };

    const onSubmit = async (evt) => {
      evt.preventDefault();
      if (this._busy) return;
      const code = input.value.trim();
      if (!/^\d{6}$/.test(code)) {
        showError(`La clave debe tener ${CODE_LENGTH} dígitos.`);
        return;
      }
      setBusy(true);
      try {
        const baseUrl = this._deps.getBaseUrl?.();
        const resp = await window.kvClient?.login?.({ code, base_url: baseUrl });
        if (resp?.ok) {
          _setLockUntil(0);
          await this._deps.onLoginSuccess?.(resp);
        } else if (resp?.error === "access_locked") {
          setBusy(false);
          input.value = "";
          startLock(Date.now() + Number(resp.retry_after || 600) * 1000);
          return;
        } else if (resp?.error === "invalid_code" && Number.isFinite(resp?.attempts_left)) {
          input.value = "";
          const n = resp.attempts_left;
          showError(`Clave incorrecta. Te queda${n === 1 ? "" : "n"} ${n} intento${n === 1 ? "" : "s"}.`);
        } else {
          showError(CODE_ERROR_MESSAGES[resp?.error] || "No se pudo iniciar sesión. Intenta de nuevo.");
        }
      } catch (err) {
        showError(err?.message || String(err));
      } finally {
        if (!lockTimer) setBusy(false);
      }
    };

    input.addEventListener("input", onInput);
    form.addEventListener("submit", onSubmit);
    input.focus();
    if (_lockUntil() > Date.now()) startLock(_lockUntil());

    return () => {
      stopLock();
      input.removeEventListener("input", onInput);
      form.removeEventListener("submit", onSubmit);
    };
  }
}
