// Compartir clips — pantalla por tareas (sin comandos). Usa los mismos endpoints /link/... del NVR.
import { esc, cameraPicker, momentPicker, durationPicker, statusCard, resultCard, button, progressBar,
  confirmar, pedirClave, errorHumano, isoLocal, fechaHumana, duracionHumana } from "../common/kv-ui.js";

const DURACIONES = [
  { value: "1h", label: "1 hora", seg: 3600 }, { value: "2h", label: "2 horas", seg: 7200 },
  { value: "24h", label: "1 día", seg: 86400 }, { value: "3d", label: "3 días", seg: 259200 },
];
const ESTADOS = {
  activo: ["Activo", "ok"], preparando: ["Preparando…", "warn"], vencido: ["Vencido", "off"],
  revocado: ["Desactivado", "off"], error: ["No se pudo crear", "err"],
};
const ERRORES = {
  sin_grabacion: "No hay video grabado de esa cámara en ese momento. Elige otro momento.",
  tope_por_canal: "Esa cámara ya tiene muchos enlaces activos. Desactiva alguno e inténtalo otra vez.",
  duracion_excede_maximo: "Ese tiempo es mayor al permitido. Elige uno más corto.",
  nube_no_configurada: "Falta conectar el servicio de enlaces. Pide ayuda a quien instaló el sistema.",
  password_incorrecta: "La clave no es correcta.", wrong_password: "La clave no es correcta.",
};
const TAMANOS = [{ v: 50, l: "50 MB" }, { v: 100, l: "100 MB" }, { v: 200, l: "200 MB" }];
const DIAS = [1, 3];            // el equipo permite como máximo 3 días de vida para un enlace

export class LinkPanel {
  constructor(mountEl, api) { this.mountEl = mountEl; this.api = api; this.rootEl = null; this.cams = []; }

  mount() {
    this.rootEl = document.createElement("div");
    this.rootEl.className = "lk-root";
    this.mountEl.appendChild(this.rootEl);
    this.lista();
  }
  destroy() { this.rootEl?.remove(); this.rootEl = null; clearTimeout(this._poll); }

  _nombre(canal) { const c = this.cams.find((x) => x.channel === canal); return c?.name || `Cámara ${canal}`; }
  _cabecera(titulo, sub = "") {
    return `<div class="lk-head"><div><div class="lk-title">${esc(titulo)}</div>${sub ? `<div class="lk-sub">${esc(sub)}</div>` : ""}</div><div class="lk-head-btns"></div></div>`;
  }

  // ── Pantalla principal: lo que ya existe ──────────────────────
  async lista(aviso = null) {
    clearTimeout(this._poll);
    const r = this.rootEl; r.innerHTML = `<div class="lk-load">Cargando…</div>`;
    const [st, ls, cm] = await Promise.all([
      this.api({ method: "GET", path: "/link/status" }), this.api({ method: "GET", path: "/link/list" }), this.api({ method: "GET", path: "/camera/list" }),
    ]).catch(() => [null, null, null]);
    if (!st?.ok) { r.innerHTML = ""; r.appendChild(resultCard({ ok: false, title: "No pudimos ver tus enlaces", text: "Revisa que el equipo esté encendido y conectado, y vuelve a intentarlo.", next: [{ label: "Reintentar", onClick: () => this.lista(), kind: "primary" }] })); return; }
    this.cams = Array.isArray(cm?.data) ? cm.data : [];
    this.estado = st.data; const links = (ls?.data?.links || []).slice().sort((a, b) => String(b.creado).localeCompare(String(a.creado)));
    r.innerHTML = this._cabecera("Compartir clips", "Crea un enlace para que otra persona vea un momento de una cámara, sin darle acceso al sistema.");
    const hb = r.querySelector(".lk-head-btns");
    if (this.estado.activado) hb.appendChild(button("＋ Crear enlace", () => this.asistente(), "primary"));
    if (aviso) r.appendChild(aviso);
    if (!this.estado.activado) {
      r.appendChild(statusCard({ tone: "warn", icon: "🔒", title: "Compartir clips está apagado", text: "Actívalo para poder crear enlaces. Te pediremos la clave del equipo una vez.",
        actions: [{ label: "Activar", kind: "primary", onClick: () => this.activar() }] }));
    } else if (this.estado.nube_conectada === false) {
      r.appendChild(statusCard({ tone: "warn", icon: "📡", title: "No hay conexión con el servicio de enlaces", text: "Revisa que el equipo tenga internet. Tus enlaces seguirán igual cuando vuelva." }));
    }
    const box = document.createElement("div"); box.className = "lk-list"; r.appendChild(box);
    if (!links.length && this.estado.activado) {
      box.appendChild(statusCard({ icon: "🔗", title: "Aún no tienes enlaces", text: "Crea el primero en menos de un minuto.", actions: [{ label: "Crear el primero", kind: "primary", onClick: () => this.asistente() }] }));
    }
    links.forEach((l) => box.appendChild(this._tarjeta(l)));
    r.appendChild(this._ajustes());
  }

