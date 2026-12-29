// Visor de resultados legible: convierte la respuesta de cualquier comando en una tarjeta de resumen
// (estado en lenguaje claro) + datos con etiquetas en palabras de persona. Es es/en según el idioma activo.
import { getLocale } from "../../core/i18n.js";
import { LABELS, VALUES, UI, HTTP_ERRORS, CODE_ERRORS } from "./result-dict.js";

const isEn = () => getLocale() === "en";
const LI = () => (isEn() ? 1 : 0);
const loc = () => (isEn() ? "en-US" : "es");
export const u = (k, vars) => {
  let s = (UI[k] || [k, k])[LI()];
  if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace(`{${a}}`, b);
  return s;
};
const L = (es, en) => (isEn() ? en : es);

export function esc(v) {
  return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

// ── Etiquetas ───────────────────────────────────────────────────────────────
export function humanize(key) {
  const t = String(key)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_\-.]+/g, " ")
    .trim()
    .toLowerCase();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : "";
}
export function labelOf(key) {
  const k = String(key);
  const hit = LABELS[k] || LABELS[k.toLowerCase()];
  return hit ? hit[LI()] : humanize(k);
}
function valueWord(v) {
  const k = String(v);
  const hit = VALUES[k] || VALUES[k.toLowerCase()];
  return hit ? hit[LI()] : null;
}

// ── Formatos ────────────────────────────────────────────────────────────────
const nf = (n, max = 2) => new Intl.NumberFormat(loc(), { maximumFractionDigits: max }).format(n);
export function fmtBytes(b) {
  b = Number(b);
  if (!isFinite(b)) return "";
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  let i = 0;
  let x = Math.abs(b);
  while (x >= 1000 && i < units.length - 1) { x /= 1000; i++; }
  return `${b < 0 ? "-" : ""}${nf(x, i >= 3 ? 2 : i === 0 ? 0 : 1)} ${units[i]}`;
}
export function fmtDuration(totalSec) {
  let s = Math.round(Math.abs(Number(totalSec)));
  if (!isFinite(s)) return "";
  const sign = Number(totalSec) < 0 ? "-" : "";
  if (Math.abs(Number(totalSec)) < 60 && Number(totalSec) % 1 !== 0) return `${sign}${nf(Math.abs(Number(totalSec)), 1)} s`;
  if (s < 60) return `${sign}${s} s`;
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  const parts = [];
  if (d) parts.push(`${d} ${isEn() ? "d" : "d"}`);
  if (h) parts.push(`${h} h`);
  if (m && d === 0) parts.push(`${m} min`);
  if (s && !d && !h) parts.push(`${s} s`);
  return sign + parts.join(" ");
}
const ISO_DT = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(\s?UTC|Z|[+-]\d{2}:?\d{2})?$/;
const ISO_D = /^\d{4}-\d{2}-\d{2}$/;
export function fmtDate(v, withTime = true) {
  let s = String(v).trim();
  let d;
  if (ISO_D.test(s)) { const [y, m, dd] = s.split("-").map(Number); d = new Date(y, m - 1, dd); withTime = false; }
  else { s = s.replace(/\s?UTC$/, "Z").replace(" ", "T"); d = new Date(s); }
  if (isNaN(d)) return null;
  const opt = { weekday: "short", day: "numeric", month: "short", year: "numeric" };
  if (withTime) { opt.hour = "2-digit"; opt.minute = "2-digit"; }
  return new Intl.DateTimeFormat(loc(), opt).format(d).replace(/^([^,\s]+),?\s/, "$1 ").replace(/\.(?=\s|,|$)/g, "");
}
function plural(n, one, many) { return Number(n) === 1 ? one : many; }
function daysText(n) { return `${nf(n, 0)} ${plural(n, u("day_one"), u("day_many"))}`; }

// ── Qué campos no se muestran ───────────────────────────────────────────────
const HIDDEN = new Set([
  "ok", "trace_id", "span_id", "parent_span_id", "request_id", "boot_id", "uuid", "device_code", "pool_id", "job_id", "escrow_id",
  "user_id", "actor_id", "company_id", "device_id", "token", "password", "secret", "head_hash", "sha256", "kcv", "additionalProperties",
  "properties", "inputSchema", "lab_marker", "redirect_uris", "id", "client_id", "api_key", "key", "clave", "cursor", "siguiente_cursor",
  "request_ip", "request_method", "request_path", "span", "sender_id", "run_id", "current_password", "new_password", "chain",
]);
const MESSAGE_KEYS = new Set(["message", "mensaje", "msg", "messages", "message_es", "message_en", "message_for_human", "detail", "text", "text_es", "text_en", "error", "note_es", "note_en"]);
const SENSITIVE = /pass|secret|token|clave|api_?key|private|credential/i;
const LOOKS_INTERNAL = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{32,}|kvd_[0-9a-f]+|kv[a-z]*_[0-9a-f]{16,})$/i;

const BAD_IF_TRUE = /^(degraded|faults?|confirm_locked|legal_text_pending|offset_alert|uncovered|errors?|failures?|problems?|expired|vencido)$/;
const STATE_KEYS = /^(state|status|estado|tipo|type|mode|modo|source|origen|origin|reason|motivo|severity|nivel|level|perfil|nivel_minimo|storage_mode|idioma|lang|locale|subscription_status|code|managed_by|direccion|direction|auth_type|scope|stage|etapa|step|protocol|redundancy|fstype|actor_type|cipher_in_use|cipher_default|cloud_status)$/i;
const DEDUP_KEYS = /^(reason|motivo|source|origen|origin|subscription_status|mode|modo)$/;
const TITLE_KEYS = ["name", "nombre", "label", "title", "etiqueta_es", "etiqueta_en", "descripcion", "description", "camera_id", "event", "type", "tipo", "path", "ip", "id"];
const CHIP_KEYS = ["enabled", "active", "activo", "activa", "habilitada", "habilitado", "estado", "state", "status", "severity", "nivel", "level", "recording", "online", "grabando"];

