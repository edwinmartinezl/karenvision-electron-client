// Agentes · acceso FLEXIBLE (P78): asistente paso a paso para dar a un agente acceso a módulos y comandos concretos.
// Pasos: Nombre → Módulos (tarjetas; cada una se abre a su lista de comandos con buscador) → Canales (los reales del sistema)
// → Límites → Revisión con clave maestra. El código del agente se muestra UNA sola vez. El correo del administrador no se toca aquí.
import { PERMISOS_P78, MODULOS_P78 } from "./permisos-p78.js";
import { TXT } from "./textos-flex.js";
import { t, getLocale } from "../../core/i18n.js";

const x = (k, v) => t(`UI.AGENTES.FLEX.${k}`, TXT[k], v);
const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const PASOS = ["STEP1", "STEP2", "STEP3", "STEP4", "STEP5"];
const SOLO_LECTURA = /\.(list|show|status|summary|get|estado|eventos?|zonas?|reglas?|objetivos?|destinos?|logs|usage|preflight|realtime|recording_status|time)$/;

// Icono de cada módulo (para reconocerlo de un vistazo)
const MOD_ICONO = { api: "🧩", audit: "📋", calc: "🧮", camera: "📹", channel: "🎞️", clip: "🎬", cloud: "☁️", deteccion: "🎯", events: "🔔", export: "📤", group: "🗂️",
  health: "🩺", labs: "🧪", licencia: "🔑", license: "🔑", license_sync: "🔄", link: "🔗", live: "👁️", mcp: "🤖", nvr: "📼", performance: "⚡", play: "▶️", playback: "⏪",
  quota: "📏", record: "⏺️", recording: "⏺️", schedule: "🗓️", service: "🛠️", skill: "🧠", storage: "💾", system: "🖥️", telegram: "✈️", timeline: "🕒", timezone: "🌍", update: "⬆️" };

export class AgentesFlexible {
  constructor(bodyEl, api) {
    this.body = bodyEl;
    this.api = api;
    this.accesos = [];
    this.catalogo = [];          // [{permiso, modulo, titulo:{es,en}}]
    this.camaras = null;         // null = no se pudo leer; [] = no hay
    this.aviso = "";
    this._reset();
    this.vista = "lista";        // "lista" | "asistente"
  }

  _reset() {
    this.paso = 0;
    this.nombre = "";
    this.sel = new Set();
    this.modAbierto = null;
    this.busqueda = "";
    this.busquedaMod = "";
    this.canalesTodos = true;
    this.canalesSel = new Set();
    this.canalesTxt = "";
    this.lan = false;
    this.rate = "";
    this.err = "";
  }

  async load(aviso = "") {
    this.aviso = aviso;
    const res = await this.api({ method: "GET", path: "/agentes/avanzado/list" });
    if (!res.ok) {
      const why = res.status === 404 ? x("ERR_NOFLEX") : (res.data?.message || res.data?.error || res.status);
      this.body.innerHTML = `<div class="agw-empty agw-err">${esc(why)}</div>`;
      return;
    }
    this.accesos = res.data.accesos || [];
    // Servidores sin catálogo detallado: se usa el catálogo que el cliente ya trae.
    this.catalogo = res.data.catalogo_detalle?.length
      ? res.data.catalogo_detalle
      : Object.entries(PERMISOS_P78).map(([permiso, v]) => ({ permiso, modulo: v.m, titulo: MODULOS_P78[v.m] || { es: v.m, en: v.m } }));
    this.vista = "lista";
    this.render();
  }