  _tarjeta(l) {
    const [txt, tono] = ESTADOS[l.estado] || [l.estado, "off"];
    const vence = l.estado === "activo" ? duracionHumana(l.segundos_restantes) : "—";
    const c = document.createElement("div"); c.className = "lk-card";
    c.innerHTML = `<div class="lk-card-top"><span class="lk-cam">📹 ${esc(this._nombre(l.canal))}</span><span class="lk-badge ${tono}">${esc(txt)}</span></div>
      <div class="lk-grid">
        <div><span class="lk-k">Momento del clip</span><span class="lk-v">${esc(fechaHumana(l.desde))} – ${esc(fechaHumana(l.hasta))}</span></div>
        <div><span class="lk-k">Creado</span><span class="lk-v">${esc(fechaHumana(l.creado))}</span></div>
        <div><span class="lk-k">Vence en</span><span class="lk-v">${esc(vence)}</span></div>
        <div><span class="lk-k">Veces abierto</span><span class="lk-v">${esc(l.aperturas ?? 0)}</span></div>
      </div>
      ${l.estado === "error" ? `<div class="lk-err">${esc(ERRORES[l.codigo_error] || "No se pudo crear este enlace. Crea uno nuevo.")}</div>` : ""}
      <div class="lk-actions"></div>`;
    const a = c.querySelector(".lk-actions");
    if (l.estado === "activo") {
      a.appendChild(button("Extender", () => this.extender(l)));
      a.appendChild(button("Desactivar", () => this.revocar(l), "danger-o"));
    }
    return c;
  }

  async extender(l) {
    const o = document.createElement("div"); o.className = "kvu-overlay";
    o.innerHTML = `<div class="kvu-dialog"><div class="kvu-dialog-title">¿Cuánto tiempo más?</div><div class="kvu-dialog-text">El enlace de ${esc(this._nombre(l.canal))} seguirá funcionando ese tiempo más.</div><div class="lk-ext"></div><div class="kvu-dialog-btns"></div></div>`;
    let val = null;
    const maxSeg = (this.estado?.configuracion?.max_dias || 7) * 86400;
    o.querySelector(".lk-ext").appendChild(durationPicker(DURACIONES, { maxSeg, onPick: (v) => { val = v; ok.disabled = false; } }));
    const cancel = button("Cancelar", () => o.remove()); const ok = button("Extender", async () => {
      o.remove();
      const res = await this.api({ method: "POST", path: "/link/extend", body: { id: l.id, duration: val } });
      this.lista(resultCard({ ok: res.ok, title: res.ok ? "Listo, el enlace dura más" : "No se pudo extender", text: res.ok ? "" : errorHumano(res, ERRORES) }));
    }, "primary"); ok.disabled = true;
    o.querySelector(".kvu-dialog-btns").append(cancel, ok); document.body.appendChild(o);
  }

  async revocar(l) {
    if (!(await confirmar({ title: "¿Desactivar este enlace?", text: `Quien lo tenga dejará de poder ver el clip de ${this._nombre(l.canal)}. Esto no se puede deshacer.`, ok: "Sí, desactivar" }))) return;
    const res = await this.api({ method: "POST", path: "/link/revoke", body: { id: l.id } });
    this.lista(resultCard({ ok: res.ok, title: res.ok ? "Enlace desactivado" : "No se pudo desactivar", text: res.ok ? "Ya nadie puede abrirlo." : errorHumano(res, ERRORES) }));
  }

