// Telegram — conectar el bot e invitar personas, por tareas. Mismos endpoints /cmd/telegram/... del NVR.
import { esc, statusCard, resultCard, button, progressBar, confirmar, pedirClave, formDialog, espera } from "../common/kv-ui.js";

const NIVELES = [
  { value: "viewer", label: "Solo consulta", desc: "Puede ver cámaras y clips, sin cambiar nada." },
  { value: "technician", label: "Técnico", desc: "Puede consultar y operar el sistema." },
  { value: "owner", label: "Dueño", desc: "Control total." },
];
const NOMBRE_NIVEL = Object.fromEntries(NIVELES.map((n) => [n.value, n.label]));
const MINUTOS = [{ value: 10, label: "10 minutos" }, { value: 30, label: "30 minutos" }, { value: 60, label: "1 hora" }, { value: 1440, label: "1 día" }];
const ERRORES = {
  wrong_password: "La clave del equipo no es correcta.", password_incorrecta: "La clave del equipo no es correcta.",
  invalid_token: "Telegram no reconoce ese código del bot. Cópialo de nuevo desde BotFather.", token_invalido: "Telegram no reconoce ese código del bot. Cópialo de nuevo desde BotFather.",
  level_required: "No tienes permiso para hacer esto.",
};
const errTxt = (res) => ERRORES[res?.data?.error] || res?.data?.message || "No se pudo completar. Inténtalo de nuevo.";

export class TelegramPanel {
  constructor(mountEl, api) { this.mountEl = mountEl; this.api = api; this.rootEl = null; }
  mount() { this.rootEl = document.createElement("div"); this.rootEl.className = "lk-root"; this.mountEl.appendChild(this.rootEl); this.inicio(); }
  destroy() { this.rootEl?.remove(); this.rootEl = null; }

  _head(t, sub = "") { return `<div class="lk-head"><div><div class="lk-title">${esc(t)}</div>${sub ? `<div class="lk-sub">${esc(sub)}</div>` : ""}</div><div class="lk-head-btns"></div></div>`; }

  async inicio(aviso = null) {
    const r = this.rootEl; r.innerHTML = ""; r.appendChild(espera("Cargando…"));
    const [st, us] = await Promise.all([this.api({ method: "GET", path: "/cmd/telegram/bot/status" }), this.api({ method: "GET", path: "/cmd/telegram/users" })]).catch(() => [null, null]);
    if (!this.rootEl) return;
    r.innerHTML = this._head("Telegram", "Recibe avisos y consulta tus cámaras desde el celular, hablando con tu propio bot.");
    if (!st?.ok) { r.appendChild(resultCard({ ok: false, title: "No pudimos ver el estado de Telegram", text: "Revisa que el equipo esté encendido y conectado.", next: [{ label: "Reintentar", kind: "primary", onClick: () => this.inicio() }] })); return; }
    const s = st.data; this.estado = s;
    if (aviso) r.appendChild(aviso);
    if (!s.configured) {
      r.appendChild(statusCard({ icon: "✈️", title: "Telegram todavía no está conectado", text: "Conectarlo toma unos minutos: creas tu bot en Telegram y lo vinculas aquí.", actions: [{ label: "Conectar Telegram", kind: "primary", onClick: () => this.asistente() }] }));
      return;
    }
    const conectado = s.connected && s.enabled;
    r.appendChild(statusCard({ tone: conectado ? "ok" : "warn", icon: conectado ? "✅" : "⏸️", title: conectado ? `Telegram conectado${s.bot ? ` · ${s.bot}` : ""}` : (s.enabled ? "Telegram está activado pero sin conexión" : "Telegram está apagado"),
      text: conectado ? "Tus personas autorizadas ya pueden hablar con el bot." : (s.enabled ? "Revisa que el equipo tenga internet." : "Actívalo para recibir avisos y consultar cámaras."),
      actions: [{ label: s.enabled ? "Apagar" : "Activar", onClick: () => this.alternar(!s.enabled), kind: s.enabled ? "" : "primary" }, { label: "Cambiar el bot", onClick: () => this.asistente() }] }));
    const h = document.createElement("div"); h.className = "lk-head"; h.style.marginTop = "22px";
    h.innerHTML = `<div class="lk-title" style="font-size:17px">Personas con acceso</div><div class="lk-head-btns"></div>`;
    h.querySelector(".lk-head-btns").appendChild(button("＋ Invitar a una persona", () => this.invitar(), "primary")); r.appendChild(h);
    const users = us?.ok ? (us.data.users || []) : [];
    if (!users.length) r.appendChild(statusCard({ icon: "👤", title: "Aún no hay personas con acceso", text: "Invita a la primera: recibirá un código para escribirle al bot." }));
    users.forEach((u) => r.appendChild(this._persona(u)));
  }