  // ── datos ──────────────────────────────────────────────────────────────────────────────────
  _en() { return String(getLocale() || "es").startsWith("en"); }
  _modTitulo(id) {
    const m = MODULOS_P78[id] || this.catalogo.find((e) => e.modulo === id)?.titulo || { es: id, en: id };
    return this._en() ? (m.en || m.es) : m.es;
  }
  _modulos() {
    const m = new Map();
    for (const e of this.catalogo) {
      if (!m.has(e.modulo)) m.set(e.modulo, { id: e.modulo, titulo: this._modTitulo(e.modulo), permisos: [] });
      m.get(e.modulo).permisos.push(e.permiso);
    }
    return [...m.values()].sort((a, b) => a.titulo.localeCompare(b.titulo, this._en() ? "en" : "es"));
  }
  _info(p) { return PERMISOS_P78[p] || { t: p, d: "", m: "" }; }

  async _cargarCamaras() {
    if (this.camaras !== null) return;
    try {
      const r = await this.api({ method: "GET", path: "/camera/list" });
      this.camaras = r.ok && Array.isArray(r.data) ? r.data : null;
    } catch (_) { this.camaras = null; }
  }

  // ── pantallas ──────────────────────────────────────────────────────────────────────────────
  render() {
    if (this.vista === "asistente") return this._renderAsistente();
    this.body.innerHTML = `
      <div class="agw-intro">${esc(x("INTRO"))}</div>
      <div id="agf-msg">${this.aviso}</div>
      <div class="agw-bar"><div class="agw-h agw-grow">${esc(x("LIST_TITLE"))}</div>
        <button class="agw-btn agw-primary" id="agw-new">${esc(x("NEW"))}</button></div>
      <div id="agf-list">${this._listaHtml()}</div>`;
    this.body.querySelector("#agw-new").addEventListener("click", async () => {
      this._reset(); this.vista = "asistente";
      this.body.innerHTML = `<div class="agw-empty">${esc(x("LOADING"))}</div>`;
      await this._cargarCamaras();
      this.render();
    });
    this.body.querySelectorAll(".agf-rotate").forEach((b) => b.addEventListener("click", () => this.rotar(b)));
    this.body.querySelectorAll(".agf-revoke").forEach((b) => b.addEventListener("click", () => this.revocar(b)));
    this._copiar();
  }

  _resumen(a) {
    const permisos = a.permisos_efectivos || [];
    const mods = new Set(permisos.map((p) => this._modTitulo(this._info(p).m || this.catalogo.find((e) => e.permiso === p)?.modulo || "")).filter(Boolean));
    const lista = [...mods].slice(0, 6).join(", ");
    return `${x("CMD_COUNT", { n: permisos.length })}${lista ? ` · ${lista}${mods.size > 6 ? "…" : ""}` : ""}`;
  }

  _listaHtml() {
    if (!this.accesos.length) return `<div class="agw-empty">${esc(x("LIST_EMPTY"))}</div>`;
    return this.accesos.map((a) => {
      const activo = a.estado === "activo";
      const uso = a.ultimo_uso
        ? x("USED", { fecha: new Date(a.ultimo_uso).toLocaleString() }) + (a.ultimo_motor ? x("USED_ENGINE", { m: a.ultimo_motor }) : "")
        : x("NOT_USED");
      const red = a.lan_only ? x("NET_LAN") : x("NET_ANY");
      return `<div class="agw-card ${activo ? "" : "agw-off"}" data-id="${esc(a.id)}">
        <div class="agw-card-head"><span class="agw-name" data-no-i18n>${esc(a.nombre)}</span>
          <span class="agw-pill ${activo ? "agw-ok" : "agw-bad"}">${esc(activo ? x("ACTIVE") : x("REVOKED"))}</span></div>
        <div class="agw-line">${esc(this._resumen(a))}</div>
        <div class="agw-line">${esc(x("LINE_CH", { c: a.canales, net: red, r: a.tope_por_minuto }))}</div>
        <div class="agw-line agw-dim"><span data-no-i18n>${esc(uso)}</span> · ${esc(x("CODE_END", { fin: a.token_fin || "" }))}</div>
        ${activo ? `<div class="agw-actions"><input class="agw-input agf-pw" type="password" placeholder="${esc(x("PASS_CARD"))}" autocomplete="new-password">
          <button class="agw-btn agf-rotate" data-id="${esc(a.id)}">${esc(x("ROTATE"))}</button>
          <button class="agw-btn agw-danger agf-revoke" data-id="${esc(a.id)}">${esc(x("REVOKE"))}</button></div>` : ""}</div>`;
    }).join("");
  }