  async activar() {
    const password = await pedirClave({ title: "Activar Compartir clips" }); if (!password) return;
    const res = await this.api({ method: "POST", path: "/link/enable", body: { password } });
    this.lista(res.ok ? null : resultCard({ ok: false, title: "No se pudo activar", text: errorHumano(res, ERRORES) }));
  }

  // ── Asistente: cámara → momento → tiempo → resultado ──────────
  asistente() {
    this.w = { canal: null, rango: null, dur: "24h", codigo: true };
    this.paso(1);
  }

  paso(n) {
    const r = this.rootEl; const w = this.w; const T = ["Cámara", "Momento", "Tiempo", "Listo"];
    r.innerHTML = this._cabecera("Crear enlace para compartir un clip");
    r.appendChild(progressBar(n, 4, T));
    const body = document.createElement("div"); body.className = "lk-step"; r.appendChild(body);
    const nav = document.createElement("div"); nav.className = "lk-nav"; r.appendChild(nav);
    const atras = (to) => nav.appendChild(button("‹ Atrás", () => (to ? this.paso(to) : this.lista())));
    const sig = (label, fn) => { const b = button(label, fn, "primary"); nav.appendChild(b); return b; };

    if (n === 1) {
      body.innerHTML = `<h3>¿De qué cámara?</h3>`;
      if (!this.cams.length) body.appendChild(statusCard({ icon: "📹", title: "Aún no tienes cámaras", text: "Agrega una cámara para poder compartir sus clips." }));
      else body.appendChild(cameraPicker(this.cams, { selected: w.canal, onPick: (c) => { w.canal = c.channel; next.disabled = false; } }));
      atras(null); const next = sig("Siguiente ›", () => this.paso(2)); next.disabled = w.canal == null;
    } else if (n === 2) {
      body.innerHTML = `<h3>¿Qué momento quieres compartir?</h3>`;
      const mp = momentPicker({ onChange: (rg) => { w.rango = rg; next.disabled = !rg; } });
      body.appendChild(mp.root);
      atras(1); const next = sig("Siguiente ›", () => this.paso(3)); next.disabled = true;
    } else if (n === 3) {
      body.innerHTML = `<h3>¿Cuánto tiempo estará activo el enlace?</h3>`;
      const maxSeg = (this.estado?.configuracion?.max_dias || 7) * 86400;
      body.appendChild(durationPicker(DURACIONES, { value: w.dur, maxSeg, onPick: (v) => (w.dur = v) }));
      const sw = document.createElement("label"); sw.className = "lk-switch";
      sw.innerHTML = `<input type="checkbox" ${w.codigo ? "checked" : ""}><span>Pedir un código para abrirlo</span><small>Más seguro: tendrás que darle el código a quien lo reciba.</small>`;
      sw.querySelector("input").addEventListener("change", (e) => (w.codigo = e.target.checked));
      body.appendChild(sw);
      atras(2); sig("Crear enlace", () => this.crear());
    }
  }

  async crear() {
    const w = this.w, r = this.rootEl;
    r.innerHTML = this._cabecera("Creando tu enlace…"); r.appendChild(progressBar(4, 4, ["", "", "", "Listo"]));
    const prog = document.createElement("div"); prog.className = "lk-load"; prog.textContent = "Preparando el clip. Puede tardar un momento…"; r.appendChild(prog);
    const res = await this.api({ method: "POST", path: "/link/create", body: { channel: w.canal, from_ts: isoLocal(w.rango.from), to_ts: isoLocal(w.rango.to), duration: w.dur, with_code: w.codigo, wait: false } });
    if (!res.ok) return this._final(resultCard({ ok: false, title: "No pudimos crear el enlace", text: errorHumano(res, ERRORES),
      next: [{ label: "Volver a intentar", kind: "primary", onClick: () => this.paso(2) }, { label: "Salir", onClick: () => this.lista() }] }));
    this._esperar(res.data?.enlace?.id, 0);
  }

