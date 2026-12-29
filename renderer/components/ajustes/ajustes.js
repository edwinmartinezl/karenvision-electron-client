// Ajustes del sistema — estado, avisos, actualizaciones y zona horaria, sin comandos.
import { esc, statusCard, resultCard, button, pedirClave, confirmar, espera } from "../common/kv-ui.js";

const ERR = { clave_incorrecta: "La clave del equipo no es correcta.", wrong_password: "La clave del equipo no es correcta.", solo_dueno: "Solo la persona dueña del equipo puede hacer esto." };
const errTxt = (res) => ERR[res?.data?.error] || res?.data?.message || "No se pudo completar. Inténtalo de nuevo.";

export class AjustesPanel {
  constructor(mountEl, api) { this.mountEl = mountEl; this.api = api; this.rootEl = null; }
  mount() { this.rootEl = document.createElement("div"); this.rootEl.className = "lk-root"; this.mountEl.appendChild(this.rootEl); this.cargar(); }
  destroy() { this.rootEl?.remove(); this.rootEl = null; }

  _sec(titulo, sub = "") { const d = document.createElement("div"); d.className = "aj-sec"; d.innerHTML = `<div class="aj-sec-t">${esc(titulo)}</div>${sub ? `<div class="lk-sub">${esc(sub)}</div>` : ""}`; return d; }

  async cargar(aviso = null) {
    const r = this.rootEl; r.innerHTML = ""; r.appendChild(espera("Cargando…"));
    const [h, v, al] = await Promise.all([this.api({ method: "GET", path: "/health" }), this.api({ method: "GET", path: "/version" }), this.api({ method: "GET", path: "/cmd/health/alerts?state=open" })]).catch(() => [null, null, null]);
    if (!this.rootEl) return;
    r.innerHTML = `<div class="lk-head"><div><div class="lk-title">Ajustes del sistema</div><div class="lk-sub">El estado del equipo, sus avisos, las actualizaciones y la hora.</div></div></div>`;
    if (aviso) r.appendChild(aviso);
    // Estado
    const s = this._sec("Estado"); const ok = !!h?.ok;
    s.appendChild(statusCard({ tone: ok ? "ok" : "err", icon: ok ? "✅" : "⚠️", title: ok ? "El sistema funciona correctamente" : "No pudimos comprobar el estado del sistema", text: v?.data?.version ? `Versión instalada: ${v.data.version}` : "" }));
    r.appendChild(s);
    // Avisos
    const avs = al?.ok ? (al.data.alerts || []) : [];
    const a = this._sec("Avisos del sistema");
    if (!avs.length) a.appendChild(statusCard({ icon: "🔔", title: "No hay avisos pendientes", text: "Todo está en orden." }));
    avs.forEach((x) => a.appendChild(statusCard({ tone: "warn", icon: "⚠️", title: x.message || x.title || x.summary || x.rule || "Aviso del sistema", text: x.detail || "",
      actions: [{ label: "Ya lo vi", onClick: async () => { const res = await this.api({ method: "POST", path: "/cmd/health/alerts/ack", body: { id: String(x.id) } }); this.cargar(res.ok ? null : resultCard({ ok: false, title: "No se pudo marcar", text: errTxt(res) })); } }] })));
    if (avs.length > 1) a.appendChild(button("Marcar todos como vistos", async () => { const res = await this.api({ method: "POST", path: "/cmd/health/alerts/ack", body: { all: true } }); this.cargar(res.ok ? null : resultCard({ ok: false, title: "No se pudo marcar", text: errTxt(res) })); }));
    r.appendChild(a);
    // Actualizaciones
    const u = this._sec("Actualizaciones", "Busca si hay una versión nueva del sistema."); const ub = document.createElement("div"); u.appendChild(ub);
    ub.appendChild(button("Buscar actualizaciones", () => this.buscarActualizacion(ub), "primary")); r.appendChild(u);
    // Zona horaria
    const z = this._sec("Zona horaria", "Define la hora que usa el sistema para grabar y mostrar los videos.");
    z.insertAdjacentHTML("beforeend", `<div class="kvu-form" style="max-width:420px;margin-top:10px"><input class="kvu-input" id="aj-filtro" placeholder="Escribe tu ciudad o país (ej: Bogota)"><select class="kvu-input" id="aj-zona" size="1"><option value="">Escribe arriba para buscar…</option></select></div>`);
    const filtro = z.querySelector("#aj-filtro"), sel = z.querySelector("#aj-zona"); let t;
    filtro.addEventListener("input", () => { clearTimeout(t); t = setTimeout(async () => {
      const f = filtro.value.trim(); if (f.length < 2) return;
      const res = await this.api({ method: "GET", path: `/timezone/list?filter=${encodeURIComponent(f)}` });
      const zs = res.ok ? (res.data.zonas || []).slice(0, 80) : [];
      sel.innerHTML = zs.length ? zs.map((x) => `<option value="${esc(x.zona)}">${esc(x.zona)} (${esc(x.desfase || "")})</option>`).join("") : `<option value="">No encontramos esa zona</option>`; }, 300); });
    z.appendChild(button("Cambiar zona horaria", async () => {
      if (!sel.value) return;
      if (!(await confirmar({ title: "¿Cambiar la zona horaria?", text: `El sistema usará la hora de ${sel.value}. Los videos ya grabados no cambian.`, ok: "Sí, cambiar", danger: false }))) return;
      const password = await pedirClave({ title: "Confirma que eres tú" }); if (!password) return;
      const res = await this.api({ method: "POST", path: "/timezone/config/set", body: { zona: sel.value, password } });
      this.cargar(resultCard({ ok: res.ok, title: res.ok ? "Zona horaria actualizada" : "No se pudo cambiar", text: res.ok ? "" : errTxt(res) }));
    }, "primary"));
    r.appendChild(z);
  }

  async buscarActualizacion(host) {
    host.innerHTML = ""; host.appendChild(espera("Buscando actualizaciones…"));
    const res = await this.api({ method: "GET", path: "/update/check" });
    host.innerHTML = "";
    if (!res.ok) { host.appendChild(resultCard({ ok: false, title: "No pudimos buscar actualizaciones", text: errTxt(res), next: [{ label: "Reintentar", onClick: () => this.buscarActualizacion(host) }] })); return; }
    const d = res.data;
    if (!d.hay_nueva) { host.appendChild(resultCard({ ok: true, title: "Estás al día", text: `Tienes la versión ${d.instalada}, que es la más reciente.` })); return; }
    host.appendChild(statusCard({ tone: "warn", icon: "⬆️", title: `Hay una versión nueva: ${d.disponible}`, text: `Tienes la ${d.instalada}. Al actualizar, el sistema se reiniciará un momento y las grabaciones se retoman solas.`,
      actions: [{ label: "Actualizar ahora", kind: "primary", onClick: async () => {
        if (!(await confirmar({ title: "¿Actualizar ahora?", text: "El sistema se reiniciará durante unos minutos. Las cámaras dejarán de grabar mientras tanto.", ok: "Sí, actualizar", danger: false }))) return;
        const password = await pedirClave({ title: "Confirma que eres tú" }); if (!password) return;
        const r2 = await this.api({ method: "POST", path: "/update/apply", body: { version: d.disponible, password } });
        host.innerHTML = ""; host.appendChild(resultCard({ ok: r2.ok, title: r2.ok ? "Actualización en marcha" : "No se pudo actualizar", text: r2.ok ? "Puede tardar unos minutos. Vuelve a abrir la aplicación cuando termine." : errTxt(r2) })); } }] }));
  }
}