const isLong = (t) => t.length > 200 || t.includes("\n");
function isScalar(v) { return v === null || ["string", "number", "boolean"].includes(typeof v); }
function isEmpty(v) {
  if (v === null || v === undefined) return true;
  if (typeof v === "string") return v.trim() === "" || v.trim() === "—" || v.trim() === "-";
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === "object") return Object.keys(v).length === 0;
  return false;
}

// Si hay pares es/en (clave_es + clave_en, o {es,en}) deja solo el del idioma activo.
function collapseLang(obj) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return obj;
  const keys = Object.keys(obj);
  if (keys.length && keys.every((k) => k === "es" || k === "en")) {
    return (isEn() ? obj.en : obj.es) ?? obj.es ?? obj.en;
  }
  const out = { ...obj };
  for (const k of keys) {
    const m = /^(.*)_(es|en)$/.exec(k);
    if (!m) continue;
    const base = m[1];
    const other = `${base}_${m[2] === "es" ? "en" : "es"}`;
    if (other in obj) {
      const mine = `${base}_${isEn() ? "en" : "es"}`;
      if (!(base in out)) out[base] = obj[mine] ?? obj[k];
      delete out[`${base}_es`]; delete out[`${base}_en`];
    }
  }
  return out;
}

function splitBilingual(s) {
  const m = /^(.*?)\s\/\s((?:Command|The|This|Module|You|No|Not|Invalid|Use|Only)\b.*)$/s.exec(s);
  if (!m) return s;
  return isEn() ? m[2] : m[1];
}
function looksSpanish(s) { return /[áéíóúñ¿¡]|\b(el|la|los|las|está|módulo|equipo|dueño|para|con|del|una|un|no se)\b/i.test(s); }
function looksEnglish(s) { return /^[\x20-\x7e]+$/.test(s) && /\b(the|is|are|use|must|required|not|invalid|missing|when|or)\b/i.test(s); }

// ── Valores ─────────────────────────────────────────────────────────────────
function kindOf(key) {
  const k = String(key).toLowerCase();
  if (/(^|_)bytes$/.test(k) || k === "capacity" || k === "bytes") return "bytes";
  if (/percent|_pct$|^pct|porcentaje/.test(k)) return "percent";
  if (/^(confidence|min_confidence|umbral|threshold|coverage)$/.test(k)) return "ratio";
  if (/_s_ago$/.test(k)) return "ago";
  if (/(_s|seconds|segundos)$/.test(k) || k === "uptime" || k === "duration" || k === "duracion") return "seconds";
  if (/(minutes|minutos|_min)$/.test(k) || k === "min_interval") return "minutes";
  if (/_hours$/.test(k)) return "hours";
  if (/(^|_)(days|dias)$|days_left|dias_restantes|_days_remaining|dias_de_gracia_restantes|retention_days|_days$/.test(k)) return "days";
  if (/(^|_)gb$/.test(k)) return "gb";
  if (/(^|_)mb$/.test(k)) return "mb";
  if (/_ms$/.test(k)) return "ms";
  if (/kbps/.test(k)) return "kbps";
  if (k === "fps") return "fps";
  if (/(port|^pid$|^seq$|chat_id|http_status|^code$|^version|_version$)/.test(k)) return "plain";
  if (/(^|_)(ts|timestamp)$/.test(k)) return "epoch";
  return "";
}
function pctClass(key, p) {
  const usage = /cpu|disk|ram|uso|used|usage|net/i.test(key);
  if (usage) return p >= 90 ? "bad" : p >= 75 ? "warn" : "ok";
  return "ok";
}
function bar(p, cls) {
  const w = Math.max(0, Math.min(100, p));
  return `<span class="rv-bar ${cls || ""}"><i style="width:${w}%"></i></span>`;
}
function chip(text, cls) { return `<span class="cmd-badge ${cls}">${esc(text)}</span>`; }

