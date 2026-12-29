// Licencia — estado (período de gracia, gracia vencida, licenciado), canales y licencias activas (se activan desde la nube).
// Habla solo con /license/... La cantidad de canales SIEMPRE sale de la licencia (nunca de este código).

function esc(v) {
  return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

import { statusCard, resultCard, button, espera } from "../common/kv-ui.js";

// Las licencias ya no se cargan a mano: se activan desde la nube. El texto del aviso se arma aquí según el modo.
export function avisoLicencia(st) {
  if (!st || st.modo === "licenciado") return "";
  if (st.modo === "gracia_vencida") return "El período de gracia terminó sin licencia: solo graba un canal y los demás quedan en solo vista. La licencia se activa desde la nube: revisa que el equipo esté registrado y con internet.";
  if (st.modo === "sin_licencia") return "No hay licencia base activa. Los canales que ya graban siguen grabando, pero no se pueden agregar canales nuevos. La licencia se activa desde la nube.";
  if (st.modo === "gracia") return "Período de gracia: la licencia se activa sola desde la nube cuando el equipo queda registrado.";
  return st.aviso || "";
}

const MODO_CLASS = { licenciado: "lc-ok", gracia: "lc-warn", gracia_vencida: "lc-err", sin_licencia: "lc-err" };

export class LicensePanel {
  constructor(mountEl, api, { onChanged } = {}) {
    this.mountEl = mountEl;
    this.api = api;
    this.onChanged = onChanged;
    this.rootEl = null;
  }

  mount() {
    const root = document.createElement("div");
    root.className = "lk-root";
    this.mountEl.appendChild(root);
    this.rootEl = root;
    this.load();
  }

  destroy() { this.rootEl?.remove(); this.rootEl = null; }

  async load() {
    const r = this.rootEl;
    r.innerHTML = "";
    r.appendChild(espera("Cargando…"));
    let res;
    try { res = await this.api({ method: "GET", path: "/license/status" }); } catch (e) { res = null; }
    if (!this.rootEl) return;
    r.innerHTML = "";
    if (!res?.ok) {
      r.appendChild(resultCard({ ok: false, title: "No pudimos ver tu licencia", text: "Revisa que el equipo esté encendido y conectado.", next: [{ label: "Reintentar", kind: "primary", onClick: () => this.load() }] }));
      return;
    }
    this.render(res.data);
  }

  render(st) {
    const r = this.rootEl;
    r.innerHTML = `<div class="lk-head"><div><div class="lk-title">Licencia</div><div class="lk-sub">Cuántas cámaras puede grabar este equipo. La licencia se activa sola desde la nube.</div></div><div class="lk-head-btns"></div></div>`;
    r.querySelector(".lk-head-btns").appendChild(button("↺ Actualizar", () => this.load()));
    const lic = st.modo === "licenciado";
    const aviso = avisoLicencia(st) || (lic ? st.aviso : "");
    const tono = lic ? "ok" : (st.modo === "gracia" ? "warn" : "err");
    const titulo = lic ? "Tu licencia está activa" : st.modo === "gracia" ? `Período de gracia${st.dias_restantes != null ? ` · ${st.dias_restantes} ${st.dias_restantes === 1 ? "día" : "días"} restantes` : ""}` : "Sin licencia activa";
    r.appendChild(statusCard({ tone: tono, icon: lic ? "✅" : st.modo === "gracia" ? "⏳" : "⚠️", title: titulo, text: aviso }));
    const g = document.createElement("div");
    g.className = "lk-grid lic-grid";
    const dato = (k, v, sub = "") => `<div class="lk-card lic-k"><span class="lk-k">${k}</span><span class="lic-v">${v}</span>${sub ? `<span class="lk-v lic-sub">${sub}</span>` : ""}</div>`;
    g.innerHTML = dato("Cámaras permitidas", esc(st.canales_licencia), lic ? `base ${esc(st.canales_base)} + sueltas ${esc(st.canales_sueltos)}` : "sin licencia")
      + dato("Cámaras en uso", esc(st.en_uso)) + dato("Cámaras disponibles", esc(st.disponibles))
      + (lic ? dato("Cliente", esc(st.cliente || "—"), esc(st.serial || "")) : "");
    r.appendChild(g);
    if (st.solo_vista?.length) r.appendChild(statusCard({ tone: "warn", icon: "👁️", title: "Algunas cámaras están en solo vista", text: `Graban: ${st.graban.join(", ")} · Solo vista: ${st.solo_vista.join(", ")}` }));
    const files = (st.archivos || []).filter((a) => a.estado === "valida");
    const h = document.createElement("div");
    h.className = "aj-sec";
    h.innerHTML = `<div class="aj-sec-t">Licencias activas</div>`;
    if (!files.length) h.appendChild(statusCard({ icon: "🔑", title: "Todavía no hay licencias activas", text: "Cuando se active una, aparecerá aquí." }));
    files.forEach((a) => h.appendChild(statusCard({ tone: "ok", icon: "🔑", title: `${a.tipo === "base" ? "Licencia base" : "Cámaras adicionales"} · ${a.canales ?? "—"} cámaras`, text: a.serial ? `Número: ${a.serial}` : "" })));
    r.appendChild(h);
  }
}
