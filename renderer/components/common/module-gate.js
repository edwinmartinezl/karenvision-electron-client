// Módulos apagados: al abrir un módulo que el equipo tiene apagado, se muestra por sí mismo que está apagado y,
// si se puede, se enciende desde aquí con la clave del equipo. El estado real sale de «/skill/modules» del equipo.
import { statusCard, button, pedirClave, espera } from "./kv-ui.js";
import { getLocale } from "../../core/i18n.js";

const L = (es, en) => (getLocale() === "en" ? en : es);

// Cómo se enciende cada módulo desde la aplicación (ruta del equipo y campo de la clave). «enable: null» = no se enciende desde aquí.
// «why» es la razón en lenguaje sencillo cuando no se puede encender desde la aplicación.
const CLAVE_EN_CUERPO = (password) => ({ password });
export const MODULOS = {
  labs: { server: "kv_network_labs", icon: "🧪", es: "Laboratorios de red", en: "Network labs",
    d: ["Crea cámaras de prueba y simula cortes de red para comprobar que el equipo graba y se recupera. Solo funciona en un equipo marcado como laboratorio.", "Creates test cameras and simulates network outages to check that the system records and recovers. It only works on a system marked as a lab."],
    enable: { path: "/cmd/labs/enable", body: CLAVE_EN_CUERPO } },
  geo: { server: "geo", icon: "🗺️", es: "Mapa y sitios", en: "Map and sites",
    d: ["Ubica sus cámaras y sus sitios en un mapa.", "Places your cameras and sites on a map."],
    enable: { path: "/cmd/geo/enable", body: CLAVE_EN_CUERPO } },
  tracking: { server: "tracking", icon: "🎯", es: "Seguimiento", en: "Tracking",
    d: ["Sigue a una persona o un objeto entre cámaras sobre el video ya grabado.", "Follows a person or object across cameras on recorded video."],
    enable: { path: "/cmd/tracking/enable", body: CLAVE_EN_CUERPO } },
  link: { server: "link", icon: "🔗", es: "Compartir clips", en: "Share clips",
    d: ["Crea un enlace para que otra persona vea un momento de una cámara, por un tiempo limitado.", "Creates a link so another person can watch a moment from a camera for a limited time."],
    enable: { path: "/link/enable", body: CLAVE_EN_CUERPO } },
  nvr: { server: "nvr_conector", icon: "📼", es: "Grabadores de otras marcas", en: "Other-brand recorders",
    d: ["Conecta un grabador que ya tenga y use sus cámaras aquí.", "Connects a recorder you already have and uses its cameras here."],
    enable: null,
    why: ["Este módulo se enciende desde el propio equipo, con la clave del equipo. La aplicación todavía no puede encenderlo.", "This module is turned on from the system itself, with the system password. The app cannot turn it on yet."] },
  telegram: { server: "telegram", icon: "✈️", es: "Telegram", en: "Telegram",
    d: ["Reciba avisos y consulte sus cámaras desde el celular.", "Receive alerts and check your cameras from your phone."],
    enable: { path: "/cmd/telegram/bot/enable", body: CLAVE_EN_CUERPO } },
  agentes: { server: "agentes", icon: "🤖", es: "Agentes", en: "Agents",
    d: ["Da acceso temporal a asistentes de inteligencia artificial.", "Gives temporary access to AI assistants."],
    enable: null,
    why: ["Este módulo se enciende desde el propio equipo, con la clave del equipo.", "This module is turned on from the system itself, with the system password."] },
  deteccion: { server: "deteccion", icon: "👁️", es: "Detección", en: "Detection",
    d: ["Reconoce personas y objetos en el video y avisa de lo importante.", "Recognizes people and objects in the video and alerts you to what matters."],
    enable: null,
    why: ["Este módulo se prepara desde el propio equipo, porque necesita elegir cámaras y zonas antes de empezar.", "This module is set up from the system itself, because it needs cameras and zones to be chosen first."] },
  encryption: { server: "encryption", icon: "🔒", es: "Privacidad de grabaciones", en: "Recording privacy",
    d: ["Protege las grabaciones para que solo usted pueda verlas.", "Protects the recordings so only you can watch them."],
    enable: null,
    why: ["Antes de encenderlo hay que completar unos pasos previos, y eso se hace en el propio equipo, uno por uno.", "Before turning it on, a few previous steps must be completed. That is done on the system itself, one by one."] },
  integrity: { server: "integrity", icon: "🧾", es: "Integridad de evidencia", en: "Evidence integrity" },
  clip: { server: "clip", icon: "🎞️", es: "Clips", en: "Clips" },
  events: { server: "events", icon: "🔔", es: "Eventos", en: "Events" },
  health: { server: "health", icon: "🩺", es: "Salud", en: "Health" },
  mcp: { server: "mcp", icon: "🧩", es: "Servidor MCP", en: "MCP server" },
  recording: { server: "recording_pause", icon: "⏸️", es: "Pausas de grabación", en: "Recording pauses" },
  timezone: { server: "timezone", icon: "🕒", es: "Zona horaria", en: "Time zone" },
  live: { server: "live_agentes", icon: "📡", es: "Vista en vivo", en: "Live view" },
};