  _renderAsistente() {
    const pasos = PASOS.map((k, i) => `<div class="agw-step ${i === this.paso ? "agw-cur" : i < this.paso ? "agw-done" : ""}">
      <span class="agw-dot">${i < this.paso ? "✓" : i + 1}</span><span class="agw-steplabel">${esc(x(k))}</span></div>`).join('<span class="agw-sep"></span>');
    const ultimo = this.paso === PASOS.length - 1;
    this.body.innerHTML = `
      <div class="agw-steps">${pasos}</div>
      <div id="agf-msg">${this.err ? `<div class="agw-error">✘ ${esc(this.err)}</div>` : ""}</div>
      <div class="agw-panel" id="agw-panel"></div>
      <div class="agw-nav">
        <button class="agw-btn" id="agw-cancel">${esc(x("CANCEL"))}</button><span class="agw-grow"></span>
        ${this.paso > 0 ? `<button class="agw-btn" id="agw-prev">${esc(x("PREV"))}</button>` : ""}
        <button class="agw-btn agw-primary" id="agw-next">${esc(ultimo ? x("CREATE") : x("NEXT"))}</button>
      </div>`;
    const panel = this.body.querySelector("#agw-panel");
    [this._p1, this._p2, this._p3, this._p4, this._p5][this.paso].call(this, panel);
    this.body.querySelector("#agw-cancel").addEventListener("click", () => { this.vista = "lista"; this.render(); });
    this.body.querySelector("#agw-prev")?.addEventListener("click", () => { this._leer(); this.err = ""; this.paso--; this.modAbierto = null; this.render(); });
    this.body.querySelector("#agw-next").addEventListener("click", () => this._siguiente());
  }

  // Lee los campos visibles antes de cambiar de paso.
  _leer() {
    const q = (s) => this.body.querySelector(s);
    if (this.paso === 0 && q("#agw-name")) this.nombre = q("#agw-name").value.trim();
    if (this.paso === 2 && q("#agw-manual")) this.canalesTxt = q("#agw-manual").value.trim();
    if (this.paso === 3) { this.lan = q("#agw-lan").checked; this.rate = q("#agw-rate").value; }
  }

