// Agentes — acceso TEMPORAL de agentes (IA, scripts) a la API local (reporte 097).
// Se elige correo, nivel y duración (10 min, 30 min o 1 h; nunca permanente). El SDK envía el código por correo:
// la app nunca lo muestra, solo el estado y el tiempo que le queda. Habla solo con /agentes/...

import { AgentesFlexible } from "./agentes-flexible.js";
import { statusCard, resultCard, button, confirmar, espera } from "../common/kv-ui.js";

function esc(v) {
  return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const NIVEL_ICONO = { lectura: "👁️", administracion: "🛠️", completo: "🔓" };
const NIVELES = [
  { id: "lectura", title: "Solo lectura", desc: "Consulta cámaras, grabaciones, estado y auditoría. No cambia nada." },
  { id: "administracion", title: "Administración", desc: "Además agrega y cambia cámaras, horarios y almacenamiento. No borra, no reinicia ni toca licencias." },
  { id: "completo", title: "Acceso completo", desc: "Todo lo anterior, también borrar, reiniciar y licencias. Nunca administra agentes ni la clave del equipo." },
];
const DURACIONES = [{ min: 10, label: "10 min" }, { min: 30, label: "30 min" }, { min: 60, label: "1 hora" }];
const ESTADO = { activo: ["Activo", "lc-ok"], vencido: ["Vencido", "lc-err"], revocado: ["Revocado", "lc-err"] };

// El correo del administrador nunca se muestra completo, venga como venga del servidor (P78).
function enmascarar(correo) {
  const v = String(correo ?? "");
  const i = v.indexOf("@");
  if (i < 1) return v;
  const u = v.slice(0, i);
  return `${u.length > 2 ? u.slice(0, 2) : u.slice(0, 1)}***${v.slice(i)}`;
}

function mmss(s) {
  const v = Math.max(0, Math.floor(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`;
}

export class AgentesPanel {
  constructor(mountEl, api) {
    this.mountEl = mountEl;
    this.api = api;
    this.rootEl = null;
    this.tab = "temporal";
    this.flexible = null;
    this.nivel = "lectura";
    this.minutos = 30;
    this.accesos = [];
    this._loadedAt = 0;
    this._timer = null;
  }

  mount() {
    const root = document.createElement("div");
    root.className = "lk-root ag-root";
    root.innerHTML = `
      <div class="lk-head"><div><div class="lk-title">Agentes</div>
        <div class="lk-sub">Da acceso a asistentes de inteligencia artificial o programas, solo por un tiempo y con los permisos que elijas.</div></div>
        <div class="lk-head-btns"><button type="button" class="kvu-btn" id="ag-refresh" title="Actualizar">↺ Actualizar</button></div></div>
      <div class="ag-tabs"><button type="button" class="kvu-dur-b sel" data-tab="temporal">Acceso temporal</button><button type="button" class="kvu-dur-b" data-tab="flexible">Acceso flexible</button></div>
      <div id="ag-body"></div>`;
    this.mountEl.appendChild(root);
    this.rootEl = root;
    root.querySelector("#ag-refresh").addEventListener("click", () => this.tab === "flexible" ? this.flexible.load() : this.load());
    root.querySelectorAll(".ag-tabs button").forEach((t) => t.addEventListener("click", () => this.setTab(t.dataset.tab)));
    this.load();
    this._timer = setInterval(() => this._tick(), 1000);
  }

  setTab(tab) {
    this.tab = tab;
    this.rootEl.querySelectorAll(".ag-tabs button").forEach((t) => t.classList.toggle("sel", t.dataset.tab === tab));
    const body = this.rootEl.querySelector("#ag-body");
    body.innerHTML = "";
    body.appendChild(espera("Cargando…"));
    if (tab === "flexible") {
      this.flexible = new AgentesFlexible(body, this.api);
      this.flexible.load();
    } else {
      this.load();
    }
  }

  destroy() {
    if (this._timer) clearInterval(this._timer);
    this._timer = null;
    this.rootEl?.remove();
    this.rootEl = null;
  }

  async load(aviso = null) {
    const body = this.rootEl?.querySelector("#ag-body");
    if (!body) return;
    let res;
    try { res = await this.api({ method: "GET", path: "/agentes/status" }); }
    catch (e) { res = null; }
    if (!res?.ok) {
      const why = res?.status === 404 ? "El módulo de agentes no está instalado en este equipo." : (res?.data?.message || "No pudimos ver los accesos. Revisa que el equipo esté encendido.");
      body.innerHTML = "";
      body.appendChild(resultCard({ ok: false, title: "No pudimos cargar los agentes", text: why, next: [{ label: "Reintentar", kind: "primary", onClick: () => this.load() }] }));
      return;
    }
    this.accesos = res.data.accesos || [];
    this._loadedAt = Date.now();
    this.render(res.data, aviso);
  }

  render(st, aviso) {
    const body = this.rootEl.querySelector("#ag-body");
    body.innerHTML = "";
    if (aviso) body.appendChild(aviso);
    if (!st.correo_configurado) body.appendChild(statusCard({ tone: "warn", icon: "✉️", title: "El envío de correo no está configurado", text: "Sin él no se pueden enviar los códigos. Pide ayuda a quien instaló el sistema." }));
    if (!st.correo_admin) body.appendChild(statusCard({ tone: "warn", icon: "👤", title: "Falta el correo de la persona administradora", text: "Se configura desde el equipo. Pide ayuda a quien instaló el sistema." }));
    const puede = st.correo_configurado && st.correo_admin;

    const sec = document.createElement("div");
    sec.className = "aj-sec";
    sec.innerHTML = `<div class="aj-sec-t">Dar acceso a un agente</div>
      <div class="lk-sub">El código se envía al correo <b data-no-i18n>${esc(enmascarar(st.correo_admin) || "—")}</b>. Vence solo: nunca es permanente.</div>
      <div class="kvu-label">¿Qué puede hacer?</div><div class="ag-levels" id="ag-levels"></div>
      <div class="kvu-label">¿Cuánto tiempo?</div><div class="kvu-dur" id="ag-durs"></div>
      <div class="lk-actions" id="ag-go"></div>`;
    body.appendChild(sec);
    const lv = sec.querySelector("#ag-levels");
    NIVELES.forEach((n) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = `kvu-cam ag-lvl ${n.id === this.nivel ? "sel" : ""}`;
      b.innerHTML = `<span class="kvu-cam-ic">${NIVEL_ICONO[n.id] || "🔑"}</span><span class="kvu-cam-name">${esc(n.title)}</span><small>${esc(n.desc)}</small>`;
      b.addEventListener("click", () => { this.nivel = n.id; lv.querySelectorAll(".ag-lvl").forEach((x) => x.classList.toggle("sel", x === b)); });
      lv.appendChild(b);
    });
    const du = sec.querySelector("#ag-durs");
    DURACIONES.forEach((d) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = `kvu-dur-b ${d.min === this.minutos ? "sel" : ""}`; b.textContent = d.label;
      b.addEventListener("click", () => { this.minutos = d.min; du.querySelectorAll(".kvu-dur-b").forEach((x) => x.classList.toggle("sel", x === b)); });
      du.appendChild(b);
    });
    const go = button("Dar acceso al agente", () => this.grant(go), "primary");
    go.disabled = !puede;
    sec.querySelector("#ag-go").appendChild(go);

    const lista = document.createElement("div");
    lista.className = "aj-sec";
    lista.innerHTML = `<div class="aj-sec-t">Accesos</div><div id="ag-list"></div>`;
    body.appendChild(lista);
    this._pintarLista();
  }

  _estadoDe(a) {
    const elapsed = (Date.now() - this._loadedAt) / 1000;
    const left = a.estado === "activo" ? a.segundos_restantes - elapsed : 0;
    return { left, estado: a.estado === "activo" && left <= 0 ? "vencido" : a.estado };
  }

  _pintarLista() {
    const list = this.rootEl.querySelector("#ag-list");
    if (!list) return;
    list.innerHTML = "";
    if (!this.accesos.length) { list.appendChild(statusCard({ icon: "🤖", title: "Todavía no hay accesos", text: "Cuando des uno, aparecerá aquí con el tiempo que le queda." })); return; }
    this.accesos.forEach((a) => {
      const { left, estado } = this._estadoDe(a);
      const [txt, cls] = ESTADO[estado] || [estado, ""];
      const nivel = NIVELES.find((n) => n.id === a.nivel)?.title || a.nivel;
      const dur = DURACIONES.find((d) => d.min === a.minutos)?.label || `${a.minutos} min`;
      const c = document.createElement("div");
      c.className = "lk-card";
      c.innerHTML = `<div class="lk-card-top"><span class="lk-cam">🤖 ${esc(nivel)}</span><span class="lk-badge ${estado === "activo" ? "ok" : "off"}">${esc(txt)}</span></div>
        <div class="lk-grid"><div><span class="lk-k">Duración</span><span class="lk-v">${esc(dur)}</span></div>
        <div><span class="lk-k">Tiempo restante</span><span class="lk-v ag-left" data-id="${esc(a.id)}">${estado === "activo" ? mmss(left) : "—"}</span></div>
        <div><span class="lk-k">Enviado a</span><span class="lk-v" data-no-i18n>${esc(enmascarar(a.email))}</span></div></div>
        <div class="lk-actions"></div>`;
      if (estado === "activo") c.querySelector(".lk-actions").appendChild(button("Quitar acceso", () => this.revoke(a.id), "danger-o"));
      list.appendChild(c);
    });
  }

  _tick() {
    const list = this.rootEl?.querySelector("#ag-list");
    if (!list || !this.accesos.some((a) => a.estado === "activo")) return;
    let vencio = false;
    list.querySelectorAll(".ag-left").forEach((td) => {
      const a = this.accesos.find((x) => x.id === td.dataset.id);
      if (!a || a.estado !== "activo") return;
      const { left } = this._estadoDe(a);
      if (left <= 0) vencio = true; else td.textContent = mmss(left);
    });
    if (vencio) this._pintarLista();
  }

  async grant(btn) {
    btn.disabled = true;
    btn.textContent = "Enviando código…";
    const res = await this.api({ method: "POST", path: "/agentes/grant", body: { nivel: this.nivel, minutos: this.minutos } });
    if (!res.ok) {
      btn.disabled = false; btn.textContent = "Dar acceso al agente";
      this.load(resultCard({ ok: false, title: "No se pudo dar el acceso", text: res.data?.message || "Inténtalo de nuevo en un momento." }));
      return;
    }
    const a = res.data.acceso;
    const hora = new Date(a.vence).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    await this.load(resultCard({ ok: true, title: "Código enviado", text: `Lo enviamos a ${enmascarar(a.email)}. Vence a las ${hora}.` }));
  }

  async revoke(id) {
    if (!(await confirmar({ title: "¿Quitar este acceso?", text: "El agente dejará de poder entrar de inmediato.", ok: "Sí, quitar acceso" }))) return;
    const res = await this.api({ method: "POST", path: "/agentes/revoke", body: { id } });
    await this.load(resultCard({ ok: res.ok, title: res.ok ? "Acceso quitado" : "No se pudo quitar", text: res.ok ? "El agente ya no puede entrar." : (res.data?.message || "") }));
  }
}