// Nombres con los que la aplicación abre un módulo (rejilla principal y grupos de Comandos) → clave de MODULOS.
const ALIAS = { enlaces: "link", agents: "agentes" };
export function claveDeModulo(id) {
  const k = String(id || "").trim().toLowerCase();
  const key = ALIAS[k] || k;
  return MODULOS[key] ? key : null;
}

// ─── Estado real del equipo ────────────────────────────────────
let _cache = { t: 0, mapa: null };
export function invalidarEstados() { _cache = { t: 0, mapa: null }; }

// Mapa «id del equipo» → { encendido, puedeApagarse, tipo }. Devuelve null si el equipo no contesta (entonces no se bloquea nada).
export async function cargarEstados(api, { force = false } = {}) {
  if (!api) return null;
  if (!force && _cache.mapa && Date.now() - _cache.t < 8000) return _cache.mapa;
  try {
    const res = await api({ method: "GET", path: "/skill/modules" });
    const lista = res?.ok && Array.isArray(res.data?.modulos) ? res.data.modulos : null;
    if (!lista) return null;
    const mapa = new Map(lista.map((m) => [String(m.id), { encendido: m.encendido !== false, puedeApagarse: m.puede_apagarse === true, tipo: m.tipo }]));
    _cache = { t: Date.now(), mapa };
    return mapa;
  } catch (_err) {
    return null;
  }
}

// ¿Está apagado este módulo? true / false / null (no se sabe o no es un módulo que se pueda apagar).
export function estaApagado(id, mapa) {
  const key = claveDeModulo(id);
  if (!key || !mapa) return null;
  const st = mapa.get(MODULOS[key].server);
  if (!st) return null;
  return st.encendido === false && st.puedeApagarse === true;
}

// ─── Mensajes en lenguaje sencillo ─────────────────────────────
const CLAVE_MALA = new Set(["wrong_password", "clave_incorrecta", "master_key_wrong", "password_incorrecta", "invalid_password", "bad_password"]);
export function claveIncorrecta(res) {
  const code = String(res?.data?.error || "");
  return CLAVE_MALA.has(code) || (res?.status === 401 && code !== "invalid_session");
}

function motivoDeError(res) {
  const code = String(res?.data?.error || "");
  if (code === "master_key_locked" || code === "access_locked") return L("Hubo demasiados intentos con la clave. Espere un momento e inténtelo de nuevo.", "There were too many attempts with the password. Wait a moment and try again.");
  if (code === "not_a_lab" || code === "bad_lab_marker") return L("Este equipo no está marcado como laboratorio, así que este módulo no se puede encender aquí.", "This system is not marked as a lab, so this module cannot be turned on here.");
  if (/licen|subscri|entitle|plan/i.test(code)) return L("Su licencia o suscripción actual no incluye este módulo. Revise la sección Licencia.", "Your current license or subscription does not include this module. Check the License section.");
  if (/notice|seed|setup|required|prerequisite|first/i.test(code) && code !== "password_required") return L("Antes de encenderlo hace falta completar un paso previo en el equipo.", "A previous step has to be completed on the system before turning it on.");
  if (/policy|denied|forbidden|owner/i.test(code) || res?.status === 403) return L("La política del equipo no permite encenderlo desde la aplicación.", "The system policy does not allow turning it on from the app.");
  if (res?.status === 0 || res?.status >= 500) return L("No se pudo encender. Inténtelo de nuevo en un momento.", "It could not be turned on. Please try again in a moment.");
  return L("No se pudo encender. Inténtelo de nuevo.", "It could not be turned on. Please try again.");
}

