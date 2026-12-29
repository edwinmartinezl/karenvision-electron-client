// Mis cámaras — pantalla por tareas (sin IP, puertos ni canales a la vista). Mismos endpoints /camera/... del NVR.
import { esc, statusCard, resultCard, button, progressBar, confirmar, formDialog, espera } from "../common/kv-ui.js";

const ERRORES = {
  clave_incorrecta: "El usuario o la contraseña de la cámara no son correctos.",
  ip_inalcanzable: "No encontramos la cámara en esa dirección. Revisa que esté encendida y conectada a la misma red.",
  puerto_cerrado: "La cámara no acepta conexión de video. Revisa que esté encendida y que el video por red esté activado.",
  sin_video: "La cámara respondió, pero no pudimos ver su video. Revisa que la marca sea la correcta.",
  ruta_no_encontrada: "La cámara respondió, pero no pudimos ver su video. Revisa que la marca sea la correcta.",
  marca_no_soportada: "Por ahora solo funcionan cámaras Dahua y Hikvision.",
};
const MARCAS = [{ value: "", label: "No lo sé" }, { value: "dahua", label: "Dahua" }, { value: "hikvision", label: "Hikvision" }];
const IP_OK = /^(\d{1,3}\.){3}\d{1,3}$|^[a-z0-9][a-z0-9.\-]*$/i;

function textoError(res) {
  const d = res?.data || {};
  return ERRORES[d.error || d.code] || d.message || "No se pudo completar. Inténtalo de nuevo.";
}

export class CameraManager {
  constructor(mountEl, api) { this.mountEl = mountEl; this.api = api; this.rootEl = null; this._cameras = []; }

  mount() {
    this.rootEl = document.createElement("div");
    this.rootEl.className = "cm2-root";
    this.mountEl.appendChild(this.rootEl);
    this.lista();
  }
  destroy() { this.rootEl?.remove(); this.rootEl = null; }

  _head(titulo, sub = "") {
    return `<div class="lk-head"><div><div class="lk-title">${esc(titulo)}</div>${sub ? `<div class="lk-sub">${esc(sub)}</div>` : ""}</div><div class="lk-head-btns"></div></div>`;
  }

  // ── Lista ────────────────────────────────────────────────────
  async lista(aviso = null) {
    const r = this.rootEl; r.innerHTML = ""; r.appendChild(espera("Cargando tus cámaras…"));
    let res;
    try { res = await this.api({ method: "GET", path: "/camera/list" }); } catch { res = null; }
    if (!res?.ok) { r.innerHTML = ""; r.appendChild(resultCard({ ok: false, title: "No pudimos ver tus cámaras", text: "Revisa que el equipo esté encendido y conectado.", next: [{ label: "Reintentar", kind: "primary", onClick: () => this.lista() }] })); return; }
    this._cameras = Array.isArray(res.data) ? res.data : [];
    r.innerHTML = this._head("Mis cámaras", "Aquí agregas, nombras y quitas las cámaras del sistema.");
    r.querySelector(".lk-head-btns").appendChild(button("＋ Agregar cámara", () => this.asistente(), "primary"));
    if (aviso) r.appendChild(aviso);
    if (!this._cameras.length) {
      r.appendChild(statusCard({ icon: "📹", title: "Aún no tienes cámaras", text: "Pulsa «Agregar cámara» y la buscamos en tu red por ti." }));
      return;
    }
    const grid = document.createElement("div"); grid.className = "cm2-grid"; r.appendChild(grid);
    this._cameras.forEach((c) => grid.appendChild(this._tarjeta(c)));
  }

