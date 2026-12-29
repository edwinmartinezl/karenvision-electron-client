// Listas que el equipo ya conoce (cámaras, grupos, seguimientos, zonas…) para que nadie tenga que escribir un número o un nombre.
// Cada fuente dice de qué ruta de lectura sale y cómo se muestra cada opción. Solo lee; nunca cambia nada.
import { fechaHumana } from "../common/kv-ui.js";
import { getLocale } from "../../core/i18n.js";

const en = () => getLocale() === "en";
const tx = (es, e) => (en() ? e : es);
const lista = (d, ...claves) => { for (const k of claves) if (Array.isArray(d?.[k])) return d[k]; return Array.isArray(d) ? d : []; };
const cam = (ctx, n) => ctx.cams.find((c) => String(c.channel) === String(n))?.name || tx(`Cámara ${n}`, `Camera ${n}`);
const hora = (v) => { try { return v ? fechaHumana(v) : ""; } catch (_) { return ""; } };
const sep = (...p) => p.filter(Boolean).join(" · ");
const ESTADO = {
  pending: ["por revisar", "to review"], confirmed: ["confirmada", "confirmed"], rejected: ["descartada", "dismissed"],
  draft: ["borrador", "draft"], active: ["activa", "active"], disabled: ["apagada", "off"],
};
const estado = (s) => (ESTADO[s] ? tx(...ESTADO[s]) : s || "");