// Devuelve { html, text } de un valor simple.
export function fmtScalar(key, v) {
  const k = String(key || "");
  if (v === null || v === undefined) return { html: `<span class="rv-na">${esc(u("not_available"))}</span>`, text: "" };
  if (typeof v === "boolean") {
    const bad = BAD_IF_TRUE.test(k);
    const cls = v ? (bad ? "err" : "ok") : bad ? "ok" : "muted";
    const text = v ? u("yes") : u("no");
    return { html: chip(text, cls), text };
  }
  if (typeof v === "number") {
    const kind = kindOf(k);
    let text;
    if (kind === "bytes") text = fmtBytes(v);
    else if (kind === "seconds") text = fmtDuration(v);
    else if (kind === "ago") text = L("hace ", "") + fmtDuration(v) + L("", " ago");
    else if (kind === "minutes") text = v < 1 ? `${nf(v, 1)} min` : fmtDuration(v * 60);
    else if (kind === "hours") text = `${nf(v, 1)} h`;
    else if (kind === "days") text = daysText(v);
    else if (kind === "gb") text = `${nf(v, 1)} GB`;
    else if (kind === "mb") text = `${nf(v, 1)} MB`;
    else if (kind === "ms") text = `${nf(v, 0)} ms`;
    else if (kind === "kbps") text = `${nf(v, 0)} kbps`;
    else if (kind === "fps") text = `${nf(v, 0)} fps`;
    else if (kind === "ratio" && v >= 0 && v <= 1) text = `${nf(v * 100, 0)} %`;
    else if (kind === "epoch" && v > 1e9) { text = fmtDate(new Date(v < 1e11 ? v * 1000 : v).toISOString()) || String(v); }
    else if (kind === "plain") text = String(v);
    else text = nf(v);
    if (kind === "percent" || (kind === "ratio" && v >= 0 && v <= 1)) {
      const p = kind === "ratio" ? v * 100 : v;
      const t = kind === "percent" ? `${nf(v, 1)} %` : text;
      return { html: `<span class="rv-pct">${esc(t)}</span>${bar(p, pctClass(k, p))}`, text: t };
    }
    return { html: `<span class="cmd-kv-val">${esc(text)}</span>`, text };
  }
  const s = String(v);
  if (isLong(s)) {
    const clean = s.replace(/^---[\s\S]*?---\s*/, "").replace(/^#{1,6}\s*/gm, "").replace(/\*\*|__|`/g, "").trim();
    return { html: `<div class="rv-prose">${esc(clean)}</div>`, text: clean };
  }
  if (ISO_DT.test(s) || ISO_D.test(s)) {
    const t = fmtDate(s);
    if (t) return { html: `<span class="cmd-kv-val">${esc(t)}</span>`, text: t };
  }
  if (STATE_KEYS.test(k) || /^[a-z][a-z0-9_]{1,28}$/.test(s)) {
    const w = valueWord(s);
    if (w) return { html: `<span class="cmd-kv-val rv-state">${esc(w)}</span>`, text: w };
    if (STATE_KEYS.test(k) && /^[A-Za-z][A-Za-z0-9_]*$/.test(s)) {
      const t = humanize(s);
      return { html: `<span class="cmd-kv-val rv-state">${esc(t)}</span>`, text: t };
    }
  }
  if (/^(https?:\/\/|\/)[^\s]*$/.test(s) || /^[A-Za-z]:\\/.test(s) || /\.(mp4|mkv|json|log|txt|kv|db)$/.test(s))
    return { html: `<span class="cmd-kv-val rv-mono">${esc(s)}</span>`, text: s };
  return { html: `<span class="cmd-kv-val">${esc(s)}</span>`, text: s };
}

// ── Medidores derivados (uso de disco, días restantes) ──────────────────────
function deriveMeters(obj, consumed) {
  const meters = [];
  const num = (x) => typeof x === "number" && isFinite(x);
  const total = num(obj.total_bytes) ? obj.total_bytes : num(obj.capacity_bytes) ? obj.capacity_bytes : null;
  if (num(obj.used_bytes) && total) {
    const p = (obj.used_bytes / total) * 100;
    meters.push({ label: u("disk_use"), text: u("used_of", { a: fmtBytes(obj.used_bytes), b: fmtBytes(total) }) + ` (${nf(p, 0)} %)`, p, cls: p >= 90 ? "bad" : p >= 75 ? "warn" : "ok" });
    ["used_bytes", "total_bytes", "capacity_bytes"].forEach((x) => consumed.add(x));
  }
  const pairs = [
    ["days_left", obj.trial && num(obj.trial.days) ? obj.trial.days : num(obj.license_duration) ? obj.license_duration : null],
    ["grace_days_remaining", obj.grace_total_days],
    ["dias_de_gracia_restantes", obj.grace_total_days],
  ];
  for (const [rk, tot] of pairs) {
    if (num(obj[rk]) && num(tot) && tot > 0) {
      const p = (obj[rk] / tot) * 100;
      meters.push({ label: labelOf(rk), text: `${daysText(obj[rk])} ${L("de", "of")} ${daysText(tot)}`, p, cls: p <= 15 ? "bad" : p <= 40 ? "warn" : "ok" });
      consumed.add(rk);
      if (rk === "days_left" && obj.trial && num(obj.trial.days)) consumed.add("trial.days");
      if (rk !== "days_left") consumed.add("grace_total_days");
    }
  }
  return meters;
}

// ── Cuerpo: objetos, listas, grupos ─────────────────────────────────────────
const PAGE = 25;

function visibleEntries(obj, top) {
  const out = [];
  for (const [k, v0] of Object.entries(obj)) {
    if (HIDDEN.has(k)) continue;
    if (SENSITIVE.test(k)) continue;
    let v = parseJsonLines(collapseLang(v0));
    if (top && MESSAGE_KEYS.has(k) && !(typeof v === "string" && isLong(v))) continue;
    if (isEmpty(v)) continue;
    if (typeof v === "string" && LOOKS_INTERNAL.test(v)) continue;
    out.push([k, v]);
  }
  return out;
}

// Líneas de registro guardadas como texto JSON → objetos, para mostrarlas como tabla.
function parseJsonLines(v) {
  if (!Array.isArray(v) || !v.length || !v.every((x) => typeof x === "string" && x.startsWith("{") && x.endsWith("}"))) return v;
  try { return v.map((x) => JSON.parse(x)); } catch (_) { return v; }
}
function scalarsOnly(v) { return Array.isArray(v) && v.every(isScalar); }

function chipsFor(key, arr, max = 24) {
  const shown = arr.slice(0, max).map((x) => {
    if (typeof x === "boolean") return chip(x ? u("yes") : u("no"), x ? "ok" : "muted");
    const w = typeof x === "string" ? valueWord(x) : null;
    const t = w ?? (typeof x === "string" && /^[a-z][a-z0-9_]*$/.test(x) ? humanize(x) : String(x));
    return `<span class="rv-chip">${esc(t)}</span>`;
  });
  if (arr.length > max) shown.push(`<span class="rv-chip rv-chip-more">+${arr.length - max}</span>`);
  return `<span class="rv-chips">${shown.join("")}</span>`;
}

function rowEl(label, html) {
  const r = el("div", "rv-row");
  r.appendChild(el("span", "rv-k", esc(label)));
  const v = el("div", "rv-v", html);
  if (html.startsWith('<div class="rv-prose"')) r.classList.add("rv-row-wide");
  r.appendChild(v);
  return r;
}

// Si una clave viene acompañada de su versión «amigable» (modo + modo_texto, state + state_label…),
// se muestra una sola: la amigable, salvo que la clave simple tenga traducción propia del diccionario
// y la amigable esté en el otro idioma o diga lo mismo.
const FRIENDLY_SUFFIX = /^(.+?)_(texto|text|label|etiqueta|name|nombre|descripcion|description|display|legible)$/;
function mergeFriendly(entries) {
  const byKey = new Map(entries.map(([k, v]) => [k, v]));
  const drop = new Set();
  for (const [k, v] of entries) {
    const m = FRIENDLY_SUFFIX.exec(k);
    if (!m || !isScalar(v) || typeof v !== "string") continue;
    const base = m[1];
    if (!byKey.has(base) || !isScalar(byKey.get(base))) continue;
    const raw = byKey.get(base);
    const rawWord = typeof raw === "string" ? valueWord(raw) : null;
    const same = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
    const wrongLang = isEn() ? looksSpanish(v) && !looksEnglish(v) : looksEnglish(v);
    if (rawWord && (same(rawWord, v) || wrongLang)) drop.add(k);
    else drop.add(base);
  }
  return entries.filter(([k]) => !drop.has(k));
}
const plainText = (h) => String(h).replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim().toLowerCase();

export function renderObject(obj, opts = {}) {
  const depth = opts.depth || 0;
  const o = collapseLang(obj);
  if (!o || typeof o !== "object" || Array.isArray(o)) return renderAny(o, opts);
  const wrap = el("div", "rv-card" + (depth ? " rv-nested" : ""));
  const consumed = new Set(opts.skip || []);
  const meters = deriveMeters(o, consumed);
  let entries = visibleEntries(o, depth === 0 && !opts.keepMessages).filter(([k]) => !consumed.has(k));
  entries = mergeFriendly(entries);
  const rows = el("div", "rv-rows");
  const groups = [];
  const seenStates = new Set();
  const byLabel = new Map();      // etiqueta mostrada → fila (nunca dos filas con la misma etiqueta)
  const anc = opts.anc || new Set(); // «etiqueta|valor» ya mostrados en tarjetas de arriba
  const mine = new Set(anc);
  for (const m of meters) {
    const r = rowEl(m.label, `<span class="rv-meter-text">${esc(m.text)}</span>${bar(m.p, m.cls)}`);
    r.classList.add("rv-meter");
    rows.appendChild(r);
    byLabel.set(plainText(m.label), r);
  }
  const addRow = (label, html, plain, exemptAncestor) => {
    const lk = plainText(label);
    const vk = plainText(plain);
    if (!exemptAncestor && vk.length >= 6 && anc.has(`${lk}\u0001${vk}`)) return;
    const prev = byLabel.get(lk);
    if (prev) {
      const pv = prev.querySelector(".rv-v");
      if (plainText(pv.textContent) === vk) return;      // misma etiqueta y mismo valor: una sola fila
      if (!prev.classList.contains("rv-meter") && !html.startsWith('<div class="rv-prose"')) {
        pv.appendChild(el("span", "rv-sep", " · "));      // misma etiqueta, otro valor: una fila con ambos
        pv.appendChild(el("span", "rv-merged", html));
        return;
      }
    }
    const r = rowEl(label, html);
    rows.appendChild(r);
    byLabel.set(lk, r);
    mine.add(`${lk}\u0001${vk}`);
  };
  // El estado principal primero, para que lo primero que se lea sea cómo está.
  entries.sort((a, b) => (STATE_KEYS.test(a[0]) && isScalar(a[1]) ? 0 : 1) - (STATE_KEYS.test(b[0]) && isScalar(b[1]) ? 0 : 1));
  for (const [k, v] of entries) {
    if (isScalar(v)) {
      const f = fmtScalar(k, v);
      if (DEDUP_KEYS.test(k) || /^(state|status|estado)$/i.test(k)) {
        if (f.text && seenStates.has(f.text)) continue;
        if (f.text) seenStates.add(f.text);
      }
      addRow(labelOf(k), f.html, f.text || plainText(f.html), typeof v === "boolean" || typeof v === "number");
    } else if (scalarsOnly(v)) {
      addRow(labelOf(k), chipsFor(k, v), plainText(chipsFor(k, v)), true);
    } else {
      groups.push([k, v]);
    }
  }
  if (rows.children.length) wrap.appendChild(rows);
  for (const [k, v] of groups) {
    const skip = [];
    if (consumed.has(`${k}.days`)) skip.push("days");
    if (k === "trial" && v && v.end && o.end_date && String(v.end).slice(0, 10) === String(o.end_date).slice(0, 10)) skip.push("end");
    wrap.appendChild(groupEl(k, v, depth, { anc: mine, skip }));
  }
  if (!wrap.children.length && depth === 0 && !opts.quiet) wrap.appendChild(el("div", "cmd-result-empty", esc(u("none"))));
  return wrap;
}

function groupEl(key, v, depth, extra = {}) {
  const isArr = Array.isArray(v);
  const small = isArr ? v.length <= 6 : Object.keys(v).length <= 10;
  const det = el("details", "rv-group");
  if (depth < 1 && small) det.open = true;
  const count = isArr ? ` <span class="rv-count">${v.length}</span>` : "";
  det.appendChild(el("summary", "rv-group-title", `${esc(labelOf(key))}${count}`));
  const body = el("div", "rv-group-body");
  body.appendChild(renderAny(v, { depth: depth + 1, key, anc: extra.anc, skip: extra.skip }));
  det.appendChild(body);
  return det;
}

function titleOf(item, idx) {
  for (const k of TITLE_KEYS) {
    const v = item[k];
    if (v !== undefined && v !== null && v !== "" && isScalar(v) && !LOOKS_INTERNAL.test(String(v))) {
      return k === "camera_id" || k === "channel" ? String(v) : fmtScalar(k, v).text || String(v);
    }
  }
  if (item.channel !== undefined && item.channel !== null) return `${labelOf("channel")} ${item.channel}`;
  return `${u("item")} ${idx + 1}`;
}

function renderList(arr, opts = {}) {
  const depth = opts.depth || 0;
  const wrap = el("div", "rv-list");
  if (!arr.length) { wrap.appendChild(el("div", "cmd-result-empty", esc(u("none_list")))); return wrap; }
  const objs = arr.map((x) => collapseLang(x));
  // ¿Se puede mostrar como tabla? Solo si todo son valores simples y hay pocas columnas.
  const cols = [];
  let tabular = objs.every((x) => x && typeof x === "object" && !Array.isArray(x));
  if (tabular) {
    for (const it of objs) {
      for (const [k, v] of visibleEntries(it, false)) {
        if (!(isScalar(v) || scalarsOnly(v))) { tabular = false; break; }
        if (!cols.includes(k)) cols.push(k);
      }
      if (!tabular) break;
    }
  }
  if (tabular && cols.length >= 1 && cols.length <= 5 && objs.length >= 2) return tableEl(objs, dedupCols(objs, cols));
  // Tarjetas plegables con título.
  const holder = el("div", "rv-cards");
  wrap.appendChild(holder);
  let shown = 0;
  const more = el("button", "rv-more");
  more.type = "button";
  const draw = () => {
    const end = Math.min(arr.length, shown + PAGE);
    for (let i = shown; i < end; i++) holder.appendChild(itemCard(objs[i], i, depth, arr.length === 1, opts.anc));
    shown = end;
    if (shown >= arr.length) more.remove();
    else { more.textContent = `${u("show_more")} (${arr.length - shown})`; if (!more.isConnected) wrap.appendChild(more); }
  };
  more.addEventListener("click", draw);
  draw();
  return wrap;
}

function itemCard(item, i, depth, openIt, anc) {
  const det = el("details", "rv-item");
  if (openIt || i === 0 && depth < 1) det.open = true;
  const sum = el("summary", "rv-item-head");
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    return el("div", "rv-scalar-item", fmtScalar("", item).html);
  }
  let title = titleOf(item, i);
  const chips = [];
  for (const k of CHIP_KEYS) {
    if (k in item && isScalar(item[k]) && item[k] !== null && item[k] !== "") {
      if (title === fmtScalar(k, item[k]).text) continue;
      chips.push(fmtScalar(k, item[k]).html);
      if (chips.length >= 2) break;
    }
  }
  sum.innerHTML = `<span class="rv-item-title">${esc(title)}</span><span class="rv-item-chips">${chips.join("")}</span>`;
  det.appendChild(sum);
  const body = el("div", "rv-item-body");
  const inner = { ...item };
  body.appendChild(renderObject(inner, { depth: depth + 1, anc }));
  det.appendChild(body);
  return det;
}

