// Componentes reutilizables para personas no técnicas: selector de cámara, de momento (calendario/hora),
// de duración, tarjetas de estado y de resultado, diálogos de confirmación y de autorización.
// Nada aquí pide números, rutas ni identificadores: todo se elige de listas o botones.

export function esc(v) {
  return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function el(html) {
  const d = document.createElement("div");
  d.innerHTML = html.trim();
  return d.firstElementChild;
}

const pad = (n) => String(n).padStart(2, "0");
export const idioma = () => (document.documentElement.lang || "es").slice(0, 2);

// Fecha ISO con la zona horaria del equipo (lo que espera el NVR).
export function isoLocal(d) {
  const off = -d.getTimezoneOffset(), s = off >= 0 ? "+" : "-", a = Math.abs(off);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${s}${pad(Math.floor(a / 60))}:${pad(a % 60)}`;
}

export function fechaHumana(valor) {
  const d = valor instanceof Date ? valor : new Date(valor);
  if (isNaN(d)) return "—";
  return d.toLocaleString(idioma() === "en" ? "en" : "es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

// «6 h 20 min» a partir de segundos (partes sueltas para poder traducirlas).
export function duracionHumana(seg) {
  seg = Math.max(0, Math.round(seg));
  const d = Math.floor(seg / 86400), h = Math.floor((seg % 86400) / 3600), m = Math.floor((seg % 3600) / 60);
  const p = [];
  if (d) p.push(`${d} ${d === 1 ? "día" : "días"}`);
  if (h) p.push(`${h} h`);
  if (m && !d) p.push(`${m} min`);
  return p.join(" ") || "menos de 1 min";
}

// ─── Selector de cámara (cuadrícula, un clic) ───────────────────
// cams: respuesta de /camera/list. onPick(cam). Devuelve el elemento.
export function cameraPicker(cams, { selected = null, onPick } = {}) {
  const wrap = el(`<div class="kvu-cams"></div>`);
  const lista = (cams || []).filter((c) => c.enabled !== false);
  lista.forEach((c) => {
    const nombre = c.name || `Cámara ${c.channel}`;
    const b = el(`<button type="button" class="kvu-cam ${selected === c.channel ? "sel" : ""}">
      <span class="kvu-cam-ic">📹</span><span class="kvu-cam-name">${esc(nombre)}</span></button>`);
    b.addEventListener("click", () => {
      wrap.querySelectorAll(".kvu-cam").forEach((x) => x.classList.remove("sel"));
      b.classList.add("sel");
      onPick?.(c);
    });
    wrap.appendChild(b);
  });
  return wrap;
}

// ─── Selector de momento: botones rápidos + calendario + hora ───
// Devuelve {root, get()} con get() → {from: Date, to: Date} | null
export function momentPicker({ onChange } = {}) {
  const hoy = new Date();
  const dia = `${hoy.getFullYear()}-${pad(hoy.getMonth() + 1)}-${pad(hoy.getDate())}`;
  const root = el(`<div class="kvu-moment">
    <div class="kvu-label">Elige uno rápido</div>
    <div class="kvu-quick">
      <button type="button" data-min="5">Últimos 5 minutos</button>
      <button type="button" data-min="15">Últimos 15 minutos</button>
      <button type="button" data-min="60">Última hora</button>
    </div>
    <div class="kvu-label">O elige el día y la hora</div>
    <div class="kvu-when">
      <label>Día <input type="date" class="kvu-date" value="${dia}" max="${dia}"></label>
      <button type="button" class="kvu-chip" data-day="0">Hoy</button>
      <button type="button" class="kvu-chip" data-day="1">Ayer</button>
      <label>Desde <input type="time" class="kvu-from"></label>
      <label>Hasta <input type="time" class="kvu-to"></label>
    </div>
    <div class="kvu-sum"></div></div>`);
  const q = (s) => root.querySelector(s);
  let rango = null;
  const resumen = () => {
    q(".kvu-sum").textContent = "";
    if (rango) {
      const mins = Math.round((rango.to - rango.from) / 60000);
      q(".kvu-sum").innerHTML = `<span>Momento elegido:</span> <b>${esc(fechaHumana(rango.from))}</b> <span>a</span> <b>${esc(fechaHumana(rango.to))}</b> · ${esc(duracionHumana(mins * 60))}`;
    }
    onChange?.(rango);
  };
  const desdeCampos = () => {
    root.querySelectorAll(".kvu-quick button").forEach((x) => x.classList.remove("sel"));
    const d = q(".kvu-date").value, f = q(".kvu-from").value, t = q(".kvu-to").value;
    if (!d || !f || !t) { rango = null; return resumen(); }
    const a = new Date(`${d}T${f}:00`), b = new Date(`${d}T${t}:00`);
    rango = b > a && b <= new Date() ? { from: a, to: b } : null;
    if (!rango) q(".kvu-sum").innerHTML = `<span class="kvu-warn">La hora de fin debe ser después del inicio y no puede ser futura.</span>`;
    else resumen();
  };
  root.querySelectorAll(".kvu-quick button").forEach((b) => b.addEventListener("click", () => {
    const fin = new Date(), ini = new Date(fin.getTime() - Number(b.dataset.min) * 60000);
    root.querySelectorAll(".kvu-quick button").forEach((x) => x.classList.toggle("sel", x === b));
    rango = { from: ini, to: fin };
    q(".kvu-date").value = `${ini.getFullYear()}-${pad(ini.getMonth() + 1)}-${pad(ini.getDate())}`;
    q(".kvu-from").value = `${pad(ini.getHours())}:${pad(ini.getMinutes())}`;
    q(".kvu-to").value = `${pad(fin.getHours())}:${pad(fin.getMinutes())}`;
    resumen();
  }));
  root.querySelectorAll(".kvu-chip").forEach((b) => b.addEventListener("click", () => {
    const d = new Date(); d.setDate(d.getDate() - Number(b.dataset.day));
    q(".kvu-date").value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    desdeCampos();
  }));
  ["input", "change"].forEach((ev) => root.querySelectorAll("input").forEach((i) => i.addEventListener(ev, desdeCampos)));
  return { root, get: () => rango };
}

// ─── Selector de duración (botones) ─────────────────────────────
// opciones: [{value, label, seg}]; maxSeg deshabilita las que pasan del máximo permitido.
export function durationPicker(opciones, { value = null, maxSeg = Infinity, onPick } = {}) {
  const wrap = el(`<div class="kvu-dur"></div>`);
  opciones.forEach((o) => {
    const off = o.seg > maxSeg;
    const b = el(`<button type="button" class="kvu-dur-b ${value === o.value ? "sel" : ""}" ${off ? "disabled" : ""}>${esc(o.label)}</button>`);
    b.addEventListener("click", () => {
      wrap.querySelectorAll(".kvu-dur-b").forEach((x) => x.classList.remove("sel"));
      b.classList.add("sel");
      onPick?.(o.value);
    });
    wrap.appendChild(b);
  });
  return wrap;
}

// ─── Tarjetas ───────────────────────────────────────────────────
export function statusCard({ tone = "info", icon = "ℹ️", title, text = "", actions = [] }) {
  const c = el(`<div class="kvu-card kvu-t-${esc(tone)}"><span class="kvu-card-ic">${icon}</span>
    <div class="kvu-card-main"><div class="kvu-card-title">${esc(title)}</div>${text ? `<div class="kvu-card-text">${esc(text)}</div>` : ""}</div>
    <div class="kvu-card-actions"></div></div>`);
  actions.forEach((a) => c.querySelector(".kvu-card-actions").appendChild(button(a.label, a.onClick, a.kind)));
  return c;
}

// Resultado en lenguaje humano: qué pasó, qué hacer ahora y el siguiente paso.
export function resultCard({ ok, title, text = "", next = [] }) {
  return statusCard({ tone: ok ? "ok" : "err", icon: ok ? "✅" : "⚠️", title, text, actions: next });
}

export function button(label, onClick, kind = "") {
  const b = el(`<button type="button" class="kvu-btn ${esc(kind)}">${esc(label)}</button>`);
  b.addEventListener("click", onClick);
  return b;
}

// Barra de progreso de un asistente: «Paso 2 de 4».
export function progressBar(paso, total, titulos = []) {
  return el(`<div class="kvu-progress"><div class="kvu-progress-bar"><i style="width:${Math.round((paso / total) * 100)}%"></i></div>
    <div class="kvu-progress-txt"><span>Paso</span> ${paso} <span>de</span> ${total}${titulos[paso - 1] ? ` · <b>${esc(titulos[paso - 1])}</b>` : ""}</div></div>`);
}

// ─── Diálogos ───────────────────────────────────────────────────
function modal(html) {
  const o = el(`<div class="kvu-overlay"><div class="kvu-dialog" role="dialog">${html}</div></div>`);
  document.body.appendChild(o);
  return o;
}

// Confirmación solo para lo destructivo: dice qué se perderá.
export function confirmar({ title, text, ok = "Sí, continuar", cancel = "Cancelar", danger = true }) {
  return new Promise((res) => {
    const o = modal(`<div class="kvu-dialog-title">${esc(title)}</div><div class="kvu-dialog-text">${esc(text)}</div>
      <div class="kvu-dialog-btns"><button class="kvu-btn" data-r="0">${esc(cancel)}</button>
      <button class="kvu-btn ${danger ? "danger" : "primary"}" data-r="1">${esc(ok)}</button></div>`);
    o.addEventListener("click", (e) => {
      const r = e.target?.dataset?.r; if (r === undefined && e.target !== o) return;
      o.remove(); res(r === "1");
    });
  });
}

// Pide la clave del equipo solo cuando una acción de seguridad la exige.
export function pedirClave({ title = "Confirma que eres tú", text = "Escribe la clave del equipo para continuar.", ok = "Continuar" } = {}) {
  return new Promise((res) => {
    const o = modal(`<div class="kvu-dialog-title">${esc(title)}</div><div class="kvu-dialog-text">${esc(text)}</div>
      <input type="password" class="kvu-input" autocomplete="off">
      <div class="kvu-dialog-btns"><button class="kvu-btn" data-r="0">Cancelar</button><button class="kvu-btn primary" data-r="1">${esc(ok)}</button></div>`);
    const inp = o.querySelector("input"); inp.focus();
    const fin = (v) => { o.remove(); res(v); };
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") fin(inp.value || null); });
    o.addEventListener("click", (e) => { const r = e.target?.dataset?.r; if (r === "1") fin(inp.value || null); else if (r === "0" || e.target === o) fin(null); });
  });
}

// Mensaje de error de la API → frase simple (sin códigos).
export function errorHumano(res, tabla = {}) {
  const code = res?.data?.error || res?.data?.code || "";
  if (tabla[code]) return tabla[code];
  if (res?.status === 401 || res?.status === 403) return "No tienes permiso para hacer esto o la clave no es correcta.";
  if (res?.status === 0 || res?.status >= 500) return "No se pudo completar. Inténtalo de nuevo en un momento.";
  return res?.data?.message || "No se pudo completar.";
}

// ─── Formulario en diálogo ──────────────────────────────────────
// fields/avanzado: [{key,label,type:"text|password|select|number",value,placeholder,hint,options:[{value,label}],required}]
// Devuelve {clave: valor} o null si cancela. Los campos de «avanzado» van plegados.
export function formDialog({ title, text = "", fields = [], avanzado = [], ok = "Guardar", cancel = "Cancelar" }) {
  return new Promise((res) => {
    const campo = (f) => {
      const id = `kvf-${f.key}`;
      const ctl = f.type === "select"
        ? `<select id="${id}" data-k="${esc(f.key)}" class="kvu-input">${(f.options || []).map((o) => `<option value="${esc(o.value)}" ${String(o.value) === String(f.value ?? "") ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select>`
        : `<input id="${id}" data-k="${esc(f.key)}" class="kvu-input" type="${f.type === "password" ? "password" : f.type === "number" ? "number" : "text"}" value="${esc(f.value ?? "")}" placeholder="${esc(f.placeholder || "")}" autocomplete="off">`;
      return `<label class="kvu-field"><span class="kvu-field-l">${esc(f.label)}${f.required ? " *" : ""}</span>${ctl}${f.hint ? `<small class="kvu-field-h">${esc(f.hint)}</small>` : ""}</label>`;
    };
    const o = modal(`<div class="kvu-dialog-title">${esc(title)}</div>${text ? `<div class="kvu-dialog-text">${esc(text)}</div>` : ""}
      <div class="kvu-form">${fields.map(campo).join("")}</div>
      ${avanzado.length ? `<details class="kvu-adv"><summary>Ajustes avanzados</summary><div class="kvu-form">${avanzado.map(campo).join("")}</div></details>` : ""}
      <div class="kvu-err-line"></div>
      <div class="kvu-dialog-btns"><button class="kvu-btn" data-r="0">${esc(cancel)}</button><button class="kvu-btn primary" data-r="1">${esc(ok)}</button></div>`);
    o.querySelector("input,select")?.focus();
    const todos = [...fields, ...avanzado];
    const fin = (v) => { o.remove(); res(v); };
    const aceptar = () => {
      const v = {};
      todos.forEach((f) => { v[f.key] = o.querySelector(`[data-k="${f.key}"]`).value.trim(); });
      const falta = todos.find((f) => f.required && !v[f.key]);
      if (falta) { o.querySelector(".kvu-err-line").textContent = `Falta: ${falta.label}`; return; }
      fin(v);
    };
    o.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName === "INPUT") aceptar(); });
    o.addEventListener("click", (e) => { const r = e.target?.dataset?.r; if (r === "1") aceptar(); else if (r === "0" || e.target === o) fin(null); });
  });
}

// Pequeño indicador de espera con texto.
export function espera(texto) {
  return el(`<div class="kvu-wait"><span class="kvu-spin"></span><span>${esc(texto)}</span></div>`);
}