  _tarjeta(c) {
    const on = c.enabled !== false, nombre = c.name || `Cámara ${c.channel}`;
    const d = document.createElement("div"); d.className = "lk-card cm2-card";
    d.innerHTML = `<div class="lk-card-top"><span class="lk-cam">📹 <span data-no-i18n>${esc(nombre)}</span></span>
      <span class="lk-badge ${on ? "ok" : "err"}">${on ? "En línea" : "Sin conexión"}</span></div>
      <details class="cm2-tec"><summary>Datos técnicos</summary>
        <div class="lk-grid"><div><span class="lk-k">Dirección</span><span class="lk-v">${esc(c.ip || "—")}</span></div>
        <div><span class="lk-k">Marca</span><span class="lk-v">${esc(c.brand || "—")}</span></div>
        <div><span class="lk-k">Número</span><span class="lk-v">${esc(c.channel ?? "—")}</span></div></div></details>
      <div class="lk-actions"></div>`;
    const a = d.querySelector(".lk-actions");
    a.appendChild(button("Cambiar nombre", () => this.renombrar(c)));
    a.appendChild(button("Cambiar acceso", () => this.cambiarAcceso(c)));
    a.appendChild(button("Quitar", () => this.quitar(c), "danger-o"));
    return d;
  }

  async renombrar(c) {
    const v = await formDialog({ title: "Cambiar nombre", text: "Ponle un nombre que reconozcas, como «Entrada» o «Patio».", fields: [{ key: "name", label: "Nombre", value: c.name || "", placeholder: "Ej: Entrada principal", required: true }], ok: "Guardar" });
    if (!v) return;
    const res = await this.api({ method: "POST", path: "/camera/name", body: { channel: c.channel, name: v.name } });
    this.lista(resultCard({ ok: res.ok, title: res.ok ? "Nombre guardado" : "No se pudo cambiar el nombre", text: res.ok ? "" : textoError(res) }));
  }

  async cambiarAcceso(c) {
    const v = await formDialog({
      title: "Cambiar acceso de la cámara", text: "Úsalo si cambiaste el usuario o la contraseña en la cámara. Déjalo en blanco lo que no cambie.",
      fields: [{ key: "user", label: "Usuario de la cámara", value: c.user || "admin" }, { key: "password", label: "Nueva contraseña", type: "password", hint: "Déjala vacía para no cambiarla." }],
      avanzado: [{ key: "ip", label: "Dirección de la cámara", value: c.ip || "", hint: "Cámbiala solo si la cámara tiene otra dirección ahora." },
        { key: "rtsp_port", label: "Puerto de video", type: "number", value: c.rtsp_port || 554 },
        { key: "brand", label: "Marca", type: "select", value: (c.brand || "dahua").toLowerCase(), options: MARCAS.slice(1) }],
      ok: "Guardar y probar" });
    if (!v) return;
    const body = { channel: c.channel };
    if (v.user && v.user !== (c.user || "admin")) body.user = v.user;
    if (v.password) body.password = v.password;
    if (v.ip && v.ip !== c.ip) body.ip = v.ip;
    if (v.rtsp_port && Number(v.rtsp_port) !== Number(c.rtsp_port || 554)) body.rtsp_port = Number(v.rtsp_port);
    if (v.brand && v.brand !== (c.brand || "").toLowerCase()) body.brand = v.brand;
    if (Object.keys(body).length === 1) { this.lista(statusCard({ title: "No hay cambios que guardar" })); return; }
    this.rootEl.innerHTML = ""; this.rootEl.appendChild(espera("Probando la conexión con la cámara…"));
    const res = await this.api({ method: "POST", path: "/camera/update", body });
    this.lista(resultCard({ ok: res.ok, title: res.ok ? "Acceso actualizado" : "No pudimos cambiar el acceso", text: res.ok ? "La cámara responde con los datos nuevos." : textoError(res) }));
  }

  async quitar(c) {
    const n = c.name || `Cámara ${c.channel}`;
    if (!(await confirmar({ title: `¿Quitar «${n}»?`, text: "Dejará de grabar y se borrará su configuración. Esto no se puede deshacer.", ok: "Sí, quitar" }))) return;
    this.rootEl.innerHTML = ""; this.rootEl.appendChild(espera("Quitando la cámara…"));
    const res = await this.api({ method: "POST", path: "/camera/remove", body: { channel: c.channel } });
    this.lista(resultCard({ ok: res.ok, title: res.ok ? "Cámara quitada" : "No se pudo quitar", text: res.ok ? "" : textoError(res) }));
  }

  // ── Asistente: buscar → acceso → resultado ───────────────────
  asistente() { this.w = { sel: new Map(), manual: null, user: "admin", password: "", name: "" }; this.paso1(); }