// Dos columnas con la misma etiqueta: se deja la primera; si dicen lo mismo en todas las filas, sobra la otra.
function dedupCols(items, cols) {
  const seen = new Map();
  const out = [];
  for (const c of cols) {
    const lab = String(labelOf(c)).toLowerCase();
    const first = seen.get(lab);
    if (first === undefined) { seen.set(lab, c); out.push(c); continue; }
    const same = items.every((it) => String(fmtScalar(c, it[c] ?? null).text ?? "") === String(fmtScalar(first, it[first] ?? null).text ?? ""));
    if (!same) out.push(c); // etiqueta repetida pero con datos distintos: se conserva (se informa en la prueba)
  }
  return out;
}

function tableEl(items, cols) {
  // Primero las columnas de nombre.
  cols = [...cols].sort((a, b) => (TITLE_KEYS.includes(a) ? TITLE_KEYS.indexOf(a) : 99) - (TITLE_KEYS.includes(b) ? TITLE_KEYS.indexOf(b) : 99));
  cols = cols.filter((c) => items.some((it) => !isEmpty(it[c])));
  const wrap = el("div", "rv-tablewrap");
  const table = el("table", "rv-table");
  const thead = el("thead");
  const trh = el("tr");
  let rows = items.slice();
  let sortKey = null;
  let asc = true;
  const tbody = el("tbody");
  let shown = 0;
  const more = el("button", "rv-more");
  more.type = "button";
  const cell = (it, c) => {
    const v = it[c];
    if (isEmpty(v)) return `<span class="rv-na">—</span>`;
    if (Array.isArray(v)) return chipsFor(c, v, 6);
    return fmtScalar(c, v).html;
  };
  const drawRows = (reset) => {
    if (reset) { tbody.innerHTML = ""; shown = 0; }
    const end = Math.min(rows.length, shown + PAGE);
    for (let i = shown; i < end; i++) {
      const tr = el("tr");
      tr.innerHTML = cols.map((c) => `<td data-label="${esc(labelOf(c))}">${cell(rows[i], c)}</td>`).join("");
      tbody.appendChild(tr);
    }
    shown = end;
    if (shown >= rows.length) more.remove();
    else { more.textContent = `${u("show_more")} (${rows.length - shown})`; if (!more.isConnected) wrap.appendChild(more); }
  };
  for (const c of cols) {
    const th = el("th", "", esc(labelOf(c)));
    th.title = u("sort_by");
    th.addEventListener("click", () => {
      asc = sortKey === c ? !asc : true; sortKey = c;
      rows = items.slice().sort((a, b) => {
        const x = a[c], y = b[c];
        const r = typeof x === "number" && typeof y === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? ""), loc(), { numeric: true });
        return asc ? r : -r;
      });
      drawRows(true);
    });
    trh.appendChild(th);
  }
  thead.appendChild(trh);
  table.appendChild(thead);
  table.appendChild(tbody);
  wrap.appendChild(table);
  more.addEventListener("click", () => drawRows(false));
  drawRows(true);
  return wrap;
}

