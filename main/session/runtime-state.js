const { viewerWindows } = require("../windows/window-state");
const { readClientConfig } = require("../config/client-config");

const runtimeState = {
  session: null
};

function clearRuntimeSession() {
  runtimeState.session = null;
}

// code: el código de 6 dígitos usado para obtener esta sesión (login manual
// sin internet, ver login-panel.js modo "code") — se guarda solo en memoria
// (nunca en disco) para que main/session/code-session-refresh.js pueda
// renovar la sesión sola llamando /view/login de nuevo antes de que venza.
// Si no se pasa un code nuevo, se conserva el que ya hubiera (p. ej. en cada
// renovación automática, que no vuelve a mandar el code explícito).
function setRuntimeSession(baseUrl, loginResponse, { code } = {}) {
  runtimeState.session = {
    baseUrl,
    sessionToken: loginResponse.session_token,
    expiresAt: Date.now() + Number(loginResponse.expires_in || 0) * 1000,
    client: loginResponse.client || null,
    code: code || runtimeState.session?.code || null
  };
}

function getWindowStats() {
  const current = viewerWindows.size;
  const max = runtimeState.session?.client?.max_windows;
  return {
    current_windows: current,
    max_windows: Number.isFinite(Number(max)) ? Number(max) : null
  };
}

function getSessionInfoPayload() {
  return {
    ok: true,
    logged_in: Boolean(runtimeState.session),
    base_url: runtimeState.session?.baseUrl || readClientConfig().base_url || null,
    active_group: null,
    client: runtimeState.session?.client || null,
    ...getWindowStats()
  };
}

module.exports = {
  runtimeState,
  clearRuntimeSession,
  setRuntimeSession,
  getWindowStats,
  getSessionInfoPayload
};