  _shell(n, titulo) {
    const r = this.rootEl; r.innerHTML = this._head("Agregar cámara");
    r.appendChild(progressBar(n, 3, ["Buscar", "Acceso", "Listo"]));
    const body = document.createElement("div"); body.className = "lk-step"; r.appendChild(body);
    const nav = document.createElement("div"); nav.className = "lk-nav"; r.appendChild(nav);
    body.innerHTML = `<h3>${esc(titulo)}</h3>`;
    return { body, nav };
  }

  async paso1() {
    const { body, nav } = this._shell(1, "Busquemos tus cámaras");
    const cont = document.createElement("div"); body.appendChild(cont); cont.appendChild(espera("Buscando cámaras en tu red… (unos segundos)"));
    nav.appendChild(button("‹ Cancelar", () => this.lista()));
    const next = button("Siguiente ›", () => this.paso2(), "primary"); next.disabled = true; nav.appendChild(next);
    const manualBtn = () => button("Agregar escribiendo su dirección", () => this.manual(), "");
    let res; try { res = await this.api({ method: "GET", path: "/camera/discover?timeout=3" }); } catch { res = null; }
    if (!this.rootEl) return;
    cont.innerHTML = "";
    const devs = res?.ok && Array.isArray(res.data?.devices) ? res.data.devices : [];
    if (!devs.length) {
      cont.appendChild(statusCard({ icon: "🔎", title: "No encontramos cámaras automáticamente", text: "Puede que estén apagadas o en otra red. Puedes agregarla escribiendo su dirección.", actions: [] }));
      const b = manualBtn(); b.classList.add("primary"); cont.appendChild(b); return;
    }
    const grid = document.createElement("div"); grid.className = "kvu-cams";
    devs.forEach((d) => {
      const ya = d.status === "ya_agregada";
      const b = document.createElement("button"); b.type = "button"; b.className = "kvu-cam" + (ya ? " off" : ""); b.disabled = ya;
      b.innerHTML = `<span class="kvu-cam-ic">📹</span><span class="kvu-cam-name">${esc(d.model || d.name || "Cámara")}</span><small>${ya ? "Ya agregada" : esc(d.brand ? d.brand[0].toUpperCase() + d.brand.slice(1) : "Cámara encontrada")}</small>`;
      b.addEventListener("click", () => {
        const k = d.ip; if (this.w.sel.has(k)) { this.w.sel.delete(k); b.classList.remove("sel"); } else { this.w.sel.set(k, d); b.classList.add("sel"); }
        next.disabled = this.w.sel.size === 0;
      });
      grid.appendChild(b);
    });
    cont.appendChild(grid);
    const nota = document.createElement("div"); nota.className = "lk-sub"; nota.style.marginTop = "12px"; nota.textContent = "Puedes elegir varias a la vez."; cont.appendChild(nota);
    const mb = manualBtn(); mb.style.marginTop = "14px"; cont.appendChild(mb);
  }

  async manual() {
    const v = await formDialog({ title: "Agregar escribiendo su dirección", text: "La dirección suele venir en la caja, en la etiqueta o en la aplicación de la cámara. Es un número como 192.168.1.50.",
      fields: [{ key: "ip", label: "Dirección de la cámara", placeholder: "192.168.1.50", required: true }, { key: "brand", label: "Marca", type: "select", value: "", options: MARCAS }], ok: "Siguiente" });
    if (!v) return;
    if (!IP_OK.test(v.ip)) { this.paso1(); this.rootEl.insertBefore(statusCard({ tone: "warn", icon: "⚠️", title: "La dirección no parece válida", text: "Revisa que solo tenga números y puntos, por ejemplo 192.168.1.50." }), this.rootEl.children[2]); return; }
    this.w.sel = new Map([[v.ip, { ip: v.ip, manual: true, brand: v.brand }]]);
    this.paso2();
  }