export function renderAny(data, opts = {}) {
  const d = parseJsonLines(collapseLang(data));
  if (d === null || d === undefined || (typeof d === "string" && d.trim() === "")) return el("div", "cmd-result-empty", esc(u("none")));
  if (Array.isArray(d)) {
    if (scalarsOnly(d)) return el("div", "rv-card", chipsFor(opts.key || "", d, 60));
    return renderList(d, opts);
  }
  if (typeof d === "object") return renderObject(d, opts);
  const f = fmtScalar(opts.key || "", d);
  return el("div", "rv-card rv-scalar", f.html);
}

// ── Mensaje principal ───────────────────────────────────────────────────────
function detailText(d) {
  if (typeof d === "string") return d;
  if (Array.isArray(d)) {
    return d.map((x) => {
      if (typeof x === "string") return x;
      const where = Array.isArray(x?.loc) ? labelOf(String(x.loc[x.loc.length - 1])) : "";
      return `${where ? where + ": " : ""}${x?.msg || ""}`.trim();
    }).filter(Boolean).join(" · ");
  }
  if (d && typeof d === "object") return String(collapseLang(d) ?? "");
  return "";
}
export function pickMessage(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return typeof data === "string" ? data : "";
  const lg = isEn() ? "en" : "es";
  const asText = (v) => {
    if (v === undefined || v === null) return "";
    let t = "";
    if (typeof v === "string") t = v.trim();
    else if (typeof v === "object" && !Array.isArray(v)) { const c = v[lg] ?? v.es ?? v.en; t = typeof c === "string" ? c.trim() : ""; }
    return isLong(t) ? "" : t;
  };
  const order = [data.messages, data.text, data.message && typeof data.message === "object" ? data.message : null,
    data[`message_${lg}`], data[`text_${lg}`], data.message_for_human, data.mensaje, data.message, data.msg, data.detail && !Array.isArray(data.detail) ? data.detail : null];
  for (const c of order) { const t = asText(c); if (t) return splitBilingual(t); }
  if (Array.isArray(data.detail)) return detailText(data.detail);
  return "";
}

