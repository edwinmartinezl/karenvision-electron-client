import { applyScreenLanguage } from "./i18n-dom.js";
import { LOCAL_TRANSLATIONS } from "./i18n-local.js";

// Respaldo propio: lo que manda el equipo gana, salvo los nombres de módulos y comandos,
// que van con la lista de comandos de este cliente y por eso mandan los del cliente.
function _conRespaldo(locale, remote) {
  const local = LOCAL_TRANSLATIONS[locale] || {};
  const propios = {};
  for (const k of Object.keys(local)) {
    if (k.startsWith("UI.COMMANDS.CMD.") || k.startsWith("UI.COMMANDS.MODULE.")) propios[k] = local[k];
  }
  return { ...local, ...(remote || {}), ...propios };
}

const DEFAULT_LOCALE = "es";
// Último idioma aplicado: la pantalla de acceso (todavía sin sesión, sin poder
// preguntarle al SDK) se muestra en ese idioma.
const LAST_LOCALE_KEY = "kv.lastLocale";

function _rememberLocale(locale) {
  try { window.localStorage.setItem(LAST_LOCALE_KEY, locale); } catch (_) { /* sin almacenamiento */ }
}

function _lastLocale() {
  try { return window.localStorage.getItem(LAST_LOCALE_KEY) || DEFAULT_LOCALE; } catch (_) { return DEFAULT_LOCALE; }
}

let _locale = DEFAULT_LOCALE;
let _translations = {};
let _loaded = false;

export function getLocale() {
  return _locale;
}

export function isTranslationsLoaded() {
  return _loaded;
}

export function t(key, fallback, vars) {
  if (!key) return fallback || "";
  const value = _translations[key];
  const text = typeof value === "string" ? value : (typeof fallback === "string" ? fallback : `[${key}]`);
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}

/**
 * Carga las traducciones de `locale`: intenta el backend primero (no
 * necesita sesión) y si falla (sin red) cae al cache local en disco.
 * Devuelve `{ ok, source }` — source: "network" | "cache" | "none".
 */
export async function loadTranslations(locale) {
  const target = locale || _locale || DEFAULT_LOCALE;

  try {
    const resp = await window.kvClient?.i18nFetch?.({ what: "translations", locale: target });
    if (resp?.ok && resp.data?.translations) {
      _translations = _conRespaldo(target, resp.data.translations);
      _locale = target;
      _loaded = true;
      window.kvClient?.i18nWriteCache?.(target, resp.data.translations);
      _rememberLocale(target);
      applyScreenLanguage(target, _translations);
      return { ok: true, source: "network" };
    }
  } catch (_) {
    // sigue al fallback de disco
  }

  try {
    const cached = await window.kvClient?.i18nReadCache?.(target);
    if (cached?.ok && cached.translations) {
      _translations = _conRespaldo(target, cached.translations);
      _locale = target;
      _loaded = true;
      applyScreenLanguage(target, _translations);
      return { ok: true, source: "cache" };
    }
  } catch (_) {
    // sin cache tampoco — se queda en modo fallback inline
  }

  return { ok: false, source: "none" };
}

/**
 * Llamado al arrancar la app y otra vez al iniciar sesión: le pregunta el
 * idioma activo al SDK (sin red usa el último aplicado) y carga sus
 * traducciones, best-effort. No bloquea el primer
 * render — mientras tanto, cada `t()` usa su fallback inline.
 */
export async function bootstrapTranslations() {
  let active = _lastLocale();
  try {
    const statusResp = await window.kvClient?.i18nFetch?.({ what: "status" });
    if (statusResp?.ok && statusResp.data?.locale) {
      active = statusResp.data.locale;
    }
  } catch (_) {
    // sin sesión todavía / sin red — se intenta con el default
  }
  return loadTranslations(active);
}
