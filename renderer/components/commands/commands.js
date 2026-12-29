// Commands module — UI para acciones del SDK via API
import { MODULES } from "./commands-data.js";
import { renderResult } from "./commands-renderers.js";
import { AuditExplorer } from "./audit-explorer.js";
import { t, getLocale } from "../../core/i18n.js";
import { FUENTES, recordarTrabajo, trabajosRecientes } from "./commands-fuentes.js";
import { isoLocal } from "../common/kv-ui.js";
import { buildResultView, buildFormProblem } from "./result-viewer.js";
import { cargarEstados, estaApagado, protegerModulo } from "../common/module-gate.js";

const L = (es, en) => (getLocale() === "en" ? en : es);

function escHtml(v) {
  return String(v ?? "")
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

// Título de cada módulo del grid de Comandos — traducible módulo por
// módulo: si no existe la clave todavía para un id dado, t() cae al
// mod.title de siempre (mismo texto de hoy), sin romper nada.
function moduleTitle(mod) {
  return t(`UI.COMMANDS.MODULE.${String(mod.id || "").toUpperCase()}.TITLE`, mod.title);
}

// Título de cada comando — traducible por clave; si no existe la clave, cae al título de siempre.
function cmdTitle(cmd) {
  return t(`UI.COMMANDS.CMD.${String(cmd.id || "").toUpperCase().replace(/[^A-Z0-9]/g, "_")}.TITLE`, cmd.title);
}

function cmdAction(cmd) {
  if (!cmd.actionLabel) return t("UI.COMMANDS.RUN", "Ejecutar");
  return t(`UI.COMMANDS.CMD.${String(cmd.id || "").toUpperCase().replace(/[^A-Z0-9]/g, "_")}.ACTION`, cmd.actionLabel);
}

function moduleSubtitle(mod) {
  if (!mod.commands.length) return t(`UI.COMMANDS.MODULE.${String(mod.id || "").toUpperCase()}.DESC`, mod.desc || "");
  return actionsCountLabel(mod.commands.length);
}

function actionsCountLabel(count) {
  return count === 1
    ? t("UI.COMMANDS.ACTIONS_COUNT_ONE", "{count} acción", { count })
    : t("UI.COMMANDS.ACTIONS_COUNT_MANY", "{count} acciones", { count });
}


export class Commands {
  constructor(mountEl, deps = {}) {
    this.mountEl = mountEl;
    this.api = deps.api || window.kvClient?.apiRequest?.bind(window.kvClient) || null;
    this.onLogout = deps.onLogout || null;
    this.rootEl = null;
    this._busy = false;
    this._activeModule = null;
    this._activeCommand = null;
    this._channels = null;
  }

  mount() {
    const root = document.createElement("div");
    root.className = "cmd-root";
    root.innerHTML = `
      <div class="cmd-header">
        <button class="cmd-back-btn" id="cmd-back">${t("UI.COMMANDS.BACK_BTN", "← Volver")}</button>
        <div>
          <div class="cmd-breadcrumb">
            <span id="cmd-bc-root">${t("UI.COMMANDS.ROOT_TITLE", "Comandos")}</span>
            <span id="cmd-bc-sep" class="cmd-hidden"> / </span>
            <span id="cmd-bc-module" class="cmd-breadcrumb-active"></span>
          </div>
          <div class="cmd-title-bar" id="cmd-title">${t("UI.COMMANDS.ROOT_TITLE", "Comandos")}</div>
        </div>
      </div>
      <div class="cmd-body">
        <div class="cmd-module-grid" id="cmd-modules-view"></div>
        <div class="cmd-content cmd-hidden" id="cmd-commands-view">
          <div class="cmd-list-panel" id="cmd-list"></div>
          <div class="cmd-detail-panel" id="cmd-detail">
            <div class="cmd-detail-empty">
              <div class="cmd-detail-empty-icon">⌨️</div>
              ${L("Elija una acción de la lista", "Choose an action from the list")}
            </div>
          </div>
        </div>
        <div id="cmd-audit-view"></div>
      </div>
    `;

    this.mountEl.appendChild(root);
    this.rootEl = root;
    this.rootEl.querySelector("#cmd-back").addEventListener("click", () => this._goBack());
    this._renderModuleGrid();
    // Estado real de cada módulo: los apagados llevan el distintivo «Apagado» (la rejilla se pinta de nuevo al llegar).
    cargarEstados(this.api).then(mapa => { if (mapa && this.rootEl) { this._estados = mapa; if (!this._activeModule) this._renderModuleGrid(); } });
  }

  // ── Nivel 1: grid de módulos ─────────────────────────────────────────────

  _renderModuleGrid() {
    const grid = this.rootEl.querySelector("#cmd-modules-view");
    const apagado = mod => estaApagado(mod.id, this._estados) === true;
    grid.innerHTML = MODULES.map(mod => `
      <div class="cmd-module-card${apagado(mod) ? " is-off" : ""}" data-mod="${escHtml(mod.id)}">
        <div class="cmd-module-icon">${mod.icon}</div>
        <div class="cmd-module-name">${escHtml(moduleTitle(mod))}</div>
        <div class="cmd-module-count">${escHtml(moduleSubtitle(mod))}</div>
        ${apagado(mod) ? `<span class="cmd-off-badge">${escHtml(L("Apagado", "Off"))}</span>` : ""}
      </div>
    `).join("");

    grid.querySelectorAll(".cmd-module-card").forEach(card => {
      card.addEventListener("click", () => {
        const mod = MODULES.find(m => m.id === card.dataset.mod);
        if (mod) this._enterModule(mod);
      });
    });
  }

  // ── Nivel 2: lista de acciones + panel de detalle ────────────────────────

  _enterModule(mod) {
    this._activeModule = mod;
    this._activeCommand = null;

    const title = moduleTitle(mod);
    this.rootEl.querySelector("#cmd-bc-sep").classList.remove("cmd-hidden");
    this.rootEl.querySelector("#cmd-bc-module").textContent = title;
    this.rootEl.querySelector("#cmd-title").textContent = `${mod.icon} ${title}`;
    this.rootEl.querySelector("#cmd-back").classList.add("visible");

    this.rootEl.querySelector("#cmd-modules-view").classList.add("cmd-hidden");

    if (mod.id === "audit") {
      this._enterAuditExplorer(mod);
      return;
    }
    if (mod.id === "calc") {
      this._enterCalcPanel(mod);
      return;
    }
    if (mod.id === "client") {
      this._enterSessionPanel(mod);
      return;
    }

    this.rootEl.querySelector("#cmd-commands-view").classList.remove("cmd-hidden");
    this._renderCommandList(mod);
    this._showDetailEmpty();
    this._vigilarApagado(mod);
  }

  // Si el módulo de este grupo está apagado en el equipo, el panel de la derecha lo dice y permite encenderlo con la clave.
  async _vigilarApagado(mod) {
    const detail = this.rootEl.querySelector("#cmd-detail");
    const vigente = () => this.rootEl && this._activeModule === mod && detail.isConnected;
    this._apagadoActivo = false;
    const abierto = await protegerModulo({
      id: mod.id, api: this.api, host: detail, vigente,
      abrir: () => { this._apagadoActivo = false; this._showDetailEmpty(); cargarEstados(this.api).then(m => { this._estados = m; }); },
    });
    if (!abierto && vigente()) this._apagadoActivo = true;
  }

  _enterAuditExplorer(mod) {
    this._destroyAuditExplorer();
    const auditView = this.rootEl.querySelector("#cmd-audit-view");
    if (!auditView) return;
    auditView.classList.add("audit-active");
    this._auditExplorer = new AuditExplorer(auditView, this.api);
    this._auditExplorer.mount();
  }

  _enterCalcPanel(mod) {
    import("../../components/calc/calc.js").then(({ CalcPanel }) => {
      this._activeCalc?.destroy?.();
      const view = this.rootEl.querySelector("#cmd-audit-view");
      if (!view) return;
      view.classList.add("audit-active");
      this._activeCalc = new CalcPanel(view, this.api);
      this._activeCalc.mount();
    });
  }

  _enterSessionPanel(mod) {
    import("../../components/session-panel/session-panel.js").then(({ SessionPanel }) => {
      this._activeSession?.destroy?.();
      const view = this.rootEl.querySelector("#cmd-audit-view");
      if (!view) return;
      view.classList.add("audit-active");
      this._activeSession = new SessionPanel(view, { api: this.api, onLoggedOut: this.onLogout });
      this._activeSession.mount();
    });
  }

  _destroyAuditExplorer() {
    if (this._auditExplorer) {
      this._auditExplorer.destroy();
      this._auditExplorer = null;
    }
    if (this._activeCalc) {
      this._activeCalc.destroy();
      this._activeCalc = null;
    }
    if (this._activeSession) {
      this._activeSession.destroy();
      this._activeSession = null;
    }
    const auditView = this.rootEl?.querySelector("#cmd-audit-view");
    if (auditView) {
      auditView.classList.remove("audit-active");
      auditView.innerHTML = "";
    }
  }

  _renderCommandList(mod) {
    const list = this.rootEl.querySelector("#cmd-list");
    const item = cmd => `
      <div class="cmd-item" data-cmd="${escHtml(cmd.id)}">
        <span class="cmd-item-title">${escHtml(cmdTitle(cmd))}</span>
        <span class="cmd-item-desc">${escHtml(this._ft(cmd, "desc"))}</span>
      </div>
    `;
    const normales = mod.commands.filter(c => !c.advancedCmd), tecnicos = mod.commands.filter(c => c.advancedCmd);
    list.innerHTML = normales.map(item).join("")
      + (tecnicos.length ? `<details class="cmd-adv-list"${tecnicos.some(c => c.id === this._activeCommand?.id) ? " open" : ""}><summary>${escHtml(t("UI.COMMANDS.ADVANCED_SECTION", "Avanzado"))} (${tecnicos.length})</summary>${tecnicos.map(item).join("")}</details>` : "");

    list.querySelectorAll(".cmd-item").forEach(item => {
      item.addEventListener("click", () => {
        const cmd = mod.commands.find(c => c.id === item.dataset.cmd);
        if (!cmd) return;
        if (this._apagadoActivo) { this._vigilarApagado(mod); return; }          // módulo apagado: se vuelve a mostrar la tarjeta
        list.querySelectorAll(".cmd-item").forEach(i => i.classList.remove("active"));
        item.classList.add("active");
        this._activeCommand = cmd;
        this._renderForm(cmd);
      });
    });
  }

  _showDetailEmpty() {
    this.rootEl.querySelector("#cmd-detail").innerHTML = `
      <div class="cmd-detail-empty">
        <div class="cmd-detail-empty-icon">⌨️</div>
        ${L("Elija una acción de la lista", "Choose an action from the list")}
      </div>
    `;
  }

  // ── Nivel 3: formulario dinámico ────────────────────────────────────────

  _renderForm(cmd, presetChannel = null) {
    const detail = this.rootEl.querySelector("#cmd-detail");

    const _flds = cmd.fields || [];
    const fieldsHtml = _flds.filter(f => !f.advanced).map(f => this._renderField(f)).join("")
      + (_flds.some(f => f.advanced) ? `<details class="cmd-adv"><summary>${escHtml(t("UI.COMMANDS.ADVANCED_SECTION", "Avanzado"))}</summary>${_flds.filter(f => f.advanced).map(f => this._renderField(f)).join("")}</details>` : "");
    const actionLabel = escHtml(cmdAction(cmd));

    detail.innerHTML = `
      <div class="cmd-form-wrap">
        <div class="cmd-form-header">
          <div class="cmd-form-header-left">
            <div class="cmd-form-title">${escHtml(cmdTitle(cmd))}</div>
          </div>
          <div class="cmd-form-header-right">
            <button class="cmd-clear-btn" id="cmd-clear-out">${escHtml(t("UI.COMMANDS.CLEAR", "Limpiar"))}</button>
            <button class="cmd-run-btn" id="cmd-run-btn">▶ ${actionLabel}</button>
          </div>
        </div>
        <div class="cmd-form-desc">${escHtml(this._ft(cmd, "desc"))}</div>
        ${cmd.showChannelState ? `<div class="cmd-ch-state-block" id="cmd-ch-state"><span class="cmd-cs-idle">${L("Elija una cámara para ver su configuración actual", "Choose a camera to see its current settings")}</span></div>` : ""}
        ${fieldsHtml ? `<div class="cmd-fields">${fieldsHtml}</div>` : ""}
      </div>
      <div class="cmd-result-wrap" id="cmd-result">
        <div class="cmd-result-placeholder">${L("Sin resultado — pulse", "No result — press")} ${actionLabel}</div>
      </div>
    `;

    detail.querySelector("#cmd-run-btn").addEventListener("click", () => this._executeCommand(cmd));
    detail.querySelector("#cmd-clear-out").addEventListener("click", () => this._clearResult());

    // Pre-llenar canal cuando llega desde el wizard y el campo es un input plano
    if (presetChannel != null) {
      const plainChannelInput = detail.querySelector('input[data-key="channel"]');
      if (plainChannelInput) plainChannelInput.value = String(presetChannel);
    }

    detail.querySelectorAll(".cmd-folder-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        btn.textContent = "Abriendo…";
        try {
          const result = await window.kvClient?.pickFolder?.();
          if (result?.ok && result.path) {
            const input = detail.querySelector(`input[data-key="${btn.dataset.for}"]`);
            if (input) { input.value = result.path; input.dispatchEvent(new Event("input")); }
          }
        } finally {
          btn.disabled = false;
          btn.textContent = "📂 Elegir carpeta";
        }
      });
    });

    void this._populateChannelSelects(detail, cmd, presetChannel);
    void this._populateLinkSelects(detail);
    void this._populateSources(detail, cmd);
    void this._populateCamsMulti(detail, cmd);
    this._wireWidgets(detail, cmd);
    this._quickRange(detail);
  }

  // Botones + y −, campos que solo aparecen según otra respuesta, y nombres internos que se calculan solos.
  _wireWidgets(detail, cmd) {
    detail.querySelectorAll(".cmd-stepper").forEach(box => {
      const inp = box.querySelector("input");
      box.querySelectorAll(".cmd-step-b").forEach(b => b.addEventListener("click", () => {
        const step = Number(inp.step) || 1, min = inp.min !== "" ? Number(inp.min) : -Infinity, max = inp.max !== "" ? Number(inp.max) : Infinity;
        let v = Number(inp.value); if (!Number.isFinite(v)) v = Number.isFinite(min) ? min : 0; else v += step * Number(b.dataset.step);
        v = Math.min(max, Math.max(min, Math.round(v * 1e6) / 1e6)); inp.value = String(v); inp.dispatchEvent(new Event("input"));
      }));
    });
    const refresh = () => {
      detail.querySelectorAll("[data-showif-key]").forEach(w => {
        const src = detail.querySelector(`[data-key="${w.dataset.showifKey}"]`);
        const val = !src ? "" : src.type === "checkbox" ? String(src.checked) : src.value;
        w.classList.toggle("cmd-hidden", !w.dataset.showifValues.split("|").includes(val));
      });
    };
    detail.querySelectorAll("[data-showif-key]").forEach(w => {
      const src = detail.querySelector(`[data-key="${w.dataset.showifKey}"]`);
      src?.addEventListener("change", refresh);
    });
    refresh();
  }

  // Campos que se completan con lo que el equipo ya conoce (seguimientos, grupos, zonas…): se elige, no se escribe.
  async _fuenteItems(name, depValue) {
    const fu = FUENTES[name];
    if (!fu) return { items: [], error: true };
    if (fu.local) return { items: this._fuenteLocal(fu.local) };
    const cams = await this._loadChannels();
    const query = { ...(fu.query || {}) };
    if (fu.dep) { if (depValue === "" || depValue == null) return { items: [], need: true }; query[fu.depParam || fu.dep] = depValue; }
    const res = await this._req("GET", fu.path, undefined, Object.keys(query).length ? query : undefined);
    if (!res.ok) return { items: [], error: true, off: /apagad|not_enabled|module_off|disabled|modulo_apagado/i.test(JSON.stringify(res.data || "")) };
    const data = fu.text && typeof res.data !== "string" ? (res.data?.text ?? res.data) : res.data;
    return { items: fu.items(data, { cams }) };
  }

  _fuenteLocal(tipo) {
    const en = getLocale() === "en";
    if (tipo === "modulos") return MODULES.filter(m => m.commands.length).map(m => ({ value: m.id, label: moduleTitle(m) }));
    if (tipo === "comandos") return MODULES.flatMap(m => m.commands.map(c => ({ value: c.id, label: `${moduleTitle(m)} · ${cmdTitle(c)}` })));
    if (tipo === "trabajos_camera") return trabajosRecientes("camera");
    if (tipo === "trabajos_conversion") return trabajosRecientes("conversion");
    return [];
  }

  async _populateSources(detail, cmd) {
    const sels = [...detail.querySelectorAll("select[data-source]")];
    const en = getLocale() === "en";
    const fill = async (sel) => {
      const f = (cmd.fields || []).find(x => x.key === sel.dataset.key) || {};
      const fu = FUENTES[sel.dataset.source] || {};
      const dep = sel.dataset.dep ? detail.querySelector(`[data-key="${sel.dataset.dep}"]`)?.value : undefined;
      const r = await this._fuenteItems(sel.dataset.source, dep);
      const none = f.required ? (en ? "— Choose one —" : "— Elija una opción —") : (this._ft(f, "noneLabel") || (en ? "— None —" : "— Ninguno —"));
      let msg = "";
      if (r.need) msg = en ? "Choose the case above first" : "Primero elija el seguimiento de arriba";
      else if (r.off) msg = en ? "Not available: this feature is turned off on the system" : "No disponible: esta función está apagada en el equipo";
      else if (r.error) msg = en ? "Could not load the list" : "No se pudo cargar la lista";
      else if (!r.items.length) msg = fu.empty ? (en ? fu.empty[1] : fu.empty[0]) : (en ? "Nothing to choose yet" : "Aún no hay nada que elegir");
      const keep = sel.value;
      const primera = !msg ? none : (f.required || r.error || r.need ? msg : `${none} (${msg.replace(/[.]$/, "").toLowerCase()})`);
      sel.innerHTML = `<option value="">${escHtml(primera)}</option>`
        + r.items.map(i => `<option value="${escHtml(String(i.value))}">${escHtml(i.label)}</option>`).join("");
      if (keep && r.items.some(i => String(i.value) === keep)) sel.value = keep;
      else if (f.required && r.items.length === 1) sel.value = String(r.items[0].value);
      sel.dataset.empty = msg ? "1" : "";
    };
    for (const sel of sels) {
      await fill(sel);
      sels.filter(o => o.dataset.dep === sel.dataset.key).forEach(child => sel.addEventListener("change", () => void fill(child)));
    }
  }

  async _populateCamsMulti(detail, cmd) {
    for (const box of detail.querySelectorAll(".cmd-multi[data-msource]")) {
      const r = await this._fuenteItems(box.dataset.msource);
      const fu = FUENTES[box.dataset.msource] || {};
      const en0 = getLocale() === "en";
      box.innerHTML = r.items.length
        ? r.items.map(i => `<label class="cmd-multi-i"><input type="checkbox" value="${escHtml(String(i.value))}"><span>${escHtml(i.label)}</span></label>`).join("")
        : `<span class="cmd-cs-empty">${escHtml(fu.empty ? fu.empty[en0 ? 1 : 0] : "—")}</span>`;
    }
    const boxes = detail.querySelectorAll(".cmd-multi[data-cams]");
    if (!boxes.length) return;
    const cams = await this._loadChannels();
    const en = getLocale() === "en";
    boxes.forEach(box => {
      box.innerHTML = cams.length
        ? cams.map(c => `<label class="cmd-multi-i"><input type="checkbox" value="${escHtml(String(c.channel))}"><span>${escHtml(c.name || (en ? `Camera ${c.channel}` : `Cámara ${c.channel}`))}</span></label>`).join("")
        : `<span class="cmd-cs-empty">${escHtml(en ? "There are no cameras yet." : "Aún no hay cámaras.")}</span>`;
    });
  }

  // Lista de enlaces existentes (nada de escribir identificadores).
  async _populateLinkSelects(detail) {
    const sels = detail.querySelectorAll("select[data-link-select]");
    if (!sels.length) return;
    let items = [];
    try {
      const [l, c] = await Promise.all([this._req("GET", "/link/list"), this._req("GET", "/camera/list").catch(() => null)]);
      const cams = Array.isArray(c?.data) ? c.data : [];
      items = (l?.data?.links || []).map(x => {
        const cam = cams.find(z => z.channel === x.canal);
        return { id: x.id, label: `${cam?.name || "Cámara " + x.canal} · ${new Date(x.creado).toLocaleString("es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${x.estado}` };
      });
    } catch (_) {}
    sels.forEach(sel => {
      sel.innerHTML = items.length ? items.map(i => `<option value="${escHtml(i.id)}">${escHtml(i.label)}</option>`).join("") : `<option value="">Aún no hay enlaces</option>`;
    });
  }

  // Botones rápidos cuando el formulario pide un «desde» y un «hasta».
  _quickRange(detail) {
    const from = detail.querySelector('input[data-dt][data-key="from_ts"], input[data-dt][data-key="from"], input[data-dt][data-key="desde"], input[data-dt][data-key="start"]');
    const to = detail.querySelector('input[data-dt][data-key="to_ts"], input[data-dt][data-key="to"], input[data-dt][data-key="hasta"], input[data-dt][data-key="end"]');
    if (!from || !to) return;
    const fmt = (d) => isoLocal(d).slice(0, 16);
    const bar = document.createElement("div");
    bar.className = "cmd-quick";
    [["Últimos 5 minutos", 5], ["Últimos 15 minutos", 15], ["Última hora", 60], ["Hoy", "hoy"], ["Ayer", "ayer"]].forEach(([l, m]) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "cmd-quick-b"; b.textContent = l;
      b.addEventListener("click", () => {
        const now = new Date(); let a, z = now;
        if (m === "hoy") { a = new Date(now); a.setHours(0, 0, 0, 0); }
        else if (m === "ayer") { a = new Date(now); a.setDate(a.getDate() - 1); a.setHours(0, 0, 0, 0); z = new Date(a); z.setHours(23, 59, 0, 0); }
        else a = new Date(now.getTime() - m * 60000);
        from.value = fmt(a); to.value = fmt(z);
      });
      bar.appendChild(b);
    });
    from.closest(".cmd-field").before(bar);
  }

  // Texto de un campo en el idioma activo (los textos en inglés van en label_en, hint_en, ph_en).
  _ft(f, k) { return (getLocale() === "en" && f[k + "_en"]) || f[k] || ""; }

  _renderField(f) {
    if (f.hidden) return "";
    const label = this._ft(f, "label");
    const siempreLleno = (f.type === "select" && !(f.options || []).some(x => (typeof x === "object" ? x.value : x) === "")) || (f.type === "stepper" && f.default !== undefined);
    const opt = !f.required && f.type !== "checkbox" && !siempreLleno ? ` <span class="opt">${escHtml(t("UI.COMMANDS.OPTIONAL", "(opcional)"))}</span>` : "";
    const req = f.required ? '<span class="req">*</span>' : "";
    const hintTxt = this._ft(f, "hint");
    const hint = hintTxt ? `<div class="cmd-field-hint">${escHtml(hintTxt)}</div>` : "";
    const ph = this._ft(f, "ph");
    const phAttr = ph ? `placeholder="${escHtml(ph)}"` : "";
    const k = escHtml(f.key);
    const sh = f.showIf ? ` data-showif-key="${escHtml(f.showIf.key)}" data-showif-values="${escHtml([].concat(f.showIf.values ?? f.showIf.value).join("|"))}"` : "";
    const wrap = (inner, cls = "") => `<div class="cmd-field ${cls}" data-fw="${k}"${sh}>${inner}</div>`;
    const head = `<label class="cmd-field-label" for="f-${k}">${escHtml(label)}${req}${opt}</label>`;
    const optText = (o) => { if (typeof o !== "object") return String(o); return (getLocale() === "en" && o.label_en) || o.label; };

    if (f.type === "checkbox") {
      return wrap(`<label class="cmd-check-label cmd-switch"><input type="checkbox" data-key="${k}" ${f.default ? "checked" : ""}><span class="cmd-switch-track" aria-hidden="true"></span><span>${escHtml(label)}</span></label>${hint}`, "cmd-field-check");
    }
    if (f.type === "json") {
      return wrap(`${head}<textarea id="f-${k}" data-key="${k}" rows="3" spellcheck="false" placeholder='[1, 2] / {"clave": "valor"}'></textarea>${hint}`);
    }
    if (f.type === "textarea") {
      return wrap(`${head}<textarea id="f-${k}" data-key="${k}" rows="${f.rows || 3}" maxlength="${f.max || 2000}" ${phAttr}></textarea>${hint}`);
    }
    if (f.type === "datetime") {
      const lim = f.future ? "" : `max="${escHtml(isoLocal(new Date()).slice(0, 16))}"`;
      return wrap(`${head}<input type="datetime-local" id="f-${k}" data-key="${k}" data-dt="1" ${lim}>${hint}`);
    }
    if (f.type === "date") {
      return wrap(`${head}<input type="date" id="f-${k}" data-key="${k}" max="${escHtml(isoLocal(new Date()).slice(0, 10))}">${hint}`);
    }
    if (f.type === "time") {
      return wrap(`${head}<input type="time" id="f-${k}" data-key="${k}" ${f.default ? `value="${escHtml(f.default)}"` : ""}>${hint}`);
    }
    if (f.type === "stepper") {
      const attrs = `${f.min != null ? `min="${f.min}"` : ""} ${f.max != null ? `max="${f.max}"` : ""} step="${f.step || 1}"`;
      const unit = this._ft(f, "unit");
      return wrap(`${head}<div class="cmd-stepper"><button type="button" class="cmd-step-b" data-step="-1" aria-label="−">−</button><input type="number" id="f-${k}" data-key="${k}" ${attrs} ${f.default !== undefined ? `value="${escHtml(f.default)}"` : ""} ${phAttr}><button type="button" class="cmd-step-b" data-step="1" aria-label="+">+</button>${unit ? `<span class="cmd-step-unit">${escHtml(unit)}</span>` : ""}</div>${hint}`);
    }
    if (f.type === "mb") {
      return wrap(`${head}<div class="cmd-size-wrap"><input type="number" id="f-${k}" data-key="${k}" min="1" step="1"><select data-key="${k}__unit"><option value="MB" selected>MB</option><option value="GB">GB</option></select></div>${hint}`);
    }
    if (f.type === "link-select") {
      return wrap(`${head}<select id="f-${k}" data-key="${k}" data-link-select="1"><option value="">${escHtml(t("UI.COMMANDS.LOADING_LINKS", "Cargando enlaces…"))}</option></select>${hint}`);
    }
    if (f.type === "source") {
      return wrap(`${head}<select id="f-${k}" data-key="${k}" data-source="${escHtml(f.source)}"${f.dependsOn ? ` data-dep="${escHtml(f.dependsOn)}"` : ""}><option value="">${escHtml(t("UI.COMMANDS.LOADING", "Cargando…"))}</option></select>${hint}`);
    }
    if (f.type === "multi" || f.type === "cams-multi") {
      const opts = f.type === "multi" && !f.source ? (f.options || []).map((o) => ({ value: typeof o === "object" ? o.value : o, label: optText(o) })) : [];
      const inner = f.type === "multi" && !f.source
        ? opts.map((o) => `<label class="cmd-multi-i"><input type="checkbox" value="${escHtml(o.value)}" ${(f.defaults || []).includes(o.value) ? "checked" : ""}><span>${escHtml(o.label)}</span></label>`).join("")
        : `<span class="cmd-cs-loading">${escHtml(t("UI.COMMANDS.LOADING_CAMS", "Cargando cámaras…"))}</span>`;
      return wrap(`${head}<div class="cmd-multi" data-multi="${k}"${f.type === "cams-multi" ? ' data-cams="1"' : ""}${f.source ? ` data-msource="${escHtml(f.source)}"` : ""}>${inner}</div>${hint}`);
    }
    if (f.type === "select") {
      const opts = (f.options || []).map((o) => {
        const v = typeof o === "object" ? o.value : o;
        return `<option value="${escHtml(v)}"${String(v) === String(f.default ?? "") ? " selected" : ""}>${escHtml(optText(o))}</option>`;
      }).join("");
      return wrap(`${head}<select id="f-${k}" data-key="${k}">${opts}</select>${hint}`);
    }
    if (f.type === "percent") {
      const amount = f.default !== undefined ? `value="${escHtml(f.default)}"` : "";
      return wrap(`${head}<div class="cmd-percent-wrap"><input type="number" id="f-${k}" data-key="${k}" min="1" max="99" step="1" ${amount}><span class="cmd-percent-suffix">%</span></div>${hint}`);
    }
    if (f.type === "size") {
      const amount = f.default !== undefined ? `value="${escHtml(f.default)}"` : "";
      const unit = f.defaultUnit === "TB" ? "TB" : "GB";
      return wrap(`${head}<div class="cmd-size-wrap"><input type="number" id="f-${k}" data-key="${k}" min="1" step="1" ${amount}><select data-key="${k}__unit"><option value="GB"${unit === "GB" ? " selected" : ""}>GB</option><option value="TB"${unit === "TB" ? " selected" : ""}>TB</option></select></div>${hint}`);
    }
    if (f.type === "folder") {
      return wrap(`${head}<div class="cmd-folder-wrap"><input type="text" id="f-${k}" data-key="${k}" data-folder="1" ${phAttr} autocomplete="off"><button type="button" class="cmd-folder-btn" data-for="${k}">📂 ${escHtml(t("UI.COMMANDS.PICK_FOLDER", "Elegir carpeta"))}</button></div>${hint}`);
    }
    if (f.type === "channel-select" || f.type === "channel-select-optional") {
      const attr = f.type === "channel-select" ? "required" : "optional";
      return wrap(`${head}<select id="f-${k}" data-key="${k}" data-channel-select="${attr}"${f.allLabel ? ` data-all-label="${escHtml(this._ft(f, "allLabel"))}"` : ""}><option value="">${escHtml(t("UI.COMMANDS.LOADING_CAMS", "Cargando cámaras…"))}</option></select>${hint}`);
    }
    const inputType = f.type === "password" ? "password" : f.type === "number" ? "number" : "text";
    const value = f.default !== undefined ? `value="${escHtml(f.default)}"` : "";
    const num = f.type === "number" ? `${f.min != null ? `min="${f.min}"` : ""} ${f.max != null ? `max="${f.max}"` : ""} step="${f.step || 1}"` : "";
    return wrap(`${head}<input type="${inputType}" id="f-${k}" data-key="${k}" ${phAttr} ${value} ${num}>${hint}`);
  }

  // ── Ejecución ────────────────────────────────────────────────────────────

  async _executeCommand(cmd) {
    if (this._busy) return;

    const detail = this.rootEl?.querySelector("#cmd-detail");
    if (!detail) return;

    // Recoger valores del formulario
    const formData = {};
    const err = (msg) => this._showResultNode((() => { const e = document.createElement("div"); e.className = "cmd-result-error"; e.innerHTML = `<span class="cmd-err-icon">✗</span> ${escHtml(msg)}`; return e; })(), false, 0);
    const en = getLocale() === "en";
    const visible = (f) => { const w = detail.querySelector(`[data-fw="${f.key}"]`); return !w || !w.classList.contains("cmd-hidden"); };
    (cmd.fields || []).forEach(f => {
      if (f.fixed !== undefined && (f.hidden || !visible(f))) { formData[f.key] = f.fixed; return; }
      if (f.hidden) return;
      if (!visible(f)) return;
      if (f.type === "multi" || f.type === "cams-multi") {
        const marks = [...detail.querySelectorAll(`.cmd-multi[data-multi="${f.key}"] input:checked`)].map(i => i.value);
        const vals = f.type === "cams-multi" || f.numeric ? marks.map(Number) : marks;
        formData[f.key] = vals.length ? (f.csv ? vals.join(",") : vals) : undefined;
        return;
      }
      const el = detail.querySelector(`[data-key="${f.key}"]`);
      if (!el) return;
      const v0 = el.type === "checkbox" ? "" : String(el.value ?? "").trim();
      if (f.type === "checkbox") {
        formData[f.key] = el.checked;
      } else if (f.type === "percent") {
        formData[f.key] = v0 === "" ? undefined : `${v0}%`;
      } else if (f.type === "datetime") {
        formData[f.key] = v0 === "" ? undefined : isoLocal(new Date(v0));
      } else if (f.type === "mb") {
        const u = detail.querySelector(`[data-key="${f.key}__unit"]`)?.value || "MB";
        formData[f.key] = v0 === "" ? undefined : Math.round(Number(v0) * (u === "GB" ? 1000 : 1));
      } else if ((f.type === "select" && f.numeric) || (f.type === "source" && f.numeric)) {
        formData[f.key] = v0 === "" ? undefined : Number(v0);
      } else if (f.type === "stepper") {
        if (v0 === "") formData[f.key] = undefined;
        else { const n = Number(v0); formData[f.key] = f.suffix ? `${n}${f.suffix}` : n; }
      } else if (f.type === "size") {
        const unit = detail.querySelector(`[data-key="${f.key}__unit"]`)?.value || "GB";
        formData[f.key] = v0 === "" ? undefined : `${v0}${unit}`;
      } else if (f.type === "json") {
        if (v0 === "") { formData[f.key] = undefined; }
        else { try { formData[f.key] = JSON.parse(v0); } catch (_) { formData[f.key] = v0; formData.__jsonError = this._ft(f, "label"); } }
      } else if (f.type === "number" || f.type === "channel-select" || f.type === "channel-select-optional") {
        formData[f.key] = v0 === "" ? undefined : Number(v0);
      } else {
        formData[f.key] = v0 === "" ? undefined : v0;
      }
      if (f.csvList && typeof formData[f.key] === "string") formData[f.key] = formData[f.key].split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);
      if (f.type === "source" && el.dataset.empty && formData[f.key] === "") formData[f.key] = undefined;
    });
    // Nombres internos que se calculan solos a partir de lo que la persona escribió.
    (cmd.fields || []).forEach(f => {
      if (f.derive && formData[f.derive] !== undefined) {
        formData[f.key] = String(formData[f.derive]).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40) || undefined;
      }
    });

    if (formData.__jsonError) { err((en ? "The format of this box is not valid: " : "El formato de este cuadro no es válido: ") + formData.__jsonError); return; }
    delete formData.__jsonError;

    // Validar campos requeridos
    for (const f of (cmd.fields || [])) {
      if (f.required && !f.hidden && !f.derive && visible(f) && (formData[f.key] === undefined || formData[f.key] === "")) {
        err((en ? "Please complete: " : "Falta completar: ") + this._ft(f, "label"));
        return;
      }
    }
    // Reglas simples de coherencia entre dos campos (por ejemplo «desde» antes que «hasta»).
    for (const [a1, b1] of [["from_ts", "to_ts"], ["desde", "hasta"], ["from", "to"]]) {
      if (formData[a1] && formData[b1] && String(formData[a1]) >= String(formData[b1]) && !/clip|link|telegram|email/.test(String(formData[b1]))) {
        err(en ? "The start must be earlier than the end." : "El inicio debe ser anterior al final.");
        return;
      }
    }

    // Validar rango de campos "percent" (el input permite escribir fuera de min/max a mano)
    for (const f of (cmd.fields || [])) {
      if (f.type !== "percent" || formData[f.key] === undefined) continue;
      const n = parseFloat(formData[f.key]);
      if (!Number.isFinite(n) || n <= 0 || n >= 100) {
        this._showResultNode(
          (() => { const e = document.createElement("div"); e.className = "cmd-result-error"; e.innerHTML = `<span class="cmd-err-icon">✗</span> ${escHtml(this._ft(f, "label"))}: ${en ? "choose a value between 1% and 99%" : "elija un valor entre 1% y 99%"}`; return e; })(),
          false, 0
        );
        return;
      }
    }

    // Regla de negocio: en FIFO, "liberar hasta" debe ser menor que "activar al llegar a"
    // (el borrado debe bajar el uso por debajo del umbral que lo disparó).
    if (cmd.id === "quota.overwrite.set" || cmd.id === "quota.overwrite.change") {
      const threshold = parseFloat(formData.threshold);
      const target = parseFloat(formData.target);
      if (Number.isFinite(threshold) && Number.isFinite(target) && target >= threshold) {
        this._showResultNode(
          (() => { const e = document.createElement("div"); e.className = "cmd-result-error"; e.innerHTML = `<span class="cmd-err-icon">✗</span> ${L("El valor de «Dejar de borrar» debe ser menor que el de «Empezar a borrar» (por ejemplo, 95% y 90%).", "“Stop deleting” must be lower than “Start deleting” (for example, 95% and 90%).")}`; return e; })(),
          false, 0
        );
        return;
      }
    }

    // Construir path, query y body
    let path = cmd.pathTemplate || cmd.path;
    const query = {};
    const body = {};

    (cmd.fields || []).forEach(f => {
      const val = formData[f.key];
      if (val === undefined) return;

      if (f.pathParam) {
        path = path.replace(`{${f.key}}`, encodeURIComponent(String(val)));
      } else if (f.queryParam || cmd.method === "GET") {
        query[f.key] = val;
      } else {
        body[f.key] = val;
      }
    });

    this._busy = true;
    const runBtn = detail.querySelector("#cmd-run-btn");
    if (runBtn) { runBtn.disabled = true; runBtn.textContent = `⟳ ${L("Ejecutando…", "Running…")}`; }

    this._showResultLoading();

    const res = await this._reqMaestra(
      cmd.method,
      path,
      cmd.method !== "GET" && Object.keys(body).length ? body : undefined,
      Object.keys(query).length ? query : undefined
    );

    this._busy = false;
    if (runBtn) { runBtn.disabled = false; runBtn.textContent = `▶ ${cmdAction(cmd)}`; }

    this._showResultNode(renderResult(cmd.id, res.data, res.ok, { api: this.api, method: cmd.method }), res.ok, res.status, { cmd, res });
    if (res.ok && cmd.id === "camera.add.async.post") recordarTrabajo("camera", res.data?.job_id || res.data?.id, getLocale() === "en" ? "Adding camera" : "Agregando cámara");
    if (res.ok && cmd.id === "encryption.convert.post") recordarTrabajo("conversion", res.data?.job_id || res.data?.id, getLocale() === "en" ? "Conversion" : "Conversión");
    if (res.ok && (cmd.id === "camera.add" || cmd.id === "camera.remove")) {
      this._channels = null;
    }

    if (cmd.wizardNext) {
      const channel = this._resolveWizardChannel(cmd, formData, res.data);
      const alreadyDone = !res.ok && this._isAlreadyDoneError(res);
      if (channel != null && (res.ok || alreadyDone)) {
        this._appendWizardBanner(cmd.wizardNext, channel, alreadyDone);
      }
    }
  }

  // ── Wizard: enlace al siguiente paso sugerido ───────────────────────────

  _resolveWizardChannel(cmd, formData, resData) {
    if (cmd.id === "camera.add") {
      return resData?.channel ?? formData.channel ?? null;
    }
    return formData.channel ?? null;
  }

  // El backend responde con mensajes tipo "storage already assigned for
  // channel", "quota already exists for channel X", "already initialized",
  // "channel already exists" cuando el paso ya estaba hecho. En esos casos
  // el error es informativo, no bloqueante — el wizard debe poder avanzar.
  _isAlreadyDoneError(res) {
    const msg = String(res?.data?.message || res?.data?.detail || res?.data?.error || "").toLowerCase();
    return msg.includes("already");
  }

  _appendWizardBanner(nextRef, channel, alreadyDone = false) {
    const wrap = this.rootEl?.querySelector("#cmd-result");
    if (!wrap) return;
    const nextMod = MODULES.find(m => m.id === nextRef.moduleId);
    const nextCmd = nextMod?.commands.find(c => c.id === nextRef.commandId);
    if (!nextMod || !nextCmd) return;

    const intro = alreadyDone
      ? L(`Este paso ya estaba configurado para <strong>la cámara ${escHtml(String(channel))}</strong>. Continúe con:`, `This step was already set up for <strong>camera ${escHtml(String(channel))}</strong>. Continue with:`)
      : L(`Siguiente paso sugerido para <strong>la cámara ${escHtml(String(channel))}</strong>:`, `Suggested next step for <strong>camera ${escHtml(String(channel))}</strong>:`);

    const banner = document.createElement("div");
    banner.className = "cmd-wizard-banner" + (alreadyDone ? " cmd-wizard-banner-info" : "");
    banner.innerHTML = `
      <div class="cmd-wizard-text">
        <span class="cmd-wizard-icon">→</span>
        ${intro} ${escHtml(cmdTitle(nextCmd))}
      </div>
      <div class="cmd-wizard-actions">
        <button class="cmd-wizard-skip" type="button">${L("Omitir", "Skip")}</button>
        <button class="cmd-wizard-next" type="button">${L("Continuar", "Continue")} →</button>
      </div>
    `;
    banner.querySelector(".cmd-wizard-skip").addEventListener("click", () => banner.remove());
    banner.querySelector(".cmd-wizard-next").addEventListener("click", () => {
      this._goToWizardStep(nextMod, nextCmd, channel);
    });
    wrap.appendChild(banner);
  }

  _goToWizardStep(mod, cmd, channel) {
    this._enterModule(mod);
    const list = this.rootEl.querySelector("#cmd-list");
    list?.querySelectorAll(".cmd-item").forEach(i => i.classList.remove("active"));
    list?.querySelector(`.cmd-item[data-cmd="${cmd.id}"]`)?.classList.add("active");
    this._activeCommand = cmd;
    this._renderForm(cmd, channel);
  }

  // ── Result ───────────────────────────────────────────────────────────────

  _showResultLoading() {
    const wrap = this.rootEl?.querySelector("#cmd-result");
    if (!wrap) return;
    wrap.innerHTML = `<div class="cmd-result-loading"><span class="cmd-spinning">⟳</span> ${L("Ejecutando…", "Running…")}</div>`;
  }

  _showResultNode(node, ok, status, meta) {
    const wrap = this.rootEl?.querySelector("#cmd-result");
    if (!wrap) return;
    wrap.innerHTML = "";
    if (meta && meta.res) {
      wrap.appendChild(buildResultView(meta.cmd, meta.res, node));
    } else if (!ok) {
      // Aviso de validación del formulario (todavía no se habló con el equipo).
      const msg = (node?.textContent || "").replace(/^[✗✕\s]+/, "").trim();
      wrap.appendChild(buildFormProblem(msg));
    } else if (node) {
      wrap.appendChild(node);
    }
    wrap.scrollTop = 0;
  }

  _clearResult() {
    const wrap = this.rootEl?.querySelector("#cmd-result");
    if (!wrap) return;
    wrap.innerHTML = `<div class="cmd-result-placeholder">${L("Sin resultado — pulse Ejecutar", "No result — press Run")}</div>`;
  }

  // ── Navegación ───────────────────────────────────────────────────────────

  _goBack() {
    this._activeModule = null;
    this._activeCommand = null;

    this.rootEl.querySelector("#cmd-bc-sep").classList.add("cmd-hidden");
    this.rootEl.querySelector("#cmd-bc-module").textContent = "";
    this.rootEl.querySelector("#cmd-title").textContent = "Comandos";
    this.rootEl.querySelector("#cmd-back").classList.remove("visible");

    this.rootEl.querySelector("#cmd-commands-view").classList.add("cmd-hidden");
    this._destroyAuditExplorer();
    this._apagadoActivo = false;
    this._renderModuleGrid();
    this.rootEl.querySelector("#cmd-modules-view").classList.remove("cmd-hidden");
    cargarEstados(this.api, { force: true }).then(mapa => { if (mapa && this.rootEl && !this._activeModule) { this._estados = mapa; this._renderModuleGrid(); } });
  }

  // ── Canal: carga de cámaras y estado ─────────────────────────────────────

  async _loadChannels() {
    if (this._channels) return this._channels;
    try {
      const res = await this._req("GET", "/camera/list");
      this._channels = (res.ok && Array.isArray(res.data)) ? res.data : [];
    } catch(_) { this._channels = []; }
    return this._channels;
  }

  async _populateChannelSelects(container, cmd, presetChannel = null) {
    const selects = container.querySelectorAll("select[data-channel-select]");
    if (!selects.length) return;
    const channels = await this._loadChannels();
    selects.forEach(sel => {
      const isOptional = sel.dataset.channelSelect === "optional";
      sel.innerHTML = (isOptional
        ? `<option value="">${escHtml(sel.dataset.allLabel || L("Todas las cámaras", "All cameras"))}</option>`
        : `<option value="">${escHtml(L("Elija una cámara…", "Choose a camera…"))}</option>`) +
        channels.map(ch => {
          const label = ch.name || `Cámara ${ch.channel}`;
          return `<option value="${escHtml(String(ch.channel))}">${escHtml(label)}</option>`;
        }).join("");
      if (!isOptional && channels.length === 1) {
        sel.value = String(channels[0].channel);
      }
      if (presetChannel != null && channels.some(c => String(c.channel) === String(presetChannel))) {
        sel.value = String(presetChannel);
      }
    });
    if (cmd.showChannelState) {
      const primarySel =
        container.querySelector("select[data-channel-select='required']") ||
        container.querySelector("select[data-channel-select]");
      if (primarySel) {
        primarySel.addEventListener("change", () => {
          const v = primarySel.value;
          const block = this.rootEl?.querySelector("#cmd-ch-state");
          if (!v) {
            if (block) block.innerHTML = '<span class="cmd-cs-idle">${L("Elija una cámara para ver su configuración actual", "Choose a camera to see its current settings")}</span>';
            return;
          }
          void this._loadChannelState(v);
        });
        if (primarySel.value) void this._loadChannelState(primarySel.value);
      }
    }
  }

  async _loadChannelState(channelId) {
    const block = this.rootEl?.querySelector("#cmd-ch-state");
    if (!block) return;
    block.innerHTML = '<span class="cmd-cs-loading">Cargando estado actual…</span>';
    try {
      const res = await this._req("GET", "/channel/status", undefined, { channel: channelId });
      if (!res.ok) throw new Error(res.data?.error || "error");
      const all = res.data?.channels || (Array.isArray(res.data) ? res.data : (res.data ? [res.data] : []));
      const ch = all.find(c => String(c.channel) === String(channelId)) || all[0];
      if (!ch) { block.innerHTML = '<span class="cmd-cs-empty">Sin datos para este canal</span>'; return; }
      this._renderChannelStateBlock(block, ch);
    } catch(_) {
      block.innerHTML = '<span class="cmd-cs-err">No se pudo cargar el estado del canal</span>';
    }
  }

  _renderChannelStateBlock(block, ch) {
    const fmtB = b => {
      if (b == null) return "—";
      if (b >= 1e12) return (b/1e12).toFixed(2)+" TB";
      if (b >= 1e9)  return (b/1e9).toFixed(1)+" GB";
      if (b >= 1e6)  return (b/1e6).toFixed(0)+" MB";
      return (b/1e3).toFixed(0)+" KB";
    };
    const q   = ch.quota             || {};
    const qm  = ch.quota_mode        || {};
    const rec = ch.recording_runtime || {};
    const rows = [];

    if (rec.active !== undefined) {
      const on = Boolean(rec.active);
      rows.push(`<div class="cmd-cs-row"><span class="cmd-cs-key">Grabación</span><span class="cmd-cs-val ${on ? "cmd-cs-ok" : "cmd-cs-off"}">${on ? "● Activa" : "○ Inactiva"}</span></div>`);
    }
    if (q.assigned && q.limit_bytes) {
      rows.push(`<div class="cmd-cs-row"><span class="cmd-cs-key">Cuota asignada</span><span class="cmd-cs-val">${escHtml(q.limit_human || fmtB(q.limit_bytes))}</span></div>`);
    } else {
      rows.push(`<div class="cmd-cs-row"><span class="cmd-cs-key">Cuota</span><span class="cmd-cs-val cmd-cs-muted">Sin asignar</span></div>`);
    }
    if (qm.policy_configured !== undefined) {
      let txt, cls;
      if (!qm.policy_configured)   { txt = "Sin configurar"; cls = "cmd-cs-muted"; }
      else if (qm.active)          { txt = `Activo — umbral ${escHtml(String(qm.threshold_percent))}%`; cls = "cmd-cs-warn"; }
      else                         { txt = `Configurado — umbral ${escHtml(String(qm.threshold_percent))}%, libera a ${escHtml(String(qm.target_percent))}%`; cls = ""; }
      rows.push(`<div class="cmd-cs-row"><span class="cmd-cs-key">Reciclado (FIFO)</span><span class="cmd-cs-val ${cls}">${txt}</span></div>`);
    }
    if (ch.storage_path) {
      rows.push(`<div class="cmd-cs-row"><span class="cmd-cs-key">Carpeta</span><span class="cmd-cs-val cmd-cs-mono">${escHtml(ch.storage_path)}</span></div>`);
    }

    if (!rows.length) { block.innerHTML = '<span class="cmd-cs-empty">Sin configuración registrada</span>'; return; }
    block.innerHTML = `<div class="cmd-cs-header">Estado actual — Canal ${escHtml(String(ch.channel))}</div>${rows.join("")}`;
  }

  // ── API ──────────────────────────────────────────────────────────────────

  // Comandos destructivos: el equipo pide la clave maestra del dueño. Se le
  // pregunta en una ventana propia (Electron no trae prompt()) y se reintenta
  // una sola vez por intento; la clave no se guarda.
  async _reqMaestra(method, path, body, query) {
    let res = await this._req(method, path, body, query);
    for (let intento = 0; intento < 3; intento++) {
      const code = res && res.data && res.data.error;
      if (!res || res.ok || (code !== "master_key_required" && code !== "master_key_wrong")) return res;
      const clave = await this._pedirClaveMaestra(code === "master_key_wrong");
      if (!clave) return res;
      res = await this._req(method, path, body, query, clave);
    }
    return res;
  }

  _pedirClaveMaestra(errada) {
    return new Promise(resolve => {
      const ov = document.createElement("div");
      ov.className = "cmd-mk-overlay";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-modal", "true");
      ov.innerHTML = `
        <div class="cmd-mk-card">
          <div class="cmd-mk-icon" aria-hidden="true">🔑</div>
          <div class="cmd-mk-title">${escHtml(t("UI.COMMANDS.MASTER_KEY.TITLE", "Clave maestra"))}</div>
          <div class="cmd-mk-text${errada ? " cmd-mk-error" : ""}">${escHtml(errada
            ? t("UI.COMMANDS.MASTER_KEY.WRONG", "La clave maestra no es correcta. Inténtelo de nuevo.")
            : t("UI.COMMANDS.MASTER_KEY.NEEDED", "Esta acción no se puede deshacer. Escriba la clave maestra para continuar."))}</div>
          <label class="cmd-mk-label">${escHtml(t("UI.COMMANDS.MASTER_KEY.LABEL", "Clave maestra"))}</label>
          <input class="cmd-mk-input" type="password" autocomplete="off" data-no-i18n>
          <div class="cmd-mk-hint">${escHtml(t("UI.COMMANDS.MASTER_KEY.HINT", "Solo el dueño del equipo la conoce. No se guarda."))}</div>
          <div class="cmd-mk-actions">
            <button type="button" class="cmd-clear-btn cmd-mk-btn" data-act="cancel">${escHtml(t("UI.COMMANDS.MASTER_KEY.CANCEL", "Cancelar"))}</button>
            <button type="button" class="cmd-run-btn cmd-mk-btn" data-act="ok">${escHtml(t("UI.COMMANDS.MASTER_KEY.CONTINUE", "Aceptar"))}</button>
          </div>
        </div>`;
      const input = ov.querySelector("input");
      const fin = v => { ov.remove(); resolve(v || ""); };
      ov.querySelector('[data-act="cancel"]').addEventListener("click", () => fin(""));
      ov.querySelector('[data-act="ok"]').addEventListener("click", () => fin(input.value));
      input.addEventListener("keydown", e => { if (e.key === "Enter") fin(input.value); if (e.key === "Escape") fin(""); });
      document.body.appendChild(ov);
      input.focus();
    });
  }

  async _req(method, path, body, query, masterKey) {
    if (!this.api) return { ok: false, status: 0, data: { error: "no_api" } };
    try {
      return await this.api({ method, path, body, query, ...(masterKey ? { masterKey } : {}) });
    } catch (err) {
      return { ok: false, status: 0, data: { error: err.message || String(err) } };
    }
  }

  destroy() {
    this._destroyAuditExplorer();
    this.rootEl?.remove();
    this.rootEl = null;
  }
}