// ── Resúmenes propios de los comandos más usados ───────────────────────────
const nounOf = (key, n) => {
  const m = {
    cameras: ["cámara", "cámaras", "camera", "cameras"], channels: ["cámara", "cámaras", "camera", "cameras"],
    camaras: ["cámara", "cámaras", "camera", "cameras"], canales: ["cámara", "cámaras", "camera", "cameras"],
    events: ["evento", "eventos", "event", "events"], eventos: ["evento", "eventos", "event", "events"],
    entries: ["registro", "registros", "entry", "entries"], groups: ["grupo", "grupos", "group", "groups"],
    accesos: ["acceso", "accesos", "access", "accesses"], autorizaciones: ["autorización", "autorizaciones", "authorization", "authorizations"],
    services: ["servicio", "servicios", "service", "services"], links: ["enlace", "enlaces", "link", "links"],
    zonas: ["zona", "zonas", "zone", "zones"], zones: ["zona", "zonas", "zone", "zones"], objetivos: ["objetivo", "objetivos", "target", "targets"],
    devices: ["equipo", "equipos", "device", "devices"], historial: ["registro", "registros", "record", "records"],
  }[key];
  if (m) return n === 1 ? m[isEn() ? 2 : 0] : m[isEn() ? 3 : 1];
  return n === 1 ? u("items_one", { n: "" }).trim() : u("items_many", { n: "" }).trim();
};
function mainList(data) {
  if (Array.isArray(data)) return ["", data];
  if (!data || typeof data !== "object") return null;
  let best = null;
  for (const [k, v] of Object.entries(data)) if (Array.isArray(v) && v.length && v.some((x) => x && typeof x === "object")) { if (!best || v.length > best[1].length) best = [k, v]; }
  if (!best) for (const [k, v] of Object.entries(data)) if (Array.isArray(v) && ["cameras", "channels", "canales", "camaras", "eventos", "events", "accesos", "autorizaciones", "groups", "services", "devices", "zonas", "zones", "historial", "entries", "links"].includes(k)) return [k, v];
  return best;
}