  _persona(u) {
    const c = document.createElement("div"); c.className = "lk-card";
    c.innerHTML = `<div class="lk-card-top"><span class="lk-cam">👤 <span data-no-i18n>${esc(u.name || "Sin nombre")}</span></span><span class="lk-badge off">${esc(NOMBRE_NIVEL[u.level] || u.level)}</span></div>
      <label class="lk-switch" style="margin:0"><input type="checkbox" ${u.alerts ? "checked" : ""}><span>Recibe avisos de alertas</span></label><div class="lk-actions"></div>`;
    c.querySelector("input").addEventListener("change", async (e) => {
      const password = await pedirClave({ title: "Cambiar avisos" }); if (!password) { e.target.checked = !e.target.checked; return; }
      const res = await this.api({ method: "POST", path: "/cmd/telegram/users/alerts", body: { user: String(u.id), enable: e.target.checked, password } });
      this.inicio(res.ok ? null : resultCard({ ok: false, title: "No se pudo cambiar", text: errTxt(res) }));
    });
    const a = c.querySelector(".lk-actions");
    a.appendChild(button("Cambiar permisos", () => this.nivel(u)));
    a.appendChild(button("Quitar acceso", () => this.quitar(u), "danger-o"));
    return c;
  }

  async alternar(encender) {
    const password = await pedirClave({ title: encender ? "Activar Telegram" : "Apagar Telegram" }); if (!password) return;
    const res = await this.api({ method: "POST", path: `/cmd/telegram/bot/${encender ? "enable" : "disable"}`, body: { password } });
    this.inicio(resultCard({ ok: res.ok, title: res.ok ? (encender ? "Telegram activado" : "Telegram apagado") : "No se pudo cambiar", text: res.ok ? "" : errTxt(res) }));
  }

  async nivel(u) {
    const v = await formDialog({ title: `Permisos de ${u.name || "esta persona"}`, fields: [{ key: "level", label: "¿Qué puede hacer?", type: "select", value: u.level, options: NIVELES.map((n) => ({ value: n.value, label: `${n.label} — ${n.desc}` })) }], ok: "Guardar" });
    if (!v) return;
    const password = await pedirClave({ title: "Confirma que eres tú" }); if (!password) return;
    const res = await this.api({ method: "POST", path: "/cmd/telegram/users/set-level", body: { user: String(u.id), level: v.level, password } });
    this.inicio(resultCard({ ok: res.ok, title: res.ok ? "Permisos actualizados" : "No se pudieron cambiar", text: res.ok ? "" : errTxt(res) }));
  }

  async quitar(u) {
    if (!(await confirmar({ title: `¿Quitar el acceso a ${u.name || "esta persona"}?`, text: "Dejará de poder usar el bot. Podrás invitarla de nuevo cuando quieras.", ok: "Sí, quitar acceso" }))) return;
    const password = await pedirClave({ title: "Confirma que eres tú" }); if (!password) return;
    const res = await this.api({ method: "POST", path: "/cmd/telegram/users/revoke", body: { user: String(u.id), password } });
    this.inicio(resultCard({ ok: res.ok, title: res.ok ? "Acceso quitado" : "No se pudo quitar", text: res.ok ? "" : errTxt(res) }));
  }