  async _esperar(id, intentos) {
    if (!this.rootEl) return;
    const res = await this.api({ method: "GET", path: `/link/show?id=${encodeURIComponent(id)}` });
    const l = res.data?.enlace;
    if (res.ok && l && l.estado === "preparando" && intentos < 300) { this._poll = setTimeout(() => this._esperar(id, intentos + 1), 2000); return; }
    if (res.ok && l?.estado === "activo") {
      const url = res.data.url, codigo = res.data.codigo;
      const cont = document.createElement("div");
      cont.appendChild(resultCard({ ok: true, title: "¡Tu enlace está listo!", text: "Cópialo y envíalo. Por seguridad, solo se muestra ahora." }));
      const caja = document.createElement("div"); caja.className = "lk-url";
      caja.innerHTML = `<div class="lk-k">Enlace</div><div class="lk-urlv">${esc(url || "—")}</div>${codigo ? `<div class="lk-k">Código para abrirlo</div><div class="lk-code">${esc(codigo)}</div>` : ""}`;
      cont.appendChild(caja);
      const acc = document.createElement("div"); acc.className = "lk-actions";
      const msg = `${url}${codigo ? `\nCódigo: ${codigo}` : ""}`;
      acc.appendChild(button("Copiar enlace", async (e) => { await navigator.clipboard?.writeText(msg); e.target.textContent = "✓ Copiado"; }, "primary"));
      acc.appendChild(button("Enviar por Telegram", () => window.open(`https://t.me/share/url?url=${encodeURIComponent(url || "")}&text=${encodeURIComponent(codigo ? "Código: " + codigo : "")}`)));
      acc.appendChild(button("Ver mis enlaces", () => this.lista()));
      cont.appendChild(acc);
      return this._final(cont);
    }
    this._final(resultCard({ ok: false, title: "No pudimos crear el enlace", text: ERRORES[l?.codigo_error] || errorHumano(res, ERRORES),
      next: [{ label: "Volver a intentar", kind: "primary", onClick: () => this.paso(2) }, { label: "Ver mis enlaces", onClick: () => this.lista() }] }));
  }

  _final(nodo) { const r = this.rootEl; r.innerHTML = this._cabecera("Compartir clips"); r.appendChild(nodo); }

  // ── Ajustes (plegado): solo lo que una persona entiende ───────
  _ajustes() {
    const cfg = this.estado?.configuracion || {};
    const d = document.createElement("details"); d.className = "lk-adj";
    d.innerHTML = `<summary>Ajustes de enlaces</summary><div class="lk-adj-body">
      <label>Duración máxima de un enlace <select id="lk-dias">${DIAS.map((x) => `<option value="${x}" ${x === Math.min(Number(cfg.max_dias) || 3, 3) ? "selected" : ""}>${x} ${x === 1 ? "día" : "días"}</option>`).join("")}</select></label>
      <label>Tamaño máximo de un clip <select id="lk-mb">${TAMANOS.map((x) => `<option value="${x.v}" ${x.v === cfg.max_mb ? "selected" : ""}>${x.l}</option>`).join("")}</select></label>
      <div class="lk-adj-btns"></div></div>`;
    const b = d.querySelector(".lk-adj-btns");
    b.appendChild(button("Guardar ajustes", async () => {
      const password = await pedirClave({ title: "Guardar ajustes", text: "Escribe la clave del equipo para guardar los cambios." }); if (!password) return;
      const res = await this.api({ method: "POST", path: "/link/config/set", body: { password, max_days: Number(d.querySelector("#lk-dias").value), max_mb: Number(d.querySelector("#lk-mb").value) } });
      this.lista(resultCard({ ok: res.ok, title: res.ok ? "Ajustes guardados" : "No se pudieron guardar", text: res.ok ? "" : errorHumano(res, ERRORES) }));
    }, "primary"));
    if (this.estado?.activado) b.appendChild(button("Apagar Compartir clips", async () => {
      if (!(await confirmar({ title: "¿Apagar Compartir clips?", text: "No se podrán crear enlaces nuevos. Los enlaces que ya existen seguirán funcionando.", ok: "Sí, apagar" }))) return;
      const password = await pedirClave({ title: "Apagar Compartir clips" }); if (!password) return;
      const res = await this.api({ method: "POST", path: "/link/disable", body: { password } });
      this.lista(res.ok ? null : resultCard({ ok: false, title: "No se pudo apagar", text: errorHumano(res, ERRORES) }));
    }, "danger-o"));
    return d;
  }
}