const REFINE = {
  "subscription.status": (d) => {
    const st = String(d.state || d.source || "").toLowerCase();
    const n = d.days_left;
    const end = d.end_date ? fmtDate(d.end_date) : null;
    if (d.allowed === false) return { tone: "warn", line: L("Su suscripción no está al día: el servicio está limitado.", "Your subscription is not up to date: the service is limited.") };
    const tail = typeof n === "number" ? L(` Le quedan ${daysText(n)}${end ? ` (vence el ${end})` : ""}.`, ` ${daysText(n)} left${end ? ` (ends ${end})` : ""}.`) : "";
    if (st === "trial") return { line: L("Está usando la prueba gratis.", "You are using the free trial.") + tail };
    if (st === "active") return { line: L("Su suscripción está activa.", "Your subscription is active.") + tail };
    return { line: "" };
  },
  "license.summary": (d) => {
    const g = d.grace_days_remaining;
    if (d.license_installed) return { line: L(`Licencia instalada para ${d.licensed_channels ?? 0} cámara(s).`, `License installed for ${d.licensed_channels ?? 0} camera(s).`) };
    if (typeof g === "number") return { tone: g <= 3 ? "warn" : undefined, line: L(`Todavía no hay licencia instalada. Quedan ${daysText(g)} de gracia.`, `No license installed yet. ${daysText(g)} of grace left.`) };
    return { line: "" };
  },
  "system.status": (d) => {
    const cams = d.camaras || {};
    const bits = [];
    if (typeof cams.total === "number") bits.push(L(`${cams.total} cámara(s), ${cams.grabando ?? 0} grabando`, `${cams.total} camera(s), ${cams.grabando ?? 0} recording`));
    if (d.hora && d.hora.sincronizada === false) return { tone: "warn", line: L("La hora del equipo no está sincronizada.", "The device clock is not synchronized.") };
    return { line: L("El equipo está funcionando. ", "The device is running. ") + bits.join(" · ") };
  },
  "system.health": (d) => ({ line: String(d.status).toLowerCase() === "ok" ? L("El servicio está funcionando correctamente.", "The service is running correctly.") : L("El servicio tiene un problema.", "The service has a problem."), tone: String(d.status).toLowerCase() === "ok" ? undefined : "warn" }),
  "system.version": (d) => ({ line: L(`Versión instalada: ${d.version || d.product_version}.`, `Installed version: ${d.version || d.product_version}.`) }),
  "storage.usage": (d) => {
    const n = (d.channels || []).length;
    return { line: n ? L(`Espacio de ${n} cámara(s).`, `Space for ${n} camera(s).`) : L("Todavía no hay cámaras con espacio asignado.", "No camera has space assigned yet.") };
  },
  "storage.pool.status": (d) => ({ line: d.configured ? L("El espacio compartido está listo.", "The shared space is ready.") : L("El espacio compartido todavía no está configurado.", "The shared space is not set up yet.") }),
  "camera.list": (d) => ({ line: Array.isArray(d) && d.length ? L(`${d.length} cámara(s) registrada(s): ${d.filter((c) => c.enabled).length} activa(s).`, `${d.length} camera(s) registered: ${d.filter((c) => c.enabled).length} active.`) : L("Todavía no hay cámaras registradas. Puede agregar la primera desde «Agregar cámara».", "No cameras registered yet. You can add the first one with “Add camera”.") }),
  "channel.status": (d) => ({ line: (d.channels || []).length ? L(`Estado de ${(d.channels || []).length} cámara(s).`, `Status of ${(d.channels || []).length} camera(s).`) : L("Todavía no hay cámaras para mostrar.", "There are no cameras to show yet.") }),
  "quota.status": (d) => ({ line: (d.channels || []).length ? L(`Espacio de grabación de ${(d.channels || []).length} cámara(s).`, `Recording space of ${(d.channels || []).length} camera(s).`) : L("Todavía no hay cámaras con espacio asignado.", "No camera has recording space assigned yet.") }),
  "cloud.status": (d) => ({ tone: d.configured ? undefined : "warn", line: d.configured ? L("Este equipo está registrado con KarenVision.", "This device is registered with KarenVision.") : L("Este equipo todavía no está registrado con KarenVision.", "This device is not registered with KarenVision yet.") }),
  "agentes.list": (d) => ({ line: (d.accesos || []).length ? L(`${d.accesos.length} acceso(s) para asistentes.`, `${d.accesos.length} assistant access(es).`) : L("Ningún asistente tiene acceso por ahora.", "No assistant has access right now.") }),
  "agentes.autorizacion.list": (d) => ({ line: (d.autorizaciones || []).length ? L(`${d.autorizaciones.length} autorización(es) vigente(s).`, `${d.autorizaciones.length} current authorization(s).`) : L("No hay autorizaciones vigentes.", "There are no current authorizations.") }),
  "link.config.show": (d) => {
    const c = d.configuracion || d;
    return { line: c.enabled ? L("Los enlaces para compartir clips están activados.", "Links for sharing clips are turned on.") : L("Los enlaces para compartir clips están apagados.", "Links for sharing clips are turned off."), tone: undefined };
  },
  "update.status": (d) => ({ line: L(`Versión instalada: ${d.instalada || "—"}. `, `Installed version: ${d.instalada || "—"}. `) + (d.en_curso ? L("Hay una actualización en curso.", "An update is in progress.") : L("No hay actualizaciones en curso.", "No update in progress.")) }),
  "timezone.show": (d) => ({ line: L(`Zona horaria: ${d.zona}${d.hora_local ? `. Hora local: ${fmtDate(d.hora_local)}` : ""}.`, `Time zone: ${d.zona}${d.hora_local ? `. Local time: ${fmtDate(d.hora_local)}` : ""}.`) }),
  "system.time.status": (d) => ({ tone: d.ntp_synchronized === false ? "warn" : undefined, line: d.ntp_synchronized === false ? L("La hora no está sincronizada con internet.", "The time is not synchronized with the internet.") : L("La hora está sincronizada con internet.", "The time is synchronized with the internet.") }),
};
// Por prefijo de comando (auditoría, grabación, etc.).
const REFINE_PREFIX = [
  ["audit.", (d) => { const l = mainList(d); return l ? { line: L(`${l[1].length} registro(s) de auditoría.`, `${l[1].length} audit record(s).`) } : { line: "" }; }],
  ["recording.", (d) => ({ line: "" })],
  ["record.", (d) => ({ line: "" })],
  ["license.", (d) => ({ line: "" })],
];
function refineFor(cmdId, data) {
  try {
    const f = REFINE[cmdId];
    if (f && data && typeof data === "object") {
      const r = f(data) || {};
      if (/undefined|null|NaN|\[object/.test(r.line || "")) return {};
      return r;
    }
    for (const [p, fn] of REFINE_PREFIX) if (cmdId.startsWith(p)) return fn(data) || {};
  } catch (_) { /* si falla el resumen propio, se usa el genérico */ }
  return {};
}
export const REFINED_IDS = () => Object.keys(REFINE).concat(REFINE_PREFIX.map((x) => x[0] + "*"));

// ── Tarjeta de resumen + detalles técnicos ──────────────────────────────────
function errorInfo(res) {
  const data = res.data;
  const code = data && typeof data === "object" ? String(data.error || data.code || "") : typeof data === "string" ? data : "";
  const fromCode = CODE_ERRORS[code];
  const fromHttp = HTTP_ERRORS[res.status] || (res.status >= 500 ? HTTP_ERRORS[500] : HTTP_ERRORS[400]);
  const what = fromCode || fromHttp;
  let server = data && typeof data === "object" ? splitBilingual(pickMessage(data)) : "";
  server = server.split(/(?<=[.!?])\s+/).filter((x) => !/sudo|karenvision\s+\w+\s+(enable|disable)|\bkarenvision [a-z]+ [a-z]+\b.*\(pide/i.test(x)).join(" ").replace(/\s*[^.]*:\s*$/, "").trim();
  if (server && !isEn() && looksEnglish(server)) server = "";
  if (server && isEn() && looksSpanish(server)) server = "";
  return { what: what[0][LI()], todo: what[1][LI()], server, code };
}

function maskedJson(data) {
  const seen = new WeakSet();
  const s = JSON.stringify(data, (k, v) => {
    if (k && SENSITIVE.test(k) && typeof v === "string") return "••••";
    if (v && typeof v === "object") { if (seen.has(v)) return "…"; seen.add(v); }
    return v;
  }, 2);
  const text = s === undefined ? String(data) : s;
  return text.length > 30000 ? text.slice(0, 30000) + "\n" + u("chars_cut") : text;
}

function statusPhrase(status) {
  const map = { 200: "OK", 201: "Created", 202: "Accepted", 204: "No Content", 400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 405: "Method Not Allowed", 409: "Conflict", 422: "Unprocessable", 429: "Too Many Requests", 500: "Server Error", 503: "Unavailable" };
  return `${status ?? 0}${map[status] ? " " + map[status] : ""}`;
}

export function techDetails(res) {
  const det = el("details", "rv-tech");
  det.appendChild(el("summary", "", esc(u("details"))));
  const body = el("div", "rv-tech-body");
  body.appendChild(el("div", "rv-tech-line", `<b>${esc(u("http_code"))}:</b> ${esc(statusPhrase(res.status))}`));
  const pre = el("pre", "rv-tech-pre");
  pre.textContent = maskedJson(res.data);
  body.appendChild(pre);
  det.appendChild(body);
  return det;
}

// Resumen: { tone: ok|warn|err, title, line, line2, todo }
export function summarize(cmd, res) {
  const data = res.data;
  const isRead = (cmd?.method || "GET") === "GET";
  if (!res.ok) {
    const e = errorInfo(res);
    return { tone: "err", title: u("failed"), line: e.what, line2: e.server && e.server !== e.what ? e.server : "", todo: e.todo };
  }
  const ref = refineFor(cmd?.id || "", data);
  let tone = ref.tone || "ok";
  if (data && typeof data === "object" && !Array.isArray(data)) {
    if (data.ok === false || data.degraded === true || (Array.isArray(data.warnings) && data.warnings.length)) tone = tone === "err" ? tone : "warn";
  }
  let msg = ref.line || pickMessage(data);
  let line2 = "";
  if (ref.line && ref.line !== pickMessage(data)) { const m = pickMessage(data); if (m && tone !== "ok") line2 = m; }
  if (!msg) {
    const l = mainList(data);
    if (l && isRead && l[1].length === 0) msg = L(`Todavía no hay ${nounOf(l[0], 2)}.`, `There are no ${nounOf(l[0], 2)} yet.`);
    else if (l && isRead) msg = L(`${l[1].length} ${nounOf(l[0], l[1].length)} en total.`, `${l[1].length} ${nounOf(l[0], l[1].length)} in total.`);
    else if (Array.isArray(data) && data.length === 0) msg = L("No hay elementos todavía.", "There are no items yet.");
    else if (isRead && data && typeof data === "object" && !Array.isArray(data) && !visibleEntries(collapseLang(data), true).length) msg = u("none");
    else msg = isRead ? u("read_generic") : u("ok_generic");
  }
  const title = tone === "warn" ? (isRead ? L("Con avisos", "With notices") : u("warn")) : isRead ? u("ready") : u("ready_write");
  return { tone, title, line: msg, line2, todo: "" };
}

const ICONS = { ok: "✓", warn: "!", err: "✕" };
export function summaryCard(s, res, cmd) {
  const card = el("div", `rv-summary rv-${s.tone}`);
  card.appendChild(el("div", "rv-icon", ICONS[s.tone]));
  const txt = el("div", "rv-summary-text");
  txt.appendChild(el("div", "rv-title", esc(s.title)));
  if (s.line) txt.appendChild(el("div", "rv-line", esc(s.line)));
  if (s.line2) txt.appendChild(el("div", "rv-line2", esc(s.line2)));
  if (s.todo) txt.appendChild(el("div", "rv-todo", `<b>${esc(u("what_to_do"))}:</b> ${esc(s.todo)}`));
  card.appendChild(txt);
  return card;
}

// Lo que el resumen de arriba ya dice con palabras (fecha, días, estado) no se repite como fila en la tabla de abajo.
export function dropSummaryEcho(s, bodyNode) {
  const said = plainText(`${s.line || ""} ${s.line2 || ""}`);
  if (!said || !bodyNode || !bodyNode.querySelector) return 0;
  const top = bodyNode.classList && bodyNode.classList.contains("rv-card") ? bodyNode : bodyNode.querySelector(".rv-card");
  if (!top) return 0;
  const rows = [...top.children].filter((x) => x.classList.contains("rv-rows")).flatMap((r) => [...r.children].filter((x) => x.classList.contains("rv-row") && !x.classList.contains("rv-meter")));
  let removed = 0;
  for (const r of rows) {
    const v = r.querySelector(".rv-v");
    if (!v || v.querySelector(".rv-bar,.rv-chips,.cmd-badge,.rv-prose")) continue;
    const t = plainText(v.textContent);
    if (t.length < 5) continue;
    const re = new RegExp(`(^|[^\\p{L}\\p{N}])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}\\p{N}])`, "u");
    if (re.test(said) && rows.length - removed > 1) { r.remove(); removed++; }
  }
  return removed;
}

// Vista completa: tarjeta + cuerpo + detalles técnicos.
export function buildResultView(cmd, res, bodyNode) {
  const wrap = el("div", "rv-view");
  const s = summarize(cmd, res);
  wrap.appendChild(summaryCard(s, res, cmd));
  if (bodyNode) {
    const bodyWrap = el("div", "rv-body");
    bodyWrap.appendChild(bodyNode);
    wrap.appendChild(bodyWrap);
    dropSummaryEcho(s, bodyNode);
  }
  wrap.appendChild(techDetails(res));
  return wrap;
}

// Resumen para validaciones del formulario (sin respuesta del equipo).
export function buildFormProblem(msg) {
  const wrap = el("div", "rv-view");
  wrap.appendChild(summaryCard({ tone: "warn", title: u("check_form"), line: msg, line2: "", todo: "" }));
  return wrap;
}