  async invitar() {
    const v = await formDialog({ title: "Invitar a una persona", text: "Le daremos un código de un solo uso para que se lo escriba al bot en Telegram.",
      fields: [{ key: "level", label: "¿Qué podrá hacer?", type: "select", value: "viewer", options: NIVELES.map((n) => ({ value: n.value, label: `${n.label} — ${n.desc}` })) },
        { key: "minutes", label: "¿Cuánto tiempo sirve el código?", type: "select", value: 30, options: MINUTOS }], ok: "Crear código" });
    if (!v) return;
    const password = await pedirClave({ title: "Confirma que eres tú" }); if (!password) return;
    const res = await this.api({ method: "POST", path: "/cmd/telegram/pair/create", body: { level: v.level, minutes: Number(v.minutes), password } });
    if (!res.ok) return this.inicio(resultCard({ ok: false, title: "No se pudo crear el código", text: errTxt(res) }));
    const cont = document.createElement("div");
    cont.appendChild(resultCard({ ok: true, title: "Código creado", text: `Sirve una sola vez y vence en ${NOMBRE_MIN(res.data.expires_in_minutes)}. Que la persona se lo escriba al bot en Telegram.` }));
    const box = document.createElement("div"); box.className = "lk-url"; box.innerHTML = `<div class="lk-k">Código de invitación</div><div class="lk-code">${esc(res.data.code)}</div>`; cont.appendChild(box);
    const a = document.createElement("div"); a.className = "lk-actions";
    a.appendChild(button("Copiar código", async (e) => { await navigator.clipboard?.writeText(res.data.code); e.target.textContent = "✓ Copiado"; }, "primary"));
    a.appendChild(button("Listo", () => this.inicio())); cont.appendChild(a);
    this.rootEl.innerHTML = this._head("Telegram"); this.rootEl.appendChild(cont);
  }

  // ── Asistente: crear bot → pegar código → listo ──────────────
  asistente() {
    const r = this.rootEl; this.tok = "";
    const paso = (n) => {
      r.innerHTML = this._head("Conectar Telegram"); r.appendChild(progressBar(n, 3, ["Crear el bot", "Pegar el código", "Listo"]));
      const b = document.createElement("div"); b.className = "lk-step"; r.appendChild(b);
      const nav = document.createElement("div"); nav.className = "lk-nav"; r.appendChild(nav); return { b, nav };
    };
    const p1 = () => {
      const { b, nav } = paso(1);
      b.innerHTML = `<h3>Crea tu bot en Telegram</h3><ol class="tg-pasos"><li>Abre Telegram y busca a <b>BotFather</b> (o pulsa el botón de abajo).</li><li>Escríbele <b>/newbot</b>.</li><li>Ponle un nombre y un usuario que termine en «bot».</li><li>BotFather te dará un <b>código largo</b>. Cópialo: lo pegarás en el siguiente paso.</li></ol>`;
      b.appendChild(button("Abrir BotFather", () => window.open("https://t.me/BotFather")));
      nav.appendChild(button("‹ Cancelar", () => this.inicio())); nav.appendChild(button("Ya lo tengo ›", p2, "primary"));
    };
    const p2 = () => {
      const { b, nav } = paso(2);
      b.innerHTML = `<h3>Pega el código de tu bot</h3><p class="lk-sub">Es el código largo que te dio BotFather.</p><div class="kvu-form" style="max-width:480px;margin-top:12px"><input class="kvu-input" id="tg-tok" type="password" autocomplete="off" placeholder="Pega aquí el código" value="${esc(this.tok)}"></div><div class="kvu-err-line" id="tg-err"></div>`;
      nav.appendChild(button("‹ Atrás", p1));
      nav.appendChild(button("Conectar", async () => {
        this.tok = b.querySelector("#tg-tok").value.trim();
        if (this.tok.length < 20) { b.querySelector("#tg-err").textContent = "Pega el código completo que te dio BotFather."; return; }
        const password = await pedirClave({ title: "Confirma que eres tú", text: "Escribe la clave del equipo para conectar el bot." }); if (!password) return;
        r.innerHTML = this._head("Conectar Telegram"); r.appendChild(espera("Conectando con Telegram…"));
        const res = await this.api({ method: "POST", path: "/cmd/telegram/bot/set", body: { token: this.tok, password } });
        if (!res.ok) { p2(); r.querySelector(".lk-step").prepend(resultCard({ ok: false, title: "No pudimos conectar el bot", text: errTxt(res) })); return; }
        const en = await this.api({ method: "POST", path: "/cmd/telegram/bot/enable", body: { password } });
        r.innerHTML = this._head("Conectar Telegram");
        r.appendChild(resultCard({ ok: en.ok, title: en.ok ? "¡Telegram conectado!" : "El bot quedó guardado, pero no se pudo activar", text: en.ok ? "Ahora invita a la primera persona para que pueda hablar con el bot." : errTxt(en),
          next: [{ label: "Invitar a una persona", kind: "primary", onClick: () => this.invitar() }, { label: "Ir a Telegram", onClick: () => this.inicio() }] }));
      }, "primary"));
      setTimeout(() => b.querySelector("#tg-tok")?.focus(), 50);
    };
    p1();
  }
}
const NOMBRE_MIN = (m) => (m >= 1440 ? "1 día" : m >= 60 ? `${Math.round(m / 60)} h` : `${m} min`);