// Cada fuente: ruta de lectura, cómo sacar la lista de la respuesta y cómo mostrar cada elemento.
export const FUENTES = {
  caso: { path: "/tracking/list", empty: ["Aún no hay seguimientos. Cree uno en «Crear un seguimiento».", "No cases yet. Create one in “Start a tracking case”."],
    items: (d, ctx) => lista(d, "cases").map((c) => ({ value: c.id, label: sep(`#${c.id} ${c.name}`, cam(ctx, c.start?.channel), hora(c.start?.time)) })) },
  avistamiento: { path: "/tracking/show", dep: "id", depParam: "id", empty: ["Este seguimiento aún no tiene avistamientos.", "This case has no sightings yet."],
    items: (d, ctx) => lista(d, "sightings").map((s) => ({ value: s.sighting, state: s.state, label: sep(`#${s.sighting}`, cam(ctx, s.channel), hora(s.time), estado(s.state)) })) },
  grupo: { path: "/group/list", empty: ["Aún no hay grupos.", "No groups yet."],
    items: (d) => lista(d, "groups").map((g) => ({ value: g.name, label: g.title || g.name })) },
  zona_det: { path: "/deteccion/zonas", empty: ["Aún no hay zonas.", "No zones yet."],
    items: (d, ctx) => lista(d, "zonas").map((z) => ({ value: z.nombre, label: sep(z.nombre, cam(ctx, z.canal)) })) },
  objetivo: { path: "/deteccion/objetivos", empty: ["Aún no hay objetivos.", "No targets yet."],
    items: (d) => lista(d, "objetivos").map((o) => ({ value: o.nombre, label: o.nombre })) },
  regla: { path: "/deteccion/reglas", empty: ["Aún no hay reglas.", "No rules yet."],
    items: (d) => lista(d, "reglas").map((r) => ({ value: r.id, label: sep(`#${r.id} ${r.nombre || ""}`.trim(), r.descripcion) })) },
  destino_aviso: { path: "/deteccion/destinos", empty: ["Aún no hay destinos de aviso.", "No notification destinations yet."],
    items: (d) => lista(d, "destinos").map((x) => ({ value: x.nombre, label: sep(x.nombre, x.para || x.tipo) })) },
  evento_det: { path: "/deteccion/eventos", query: { limit: 50 }, empty: ["Aún no hay eventos detectados.", "No detected events yet."],
    items: (d, ctx) => lista(d, "eventos").map((e) => ({ value: e.id, label: sep(`#${e.id} ${e.clase}`, cam(ctx, e.canal), hora(e.time_local || e.time_utc)) })) },
  evento: { path: "/cmd/events/list", query: { limit: 50 }, empty: ["Aún no hay eventos guardados.", "No saved events yet."],
    items: (d, ctx) => lista(d, "events", "eventos", "items").map((e) => ({ value: e.id, label: sep(`#${e.id} ${e.type || e.clase || ""}`.trim(), cam(ctx, e.channel ?? e.canal), hora(e.time || e.ts || e.time_local)) })) },
  zona_asistente: { path: "/detection/zones/list", empty: ["Aún no hay zonas creadas con el asistente.", "No zones created with the assistant yet."],
    items: (d, ctx) => lista(d, "zones").map((z) => ({ value: z.zone_id || z.id, label: sep(z.name, cam(ctx, z.channel), estado(z.state)) })) },
  sitio: { path: "/geo/site/list", empty: ["Aún no hay sitios.", "No sites yet."],
    items: (d) => lista(d, "sites").map((s) => ({ value: s.id, label: sep(s.name, s.address) })) },
  autorizacion: { path: "/agentes/autorizacion/list", empty: ["No hay autorizaciones pendientes.", "No pending authorizations."],
    items: (d) => lista(d, "autorizaciones").map((a) => ({ value: a.id, label: sep(a.agente || a.agent || a.name, a.estado || a.state, hora(a.creada || a.created_at)) || String(a.id) })) },
  agente: { path: "/agentes/list", empty: ["Aún no hay agentes.", "No agents yet."],
    items: (d) => lista(d, "accesos", "agentes").map((a) => ({ value: a.name || a.nombre || a.id, label: a.name || a.nombre || a.id })) },
  envio: { path: "/telegram/envios", empty: ["Aún no hay envíos por Telegram.", "No Telegram deliveries yet."],
    items: (d) => lista(d, "envios").map((e) => ({ value: e.id || e.envio_id, label: sep(e.estado || e.state, hora(e.creado || e.created_at || e.time), e.canal ? `${tx("cámara", "camera")} ${e.canal}` : "") || String(e.id) })) },
  destino_grabacion: { path: "/encryption/destinations", empty: ["Aún no hay destinos de grabación.", "No recording destinations yet."],
    items: (d) => lista(d, "destinations").map((x) => ({ value: x.name, label: x.name === "main" ? tx("Almacenamiento principal", "Main storage") : x.name })) },
  destino_grabacion_editable: { path: "/encryption/destinations", empty: ["Solo existe el almacenamiento principal.", "Only the main storage exists."],
    items: (d) => lista(d, "destinations").filter((x) => !x.system).map((x) => ({ value: x.name, label: x.name })) },
  escenario: { path: "/labs/scenarios", empty: ["No hay escenarios de prueba.", "No test scenarios."],
    items: (d) => lista(d, "scenarios").map((s) => ({ value: s.id, label: sep(s.id, s.description) })) },
  corrida: { path: "/labs/runs", empty: ["Aún no hay pruebas ejecutadas.", "No test runs yet."],
    items: (d) => lista(d, "runs").map((r) => ({ value: r.run_id || r.id, label: sep(r.scenario || r.escenario, r.state || r.estado, hora(r.started_at || r.created_at)) || String(r.run_id || r.id) })) },
  cam_prueba: { path: "/labs/cameras", empty: ["No hay cámaras de prueba.", "No test cameras."],
    items: (d) => lista(d, "cameras").map((c) => ({ value: c.id || c.camera_id, label: sep(c.id || c.camera_id, c.state || c.estado) })) },
  pausa: { path: "/cmd/recording/pauses", empty: ["No hay pausas activas.", "No active pauses."],
    items: (d, ctx) => lista(d, "pauses").map((p) => ({ value: p.id, label: sep(`#${p.id}`, p.all ? tx("todas las cámaras", "all cameras") : cam(ctx, p.channel), hora(p.until || p.from_ts)) })) },
  permiso_mcp: { path: "/cmd/mcp/oauth/grants", empty: ["No hay permisos concedidos.", "No permissions granted."],
    items: (d) => lista(d, "permisos").map((g) => ({ value: g.id, label: sep(g.cliente || g.client_name || g.client || g.nombre, hora(g.creado || g.created_at)) || String(g.id) })) },
  retorno_mcp: { path: "/cmd/mcp/oauth/redirect/list", empty: ["No hay direcciones agregadas por usted.", "No addresses added by you."],
    items: (d) => lista(d, "agregados").map((x) => ({ value: typeof x === "string" ? x : x.pattern, label: typeof x === "string" ? x : x.pattern })) },
  modelo_nvr: { path: "/nvr/models", empty: ["No hay modelos disponibles (el módulo de NVR puede estar apagado).", "No models available (the NVR module may be off)."],
    items: (d) => lista(d, "models", "modelos").map((m) => ({ value: m.model || m.id || m.name, label: sep(m.brand || m.marca, m.model || m.id || m.name) })) },
  doc_modulo: { path: "/skill/docs", text: true, empty: ["No hay páginas disponibles.", "No pages available."],
    items: (d) => { const s = typeof d === "string" ? d : (d?.text || ""); const out = []; const re = /\|\s*\*\*([^*|]+)\*\*\s*\|[^|]*\|\s*`GET \/skill\/docs\/([a-z0-9_-]+)`/gi; let m; while ((m = re.exec(s))) out.push({ value: m[2], label: m[1].trim() }); return out; } },
  modulo_cliente: { local: "modulos", empty: ["No hay módulos.", "No modules."] },
  comando_cliente: { local: "comandos", empty: ["No hay acciones.", "No actions."] },
  trabajo_camara: { local: "trabajos_camera", empty: ["En esta sesión aún no ha agregado cámaras en segundo plano.", "You have not added cameras in the background in this session yet."] },
  trabajo_conversion: { local: "trabajos_conversion", empty: ["En esta sesión aún no ha iniciado conversiones.", "You have not started conversions in this session yet."] },
};

// Último identificador de trabajo que devolvió una acción (para no pedirlo): se recuerda mientras la ventana siga abierta.
const RECIENTES = {};
export function recordarTrabajo(tipo, valor, nombre) {
  if (!valor) return;
  const l = (RECIENTES[tipo] = RECIENTES[tipo] || []);
  if (!l.some((x) => x.value === valor)) l.unshift({ value: valor, label: `${nombre || tipo} · ${hora(new Date())}` });
  if (l.length > 10) l.pop();
}
export function trabajosRecientes(tipo) { return RECIENTES[tipo] || []; }