  paso2() {
    const w = this.w, { body, nav } = this._shell(2, "¿Con qué usuario y contraseña entra a la cámara?");
    const uno = w.sel.size === 1;
    body.insertAdjacentHTML("beforeend", `<p class="lk-sub">Son los datos que la cámara trae de fábrica o que tú le pusiste. ${uno ? "" : "Se usarán los mismos para todas las que elegiste."}</p>
      <div class="kvu-form" style="max-width:380px;margin-top:14px">
      <label class="kvu-field"><span class="kvu-field-l">Usuario de la cámara</span><input class="kvu-input" id="w-user" value="${esc(w.user)}"></label>
      <label class="kvu-field"><span class="kvu-field-l">Contraseña de la cámara *</span><input class="kvu-input" id="w-pass" type="password" value="${esc(w.password)}"></label>
      ${uno ? `<label class="kvu-field"><span class="kvu-field-l">Nombre (opcional)</span><input class="kvu-input" id="w-name" placeholder="Ej: Entrada principal" value="${esc(w.name)}"><small class="kvu-field-h">Así la verás en las listas.</small></label>` : ""}</div>
      <div class="kvu-err-line" id="w-err"></div>`);
    nav.appendChild(button("‹ Atrás", () => this.paso1()));
    nav.appendChild(button("Agregar", () => {
      w.user = body.querySelector("#w-user").value.trim() || "admin"; w.password = body.querySelector("#w-pass").value; w.name = body.querySelector("#w-name")?.value.trim() || "";
      if (!w.password) { body.querySelector("#w-err").textContent = "Escribe la contraseña de la cámara."; return; }
      this.paso3();
    }, "primary"));
    setTimeout(() => body.querySelector("#w-pass")?.focus(), 50);
  }

  async _agregarUna(d) {
    const w = this.w, name = this.w.sel.size === 1 && w.name ? w.name : undefined;
    if (!d.manual) return this.api({ method: "POST", path: "/camera/discover/add", body: { ip: d.ip, onvif_port: d.onvif_port || 80, user: w.user, password: w.password, ...(name ? { name } : {}) } });
    const marcas = d.brand ? [d.brand] : ["dahua", "hikvision"]; let res;
    for (const brand of marcas) {
      res = await this.api({ method: "POST", path: "/camera/add", body: { brand, ip: d.ip, user: w.user, password: w.password, rtsp_port: 554, ...(name ? { name } : {}) } });
      const code = res.data?.error || res.data?.code;
      if (res.ok || ["clave_incorrecta", "ip_inalcanzable", "puerto_cerrado"].includes(code)) break;
    }
    return res;
  }

  async paso3() {
    const { body } = this._shell(3, "Agregando…");
    const lista = [...this.w.sel.values()], salida = [];
    const info = document.createElement("div"); body.appendChild(info);
    for (let i = 0; i < lista.length; i++) {
      info.innerHTML = ""; info.appendChild(espera(lista.length > 1 ? `Agregando la cámara ${i + 1} de ${lista.length}…` : "Agregando la cámara y probando su video… puede tardar un momento"));
      let res; try { res = await this._agregarUna(lista[i]); } catch { res = { ok: false, data: {} }; }
      if (!this.rootEl) return;
      salida.push({ d: lista[i], res });
    }
    const buenas = salida.filter((s) => s.res.ok).length;
    const r = this.rootEl; r.innerHTML = this._head("Agregar cámara");
    r.appendChild(resultCard({ ok: buenas === salida.length, title: buenas === salida.length ? (buenas > 1 ? `¡Listo! Agregamos ${buenas} cámaras` : "¡Listo! La cámara ya está agregada") : (buenas ? `Agregamos ${buenas} de ${salida.length}` : "No pudimos agregar la cámara"),
      text: buenas ? "Ya está grabando." : "" }));
    salida.filter((s) => !s.res.ok).forEach((s) => r.appendChild(statusCard({ tone: "err", icon: "⚠️", title: s.d.model || s.d.ip, text: textoError(s.res) })));
    const a = document.createElement("div"); a.className = "lk-actions";
    if (buenas < salida.length) a.appendChild(button("Corregir los datos", () => this.paso2(), "primary"));
    a.appendChild(button("Agregar otra", () => this.asistente(), buenas === salida.length ? "primary" : ""));
    a.appendChild(button("Ver mis cámaras", () => this.lista()));
    r.appendChild(a);
  }
}