// Pide la clave del equipo (ventana ya existente) y enciende. Devuelve { ok, cancelado, texto }.
export async function encender(key, api) {
  const info = MODULOS[key];
  if (!info?.enable || !api) return { ok: false, texto: L("No se puede encender desde la aplicación.", "It cannot be turned on from the app.") };
  const nombre = L(info.es, info.en);
  let errada = false;
  for (let intento = 0; intento < 3; intento++) {
    const password = await pedirClave({
      title: L(`Encender «${nombre}»`, `Turn on “${nombre}”`),
      text: errada ? L("La clave no es correcta. Inténtelo de nuevo.", "The password is not correct. Please try again.") : L("Escriba la clave del equipo para encender este módulo.", "Enter the system password to turn this module on."),
      ok: L("Encender", "Turn on"),
    });
    if (!password) return { ok: false, cancelado: true };
    const res = await api({ method: "POST", path: info.enable.path, body: info.enable.body(password), masterKey: password });
    if (res?.ok && res?.data?.ok !== false) { invalidarEstados(); return { ok: true }; }
    if (claveIncorrecta(res)) { errada = true; continue; }
    return { ok: false, texto: motivoDeError(res) };
  }
  return { ok: false, texto: L("La clave no es correcta.", "The password is not correct.") };
}

// ─── Tarjeta «Este módulo está apagado» ────────────────────────
export function tarjetaApagado(key, { api, onEnabled, onRecheck } = {}) {
  const info = MODULOS[key];
  const nombre = L(info.es, info.en);
  const puede = Boolean(info.enable);
  const desc = info.d ? L(info.d[0], info.d[1]) : "";
  const queHacer = puede
    ? L("Para usarlo, enciéndalo con la clave del equipo.", "To use it, turn it on with the system password.")
    : (info.why ? L(info.why[0], info.why[1]) : L("Se enciende desde el propio equipo, con la clave del equipo.", "It is turned on from the system itself, with the system password."));
  const wrap = document.createElement("div");
  wrap.className = "kvu-gate";
  wrap.dataset.moduleGate = key;
  const card = statusCard({
    tone: "warn", icon: "⏸️",
    title: L(`Este módulo está apagado · ${nombre}`, `This module is turned off · ${nombre}`),
    text: [desc, queHacer].filter(Boolean).join(" "),
  });
  const acciones = card.querySelector(".kvu-card-actions");
  const msg = document.createElement("div");
  msg.className = "kvu-gate-msg"; msg.setAttribute("role", "status");
  if (puede) {
    const btn = button(L("Encender", "Turn on"), async () => {
      btn.disabled = true; msg.textContent = "";
      const r = await encender(key, api);
      if (r.ok) { wrap.innerHTML = ""; wrap.appendChild(espera(L("Encendiendo…", "Turning on…"))); onEnabled?.(); return; }
      btn.disabled = false;
      if (r.texto) { msg.textContent = r.texto; msg.classList.add("is-err"); }
    }, "primary");
    btn.dataset.act = "enable";
    acciones.appendChild(btn);
  } else {
    const re = button(L("Ya lo encendí, comprobar", "I turned it on, check again"), () => onRecheck?.());
    re.dataset.act = "recheck";
    acciones.appendChild(re);
  }
  wrap.appendChild(card);
  wrap.appendChild(msg);
  return wrap;
}

// Antes de abrir un módulo: si está apagado, pinta la tarjeta en «host» y devuelve false; si no, devuelve true y el módulo se abre.
// «vigente()» dice si la persona sigue en esa pantalla (por si cambió de módulo mientras se consultaba).
export async function protegerModulo({ id, api, host, vigente = () => true, abrir }) {
  const key = claveDeModulo(id);
  if (!key) return true;
  const mapa = await cargarEstados(api, { force: true });
  if (!vigente()) return false;
  if (estaApagado(key, mapa) !== true) return true;
  const pintar = () => {
    host.innerHTML = "";
    const root = document.createElement("div"); root.className = "lk-root kvu-gate-root";
    root.appendChild(tarjetaApagado(key, {
      api,
      onEnabled: async () => { const m = await cargarEstados(api, { force: true }); if (!vigente()) return; if (estaApagado(key, m) === true) pintar(); else { host.innerHTML = ""; abrir(); } },
      onRecheck: async () => { const m = await cargarEstados(api, { force: true }); if (!vigente()) return; if (estaApagado(key, m) === true) pintar(); else { host.innerHTML = ""; abrir(); } },
    }));
    host.appendChild(root);
  };
  pintar();
  return false;
}

