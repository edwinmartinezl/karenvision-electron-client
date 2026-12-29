// Capa de idioma de la pantalla (reporte 097).
//
// La app se escribe en español. Cuando el idioma activo no es "es", esta
// capa traduce lo que se ve en la ventana con el diccionario que entrega el
// SDK (karenvision/i18n/locales/<idioma>/ui_textos.json), cuyas claves son
// "ES:<texto en español>":
//   - nodos de texto y los atributos placeholder / title / aria-label / alt,
//     también los que aparecen después (MutationObserver);
//   - textos con valores: "ES:Canal {}" -> "Channel {}" (los {} se copian en
//     orden; {1}, {2}… en la traducción permiten cambiar el orden);
//   - textos armados por partes ("Canal " + n): cada parte conocida.
// También traduce los diálogos alert/confirm/prompt.
// Un elemento con data-no-i18n (y todo lo que tenga dentro) no se toca:
// nombres de cámaras, rutas y otros datos del usuario.
// tools/i18n/extraer_textos_ui.py lista los textos que faltan en el diccionario.

const PREFIX = "ES:";
const ATTRS = ["placeholder", "title", "aria-label", "alt"];
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE"]);

let _exact = null;      // Map texto español -> traducción
let _patterns = [];     // [{ re, out }]
let _parts = [];        // [{ re, out }] partes de textos armados por concatenación
let _observer = null;
let _origDialogs = null;
const _done = new WeakMap();   // nodo -> último texto traducido (evita traducir dos veces)

function _escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function _build(translations) {
  _exact = new Map();
  _patterns = [];
  _parts = [];
  for (const [key, value] of Object.entries(translations || {})) {
    if (!key.startsWith(PREFIX) || typeof value !== "string" || !value) continue;
    const es = key.slice(PREFIX.length);
    if (es.includes("{}")) {
      // Un {} pegado a una palabra ("evento{}") es solo un sufijo de plural.
      const pieces = es.split("{}").map(_escapeRe);
      let src = pieces[0];
      for (let i = 1; i < pieces.length; i++) {
        src += (/\p{L}$/u.test(pieces[i - 1]) ? "(\\p{L}{0,3})" : "(.+?)") + pieces[i];
      }
      const re = new RegExp("^" + src + "$", "su");
      _patterns.push({ re, out: value, holes: es.split("{}").length - 1 });
    } else {
      _exact.set(es, value);
      // Partes para textos armados por partes ("Canal " + n, fechas "Lu 2 Noviembre").
      // Las palabras cortas solo si empiezan con mayúscula: "de" o "la" sueltas
      // también aparecen en nombres que pone el usuario.
      if (/\p{L}/u.test(es) && (es.length >= 4 || /^\p{Lu}/u.test(es))) {
        const re = new RegExp("(^|[^\\p{L}])" + _escapeRe(es) + "(?=$|[^\\p{L}])", "gu");
        _parts.push({ re, out: value, len: es.length });
      }
    }
  }
  // Los patrones más específicos (más texto fijo) primero; las partes más largas primero.
  _patterns.sort((a, b) => b.re.source.length - a.re.source.length);
  _parts.sort((a, b) => b.len - a.len);
}

function _fill(out, values) {
  let i = 0;
  return out
    .replace(/\{(\d+)\}/g, (_m, n) => values[Number(n) - 1] ?? "")
    .replace(/\{\}/g, () => values[i++] ?? "");
}

/** Traduce un texto en español al idioma activo (o lo devuelve igual si no hay traducción). */
export function translateText(text) {
  if (!_exact || typeof text !== "string") return text;
  const lead = text.match(/^\s*/)[0];
  const trail = text.match(/\s*$/)[0];
  const core = text.trim();
  if (!core || !/\p{L}/u.test(core)) return text;   // números, horas, fechas sin letras

  let out = _exact.get(core);
  if (out == null) {
    // Prefijos de íconos o viñetas ("📷 Cámaras", "▶ Ver cámaras", "• Activo").
    const m = core.match(/^([^\p{L}\p{N}]+)(.+)$/u);
    if (m && _exact.has(m[2].trim())) out = m[1] + _exact.get(m[2].trim());
  }
  if (out == null) {
    for (const p of _patterns) {
      const m = core.match(p.re);
      if (m) {
        out = _fill(p.out, m.slice(1).map((v) => translateText(v)));
        break;
      }
    }
  }
  if (out == null) {
    let s = core;
    for (const p of _parts) s = s.replace(p.re, (_m, pre) => pre + p.out);
    if (s !== core) out = s;
  }
  return out == null ? text : lead + out + trail;
}

function _skipped(el) {
  return !el || SKIP_TAGS.has(el.tagName) || el.isContentEditable || Boolean(el.closest?.("[data-no-i18n]"));
}

function _translateTextNode(node) {
  const value = node.nodeValue;
  if (!value || !value.trim() || _done.get(node) === value) return;
  if (_skipped(node.parentElement)) return;
  const out = translateText(value);
  _done.set(node, out);
  if (out !== value) node.nodeValue = out;
}

function _translateAttrs(el) {
  if (_skipped(el)) return;
  for (const name of ATTRS) {
    const v = el.getAttribute(name);
    if (!v) continue;
    const out = translateText(v);
    if (out !== v) el.setAttribute(name, out);
  }
  if (el.tagName === "INPUT" && /^(button|submit|reset)$/i.test(el.type) && el.value) {
    const out = translateText(el.value);
    if (out !== el.value) el.value = out;
  }
}

function _walk(root) {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) {
    _translateTextNode(root);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
  if (root.nodeType === Node.ELEMENT_NODE) {
    if (_skipped(root)) return;
    _translateAttrs(root);
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let n = walker.nextNode();
  while (n) {
    if (n.nodeType === Node.TEXT_NODE) _translateTextNode(n);
    else _translateAttrs(n);
    n = walker.nextNode();
  }
}

function _patchDialogs() {
  if (_origDialogs) return;
  _origDialogs = { alert: window.alert, confirm: window.confirm, prompt: window.prompt };
  window.alert = (msg) => _origDialogs.alert.call(window, translateText(String(msg ?? "")));
  window.confirm = (msg) => _origDialogs.confirm.call(window, translateText(String(msg ?? "")));
  window.prompt = (msg, def) => _origDialogs.prompt.call(window, translateText(String(msg ?? "")), def);
}

function _stop() {
  _observer?.disconnect();
  _observer = null;
  _exact = null;
  if (_origDialogs) {
    Object.assign(window, _origDialogs);
    _origDialogs = null;
  }
}

/**
 * Activa la traducción de la pantalla para `locale` con `translations`
 * (el dict plano del SDK). Con "es" no hace nada: la app ya está en español.
 */
export function applyScreenLanguage(locale, translations) {
  document.documentElement.lang = locale || "es";
  if (!locale || locale === "es") {
    _stop();
    return;
  }
  _build(translations);
  if (!_exact.size && !_patterns.length) return;
  _patchDialogs();
  _walk(document.body);
  document.title = translateText(document.title);
  if (_observer) return;
  _observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "characterData") _translateTextNode(m.target);
      else if (m.type === "attributes") _translateAttrs(m.target);
      else m.addedNodes.forEach((n) => _walk(n));
    }
  });
  _observer.observe(document.body, {
    subtree: true, childList: true, characterData: true,
    attributes: true, attributeFilter: [...ATTRS, "value"]
  });
}
