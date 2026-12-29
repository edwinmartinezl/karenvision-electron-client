// Panel "Mi sesión" — muestra el acceso con clave (PIN) del NVR y permite
// cerrar sesión (vuelve a la pantalla de acceso).

import { t } from "../../core/i18n.js";

function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, c =>
    ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])
  );
}

export class SessionPanel {
  constructor(hostEl, deps = {}) {
    this._el = hostEl;
    this._deps = deps || {};
    this._api = deps.api || window.kvClient?.apiRequest?.bind(window.kvClient) || null;
    this._root = null;
    this._busy = false;
  }

  mount() {
    this._root = document.createElement("div");
    this._root.className = "session-root";
    this._root.innerHTML = `
      <div class="session-header">
        <span class="session-header-icon">🔑</span>
        <div>
          <div class="session-title">${t("UI.SESSION.TITLE", "Mi sesión")}</div>
          <div class="session-subtitle">${t("UI.SESSION.SUBTITLE", "Acceso con clave a este NVR")}</div>
        </div>
      </div>
      <div class="session-body" id="session-body">
        <div class="session-loading">${t("UI.SESSION.LOADING", "Cargando…")}</div>
      </div>
    `;
    this._el.appendChild(this._root);
    this._load();
  }

  destroy() {
    this._root?.remove();
    this._root = null;
  }

  _body() {
    return this._root?.querySelector("#session-body");
  }

  async _load() {
    let info = { logged_in: false, client: null, base_url: null };
    try {
      const res = await window.kvClient?.getSessionInfo?.();
      if (res?.ok) info = res;
    } catch (_) {
      // deja info por defecto (sin sesión)
    }
    this._render(info);
  }

  _render(info) {
    const body = this._body();
    if (!body) return;

    if (!info.logged_in) {
      body.innerHTML = `
        <div class="session-card">
          <div class="session-empty">${t("UI.SESSION.EMPTY", "No hay una sesión activa.")}</div>
        </div>
      `;
      return;
    }

    const label = info.client?.label || "NVR";
    const initial = label.trim().charAt(0).toUpperCase();

    body.innerHTML = `
      <div class="session-card">
        <div class="session-account-row">
          <div class="session-avatar">${esc(initial)}</div>
          <div class="session-account-info">
            <div class="session-name">${esc(label)}</div>
            <div class="session-email session-email-secondary">${t("UI.SESSION.PIN_ACCESS", "Acceso con clave de 6 dígitos")}</div>
            ${info.base_url ? `<div class="session-uid">${esc(info.base_url)}</div>` : ""}
          </div>
        </div>
        <button class="session-btn-logout" id="session-btn-logout">${t("UI.SESSION.LOGOUT_BTN", "Cerrar sesión")}</button>
        <div class="session-feedback" id="session-feedback"></div>
      </div>
    `;

    body.querySelector("#session-btn-logout").addEventListener("click", () => this._logout());
  }

  async _logout() {
    if (this._busy) return;
    this._busy = true;
    const btn = this._root.querySelector("#session-btn-logout");
    const feedback = this._root.querySelector("#session-feedback");
    if (btn) {
      btn.disabled = true;
      btn.textContent = t("UI.SESSION.LOGGING_OUT", "Cerrando sesión…");
    }
    try {
      await window.kvClient?.logout?.();
      await this._deps.onLoggedOut?.();
    } catch (err) {
      if (feedback) feedback.textContent = t("UI.SESSION.ERROR", "Error: {detail}", { detail: err?.message || err });
      this._busy = false;
      if (btn) {
        btn.disabled = false;
        btn.textContent = t("UI.SESSION.LOGOUT_BTN", "Cerrar sesión");
      }
    }
  }
}