  _siguiente() {
    this._leer();
    this.err = "";
    if (this.paso === 0 && !/^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ][A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ ._\-]{1,39}$/.test(this.nombre)) this.err = x("ERR_NAME");
    else if (this.paso === 1 && !this.sel.size) this.err = x("ERR_NOCMD");
    else if (this.paso === 2 && !this.canalesTodos && !this.canalesSel.size && !this.canalesTxt) this.err = x("ERR_CH");
    if (this.err) { this.render(); return; }
    if (this.paso < PASOS.length - 1) { this.paso++; this.modAbierto = null; this.render(); return; }
    this.crear();
  }

  // Paso 1 · nombre
  _p1(p) {
    p.innerHTML = `<div class="agw-h">${esc(x("S1_TITLE"))}</div><div class="agw-hint">${esc(x("S1_HINT"))}</div>
      <input class="agw-input agw-big" id="agw-name" maxlength="40" autocomplete="off" placeholder="${esc(x("S1_PLACE"))}" value="${esc(this.nombre)}">`;
    const i = p.querySelector("#agw-name");
    i.focus();
    i.addEventListener("keydown", (e) => { if (e.key === "Enter") this._siguiente(); });
  }

  // Paso 2 · módulos como tarjetas; al abrir una, la lista de comandos
  _p2(p) {
    if (this.modAbierto) return this._p2Modulo(p);
    const q = norm(this.busqueda);
    const hay = (m) => !q || norm(m.titulo).includes(q) || m.permisos.some((id) => norm(this._info(id).t).includes(q) || norm(this._info(id).d).includes(q));
    const mods = this._modulos().filter(hay);
    const tarjetas = mods.map((m) => {
      const n = m.permisos.filter((id) => this.sel.has(id)).length;
      const todo = n === m.permisos.length;
      return `<div class="agw-mod ${n ? "agw-mod-on" : ""}" data-mod="${esc(m.id)}" tabindex="0" role="button">
        <label class="agw-modtick" title="${esc(x("MOD_ALL"))}"><input type="checkbox" class="agw-modall" data-mod="${esc(m.id)}" ${todo ? "checked" : ""}></label>
        <div class="agw-modicon">${MOD_ICONO[m.id] || "📦"}</div>
        <div class="agw-modname">${esc(m.titulo)}</div>
        <div class="agw-modcount ${n ? "agw-has" : ""}">${esc(x("MOD_COUNT", { n, total: m.permisos.length }))}</div></div>`;
    }).join("");
    p.innerHTML = `<div class="agw-h">${esc(x("S2_TITLE"))}</div><div class="agw-hint">${esc(x("S2_HINT"))}</div>
      <div class="agw-tools"><input class="agw-input agw-search" id="agw-q" placeholder="${esc(x("S2_SEARCH"))}" value="${esc(this.busqueda)}">
        <button class="agw-btn agw-small" id="agw-read">${esc(x("S2_QUICK_READ"))}</button>
        <button class="agw-btn agw-small" id="agw-all">${esc(x("S2_QUICK_ALL"))}</button>
        <button class="agw-btn agw-small" id="agw-none">${esc(x("S2_QUICK_NONE"))}</button>
        <span class="agw-total" id="agw-total">${esc(x("SEL_TOTAL", { n: this.sel.size }))}</span></div>
      <div class="agw-grid">${tarjetas || `<div class="agw-empty">${esc(x("S2_NONE_FOUND"))}</div>`}</div>`;
    const mapa = new Map(this._modulos().map((m) => [m.id, m]));
    p.querySelector("#agw-q").addEventListener("input", (e) => { this.busqueda = e.target.value; const pos = e.target.selectionStart; this._p2(p); const n = p.querySelector("#agw-q"); n.focus(); n.setSelectionRange(pos, pos); });
    const poner = (fn) => { this.catalogo.forEach((e) => (fn(e) ? this.sel.add(e.permiso) : this.sel.delete(e.permiso))); this._p2(p); };
    p.querySelector("#agw-read").addEventListener("click", () => poner((e) => SOLO_LECTURA.test(e.permiso)));
    p.querySelector("#agw-all").addEventListener("click", () => poner(() => true));
    p.querySelector("#agw-none").addEventListener("click", () => poner(() => false));
    p.querySelectorAll(".agw-modall").forEach((c) => c.addEventListener("change", () => {
      mapa.get(c.dataset.mod).permisos.forEach((id) => (c.checked ? this.sel.add(id) : this.sel.delete(id)));
      this._p2(p);
    }));
    p.querySelectorAll(".agw-mod").forEach((b) => {
      const abrir = () => { this.modAbierto = b.dataset.mod; this.busquedaMod = ""; this._p2(p); };
      b.addEventListener("click", (e) => { if (e.target.closest(".agw-modtick")) return; abrir(); });
      b.addEventListener("keydown", (e) => { if (e.key === "Enter") abrir(); });
    });
  }

  _p2Modulo(p) {
    const m = this._modulos().find((e) => e.id === this.modAbierto);
    const q = norm(this.busquedaMod);
    const ids = m.permisos.filter((id) => !q || norm(this._info(id).t).includes(q) || norm(this._info(id).d).includes(q) || norm(id).includes(q));
    const n = m.permisos.filter((id) => this.sel.has(id)).length;
    const filas = ids.map((id) => {
      const i = this._info(id);
      return `<label class="agw-cmd ${this.sel.has(id) ? "agw-cmd-on" : ""}"><input type="checkbox" data-perm="${esc(id)}" ${this.sel.has(id) ? "checked" : ""}>
        <span class="agw-cmdtext"><span class="agw-cmdtitle">${esc(i.t)}</span><span class="agw-cmddesc">${esc(i.d)}</span></span>
        <code class="agw-id" data-no-i18n>${esc(id)}</code></label>`;
    }).join("");
    p.innerHTML = `<div class="agw-bar"><button class="agw-btn agw-small" id="agw-back">${esc(x("BACK_MODS"))}</button>
        <div class="agw-h agw-grow">${esc(m.titulo)}</div>
        <label class="agw-check"><input type="checkbox" id="agw-modall" ${n === m.permisos.length ? "checked" : ""}> <span>${esc(x("MOD_ALL"))}</span></label>
        <span class="agw-total">${esc(x("MOD_COUNT", { n, total: m.permisos.length }))}</span></div>
      <input class="agw-input agw-search" id="agw-qm" placeholder="${esc(x("MOD_SEARCH"))}" value="${esc(this.busquedaMod)}">
      <div class="agw-cmds">${filas || `<div class="agw-empty">${esc(x("S2_NONE_FOUND"))}</div>`}</div>`;
    p.querySelector("#agw-back").addEventListener("click", () => { this.modAbierto = null; this._p2(p); });
    p.querySelector("#agw-modall").addEventListener("change", (e) => { m.permisos.forEach((id) => (e.target.checked ? this.sel.add(id) : this.sel.delete(id))); this._p2Modulo(p); });
    p.querySelector("#agw-qm").addEventListener("input", (e) => { this.busquedaMod = e.target.value; const pos = e.target.selectionStart; this._p2Modulo(p); const nuevo = p.querySelector("#agw-qm"); nuevo.focus(); nuevo.setSelectionRange(pos, pos); });
    p.querySelectorAll("input[data-perm]").forEach((c) => c.addEventListener("change", () => {
      c.checked ? this.sel.add(c.dataset.perm) : this.sel.delete(c.dataset.perm);
      c.closest(".agw-cmd").classList.toggle("agw-cmd-on", c.checked);
      const total = m.permisos.filter((id) => this.sel.has(id)).length;
      p.querySelector("#agw-modall").checked = total === m.permisos.length;
      p.querySelector(".agw-bar .agw-total").textContent = x("MOD_COUNT", { n: total, total: m.permisos.length });
    }));
  }

  // Paso 3 · canales reales del sistema
  _p3(p) {
    const cams = this.camaras;
    let cuerpo;
    if (cams === null) {
      cuerpo = `<div class="agw-hint">${esc(x("S3_NOLIST"))}</div>
        <input class="agw-input" id="agw-manual" placeholder="${esc(x("S3_MANUAL"))}" value="${esc(this.canalesTxt)}">`;
    } else if (!cams.length) {
      cuerpo = `<div class="agw-note">${esc(x("S3_EMPTY"))}</div>`;
    } else {
      const losas = cams.map((c) => {
        const n = Number(c.channel);
        const on = this.canalesSel.has(n);
        return `<button type="button" class="agw-ch ${on ? "agw-ch-on" : ""}" data-ch="${n}" ${this.canalesTodos ? "disabled" : ""}>
          <span class="agw-chnum">${esc(x("CH_LABEL", { n }))}</span><span class="agw-chname" data-no-i18n>${esc(c.name || c.ip || "")}</span></button>`;
      }).join("");
      cuerpo = `<div class="agw-chgrid">${losas}</div>
        <div class="agw-total">${esc(x("CH_COUNT", { n: this.canalesSel.size }))}</div>`;
    }
    const hayLista = cams === null || cams.length;
    p.innerHTML = `<div class="agw-h">${esc(x("S3_TITLE"))}</div><div class="agw-hint">${esc(x("S3_HINT"))}</div>
      <label class="agw-option ${this.canalesTodos ? "agw-option-on" : ""}"><input type="checkbox" id="agw-chall" ${this.canalesTodos ? "checked" : ""}>
        <span><span class="agw-optt">${esc(x("S3_ALL"))}</span><span class="agw-opts">${esc(x("S3_ALL_SUB"))}</span></span></label>
      ${hayLista ? `<div class="agw-sub">${esc(x("S3_CHOOSE"))}</div>` : ""}${cuerpo}`;
    p.querySelector("#agw-chall").addEventListener("change", (e) => { this._leer(); this.canalesTodos = e.target.checked; this._p3(p); });
    p.querySelectorAll(".agw-ch").forEach((b) => b.addEventListener("click", () => {
      const n = Number(b.dataset.ch);
      this.canalesSel.has(n) ? this.canalesSel.delete(n) : this.canalesSel.add(n);
      this._p3(p);
    }));
    p.querySelector("#agw-manual")?.addEventListener("input", () => { if (p.querySelector("#agw-manual").value.trim()) { this.canalesTodos = false; p.querySelector("#agw-chall").checked = false; } });
  }

  // Paso 4 · límites
  _p4(p) {
    p.innerHTML = `<div class="agw-h">${esc(x("S4_TITLE"))}</div>
      <label class="agw-option ${this.lan ? "agw-option-on" : ""}"><input type="checkbox" id="agw-lan" ${this.lan ? "checked" : ""}>
        <span><span class="agw-optt">${esc(x("S4_LAN"))}</span><span class="agw-opts">${esc(x("S4_LAN_SUB"))}</span></span></label>
      <div class="agw-sub">${esc(x("S4_RATE"))}</div><div class="agw-hint">${esc(x("S4_RATE_SUB"))}</div>
      <input class="agw-input" id="agw-rate" type="number" min="1" value="${esc(this.rate)}">`;
    p.querySelector("#agw-lan").addEventListener("change", (e) => e.target.closest(".agw-option").classList.toggle("agw-option-on", e.target.checked));
  }

  _canalesTexto() {
    if (this.canalesTodos) return "";
    if (this.canalesSel.size) return [...this.canalesSel].sort((a, b) => a - b).join(",");
    return this.canalesTxt;
  }

  // Paso 5 · revisión
  _p5(p) {
    const porMod = new Map();
    for (const id of this.sel) {
      const m = this.catalogo.find((e) => e.permiso === id)?.modulo || "";
      porMod.set(m, (porMod.get(m) || 0) + 1);
    }
    const mods = [...porMod].map(([m, n]) => `<span class="agw-chip">${esc(this._modTitulo(m))} · ${n}</span>`).join("");
    const canales = this._canalesTexto();
    p.innerHTML = `<div class="agw-h">${esc(x("S5_TITLE"))}</div>
      <div class="agw-review">
        <div class="agw-rv"><span class="agw-rk">${esc(x("S5_NAME"))}</span><span class="agw-rval" data-no-i18n>${esc(this.nombre)}</span></div>
        <div class="agw-rv"><span class="agw-rk">${esc(x("S5_MODS"))}</span><span class="agw-rval">${esc(x("CMD_COUNT", { n: this.sel.size }))}<div class="agw-chips">${mods}</div></span></div>
        <div class="agw-rv"><span class="agw-rk">${esc(x("S5_CH"))}</span><span class="agw-rval">${canales ? `<span data-no-i18n>${esc(canales)}</span>` : esc(x("S5_ALLCH"))}</span></div>
        <div class="agw-rv"><span class="agw-rk">${esc(x("S5_NET"))}</span><span class="agw-rval">${esc(this.lan ? x("S5_LAN_Y") : x("S5_LAN_N"))}</span></div>
        <div class="agw-rv"><span class="agw-rk">${esc(x("S5_RATE"))}</span><span class="agw-rval">${esc(this.rate ? this.rate : x("S5_DEF"))}</span></div>
      </div>
      <div class="agw-note">${esc(x("S5_ENGINE"))}</div>
      <div class="agw-sub">${esc(x("S5_PASS"))}</div>
      <input class="agw-input" id="agw-pass" type="password" autocomplete="new-password">`;
    p.querySelector("#agw-pass").addEventListener("keydown", (e) => { if (e.key === "Enter") this._siguiente(); });
  }

  // ── acciones ───────────────────────────────────────────────────────────────────────────────
  _error(res) {
    const code = res.data?.error;
    const mapa = { clave_incorrecta: "ERR_BADPASS", nombre_invalido: "ERR_BADNAME", agent_engine_required: "ERR_ENGINE" };
    return mapa[code] ? x(mapa[code]) : (res.data?.message || code || res.status);
  }

  _tokenHtml(titulo, token) {
    return `<div class="agw-token"><div class="agw-token-title">✓ ${esc(titulo)}</div>
      <div class="agw-token-note">${esc(x("TOKEN_NOTE"))}</div>
      <code class="agw-token-code" data-no-i18n id="agf-token-code">${esc(token)}</code>
      <button class="agw-btn" id="agf-copy">${esc(x("COPY"))}</button></div>`;
  }

  _copiar() {
    const el = this.body.querySelector("#agf-copy");
    if (!el) return;
    el.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(this.body.querySelector("#agf-token-code").textContent); el.textContent = x("COPIED"); }
      catch (_) { el.textContent = x("COPY_MANUAL"); }
    });
  }

  async crear() {
    const pass = this.body.querySelector("#agw-pass")?.value || "";
    if (!pass) { this.err = x("ERR_PASS"); this.render(); return; }
    const body = { password: pass, name: this.nombre, allow: [...this.sel], lan_only: this.lan };
    const canales = this._canalesTexto();
    if (canales) body.channels = canales;
    if (Number(this.rate) > 0) body.max_per_minute = Number(this.rate);
    const btn = this.body.querySelector("#agw-next"); btn.disabled = true;
    const res = await this.api({ method: "POST", path: "/agentes/avanzado/create", body });
    if (!res.ok) { btn.disabled = false; this.err = this._error(res); this._renderAsistente(); return; }
    const token = res.data.token;
    this._reset();
    await this.load(this._tokenHtml(x("TOKEN_OK"), token));
  }

  async rotar(btn) {
    const pass = btn.closest(".agw-card").querySelector(".agf-pw").value;
    const msg = this.body.querySelector("#agf-msg");
    if (!pass) { msg.innerHTML = `<div class="agw-error">✘ ${esc(x("ERR_PASS_CARD"))}</div>`; return; }
    if (!window.confirm(x("ROTATE_ASK"))) return;
    const a = this.accesos.find((e) => e.id === btn.dataset.id);
    const res = await this.api({ method: "POST", path: "/agentes/avanzado/rotate", body: { password: pass, name: a.nombre } });
    if (!res.ok) { msg.innerHTML = `<div class="agw-error">✘ ${esc(this._error(res))}</div>`; return; }
    await this.load(this._tokenHtml(x("TOKEN_NEW"), res.data.token));
  }

  async revocar(btn) {
    const pass = btn.closest(".agw-card").querySelector(".agf-pw").value;
    const msg = this.body.querySelector("#agf-msg");
    if (!pass) { msg.innerHTML = `<div class="agw-error">✘ ${esc(x("ERR_PASS_CARD"))}</div>`; return; }
    if (!window.confirm(x("REVOKE_ASK"))) return;
    const a = this.accesos.find((e) => e.id === btn.dataset.id);
    const res = await this.api({ method: "POST", path: "/agentes/avanzado/revoke", body: { password: pass, name: a.nombre } });
    if (!res.ok) { msg.innerHTML = `<div class="agw-error">✘ ${esc(this._error(res))}</div>`; return; }
    await this.load(`<div class="agw-okmsg">✓ ${esc(x("REVOKED_OK"))}</div>`);
  }
}
