// Equipos DVR/NVR (módulo nvr_conector) — lista de equipos, agregar equipo y canales del equipo.
// Habla solo con la API /nvr/... (la clave del equipo viaja una vez al agregarlo y nunca se vuelve a mostrar).
// Si el módulo está apagado, la app oculta esta pantalla (ver app-controller: consulta /nvr/module/status).

function esc(v) {
  return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const STATE = {
  con_video: ["Con video", "nv-ok"],
  sin_senal: ["Sin señal", "nv-warn"],
  congelado: ["Congelado", "nv-warn"],
  error: ["Error", "nv-err"],
};
const STEP_TXT = {
  validando: "Validando los datos", conectando: "Conectando con el equipo", sondeando: "Probando el acceso y las credenciales",
  guardado: "Equipo guardado", creando_canal: "Creando el canal", creando_unidad: "Creando el servicio de grabación",
  iniciando_grabacion: "Iniciando la grabación", grabando: "Esperando el primer segmento",
};

export class NvrPanel {
  constructor(mountEl, api) {
    this.mountEl = mountEl;
    this.api = api;
    this.rootEl = null;
    this._device = null;
    this._timer = null;
    this._busy = false;
  }

  mount() {
    const root = document.createElement("div");
    root.className = "cm-root nv-root";
    root.innerHTML = `
      <div class="cm-topbar">
        <nav class="cm-tabs"><button class="cm-tab active" id="nv-title">Equipos DVR/NVR</button></nav>
        <div class="cm-topbar-actions">
          <button class="cm-btn-ghost" id="nv-back" style="display:none">← Equipos</button>
          <button class="cm-btn-primary" id="nv-add">+ Agregar equipo</button>
          <button class="cm-btn-ghost" id="nv-refresh" title="Actualizar">↺</button>
        </div>
      </div>
      <div class="cm-body"><div class="cm-panel" id="nv-body"><div class="cm-empty">Cargando…</div></div></div>
      <div class="cm-overlay cm-hidden" id="nv-overlay"><div class="cm-modal" id="nv-modal"></div></div>`;
    this.mountEl.appendChild(root);
    this.rootEl = root;
    root.querySelector("#nv-add").addEventListener("click", () => this._openAdd());
    root.querySelector("#nv-back").addEventListener("click", () => this._showDevices());
    root.querySelector("#nv-refresh").addEventListener("click", () => (this._device ? this._showDevice(this._device) : this._showDevices()));
    root.querySelector("#nv-overlay").addEventListener("click", (e) => { if (e.target.id === "nv-overlay" && !this._busy) this._closeModal(); });
    this._showDevices();
  }

  destroy() {
    if (this._timer) clearTimeout(this._timer);
    this.rootEl?.remove();
    this.rootEl = null;
  }

  _$(sel) { return this.rootEl.querySelector(sel); }

  _err(res) {
    const d = res?.data || {};
    return d.message || d.detail || d.error || `Error ${res?.status ?? ""}`;
  }

  // ─── lista de equipos ──────────────────────────────────────────────────────

  async _showDevices() {
    this._device = null;
    this._$("#nv-back").style.display = "none";
    this._$("#nv-add").style.display = "";
    this._$("#nv-title").textContent = "Equipos DVR/NVR";
    const body = this._$("#nv-body");
    body.innerHTML = '<div class="cm-empty">Cargando…</div>';
    let res;
    try { res = await this.api({ method: "GET", path: "/nvr/device/list" }); }
    catch (e) { body.innerHTML = `<div class="cm-empty cm-err">${esc(e.message)}</div>`; return; }
    if (!res.ok) { body.innerHTML = `<div class="cm-empty cm-err">${esc(this._err(res))}</div>`; return; }
    const devices = res.data?.devices || [];
    if (!devices.length) {
      body.innerHTML = `<div class="cm-empty">Todavía no hay equipos. Pulsa <b>+ Agregar equipo</b> para conectar un DVR o NVR.</div>`;
      return;
    }
    body.innerHTML = `<div class="cm-table-wrap"><table class="cm-table nv-table">
      <thead><tr><th>Nombre</th><th>Marca</th><th>IP</th><th>Canales activos</th><th>Último sondeo</th><th></th></tr></thead>
      <tbody>${devices.map((d) => `<tr data-id="${esc(d.id)}" class="nv-row">
        <td><b data-no-i18n>${esc(d.name)}</b></td><td><span class="cm-badge cm-brand">${esc(d.brand)}</span></td>
        <td>${esc(d.ip)}:${esc(d.port)}</td><td>${esc(d.active_channels)}</td>
        <td>${esc(d.runtime?.last_probe_at ? new Date(d.runtime.last_probe_at).toLocaleString("es") : "—")}</td>
        <td><button class="cm-btn-secondary nv-open" data-id="${esc(d.id)}">Canales</button></td></tr>`).join("")}</tbody></table></div>`;
    body.querySelectorAll(".nv-open").forEach((b) => b.addEventListener("click", () => this._showDevice(devices.find((d) => d.id === b.dataset.id))));
    body.querySelectorAll(".nv-row").forEach((r) => r.addEventListener("dblclick", () => this._showDevice(devices.find((d) => d.id === r.dataset.id))));
  }

  // ─── trabajos con progreso ─────────────────────────────────────────────────

  async _runJob(path, body, onEvent) {
    const start = await this.api({ method: "POST", path, body: { ...body, background: true } });
    if (!start.ok) return { ok: false, error: this._err(start), data: start.data };
    const jobId = start.data?.job_id;
    for (;;) {
      await new Promise((r) => { this._timer = setTimeout(r, 700); });
      if (!this.rootEl) return { ok: false, error: "cerrado" };
      const st = await this.api({ method: "GET", path: `/nvr/job/${jobId}` });
      if (!st.ok) return { ok: false, error: this._err(st) };
      onEvent?.(st.data);
      if (st.data.state === "terminado") return { ok: true, data: st.data.result };
      if (st.data.state === "fallo") return { ok: false, error: st.data.error?.message || "Falló", data: st.data.error };
    }
  }

  // ─── agregar equipo ────────────────────────────────────────────────────────

  _openModal(html) {
    this._$("#nv-modal").innerHTML = html;
    this._$("#nv-overlay").classList.remove("cm-hidden");
    return this._$("#nv-modal");
  }
  _closeModal() { this._$("#nv-overlay").classList.add("cm-hidden"); }

  async _openAdd() {
    let brands = [];
    try {
      const res = await this.api({ method: "GET", path: "/nvr/brands" });
      brands = res.ok ? res.data?.brands || [] : [];
    } catch (_) {}
    const opts = brands.map((b) => `<option value="${esc(b.id)}" data-port="${esc(b.default_port)}">${esc(b.name)}</option>`).join("");
    const modal = this._openModal(`
      <div class="cm-modal-header"><span class="cm-modal-title">Agregar equipo</span>
        <button class="cm-modal-close" id="nv-f-x">✕</button></div>
      <div class="cm-modal-body">
        <div class="cm-form-grid">
          <div class="cm-field"><label>Marca</label><select id="nv-f-brand">${opts}</select></div>
          <div class="cm-field"><label>Puerto de video <span class="cm-muted">(opcional)</span></label><input id="nv-f-port" type="number" placeholder="554"></div>
          <div class="cm-field cm-field-wide"><label>Dirección del equipo</label><input id="nv-f-ip" placeholder="192.168.1.64" autocomplete="off"></div>
          <div class="cm-field"><label>Usuario</label><input id="nv-f-user" value="admin" autocomplete="off"></div>
          <div class="cm-field"><label>Contraseña</label><input id="nv-f-pass" type="password" placeholder="••••••" autocomplete="off"></div>
          <div class="cm-field cm-field-wide"><label>Nombre <span class="cm-muted">(opcional)</span></label><input id="nv-f-name" placeholder="Ej: DVR de la tienda" maxlength="80"></div>
        </div>
        <div class="nv-progress" id="nv-add-progress"></div>
        <div class="cm-modal-hint">Se prueba la conexión y las credenciales antes de guardar. La clave se guarda de forma segura y no se vuelve a mostrar.</div>
      </div>
      <div class="cm-modal-footer"><button class="cm-btn-ghost" id="nv-f-cancel">Cancelar</button>
        <button class="cm-btn-primary" id="nv-f-save">Conectar y guardar</button></div>`);
    modal.querySelector("#nv-f-x").addEventListener("click", () => { if (!this._busy) this._closeModal(); });
    modal.querySelector("#nv-f-cancel").addEventListener("click", () => { if (!this._busy) this._closeModal(); });
    modal.querySelector("#nv-f-save").addEventListener("click", async () => {
      const g = (id) => modal.querySelector(id).value.trim();
      const prog = modal.querySelector("#nv-add-progress");
      if (!g("#nv-f-ip")) { prog.innerHTML = '<div class="nv-line nv-err">La IP es obligatoria.</div>'; return; }
      if (!modal.querySelector("#nv-f-pass").value) { prog.innerHTML = '<div class="nv-line nv-err">La clave es obligatoria.</div>'; return; }
      const save = modal.querySelector("#nv-f-save");
      save.disabled = true; this._busy = true;
      prog.innerHTML = '<div class="nv-line">Conectando…</div>';
      const body = { brand: g("#nv-f-brand"), ip: g("#nv-f-ip"), user: g("#nv-f-user") || "admin", password: modal.querySelector("#nv-f-pass").value };
      if (g("#nv-f-port")) body.port = parseInt(g("#nv-f-port"), 10);
      if (g("#nv-f-name")) body.name = g("#nv-f-name");
      const out = await this._runJob("/nvr/device/add", body, (job) => {
        const evs = job.events || [];
        prog.innerHTML = evs.map((e, i) => (i < evs.length - 1 || job.state === "terminado")
          ? `<div class="nv-line nv-ok">✓ ${esc(STEP_TXT[e.step] || e.message || e.step)}</div>`
          : `<div class="nv-line">• ${esc(STEP_TXT[e.step] || e.message || e.step)}…</div>`).join("");
      });
      this._busy = false;
      modal.querySelector("#nv-f-pass").value = "";
      if (!out.ok) {
        prog.innerHTML += `<div class="nv-line nv-err">✘ ${esc(out.error)}</div>`;
        save.disabled = false;
        return;
      }
      prog.innerHTML += '<div class="nv-line nv-ok">✓ Equipo guardado. Ahora sondea sus entradas.</div>';
      setTimeout(() => { this._closeModal(); this._showDevice(out.data.device); }, 900);
    });
  }

  // ─── canales del equipo ────────────────────────────────────────────────────

  async _showDevice(device) {
    this._device = device;
    this._$("#nv-back").style.display = "";
    this._$("#nv-add").style.display = "none";
    this._$("#nv-title").textContent = `${device.name} — ${device.ip}`;
    const body = this._$("#nv-body");
    body.innerHTML = '<div class="cm-empty">Cargando…</div>';
    let res;
    try { res = await this.api({ method: "GET", path: `/nvr/device/${device.id}/channels`, query: { thumbnails: "true" } }); }
    catch (e) { body.innerHTML = `<div class="cm-empty cm-err">${esc(e.message)}</div>`; return; }
    if (!res.ok) { body.innerHTML = `<div class="cm-empty cm-err">${esc(this._err(res))}</div>`; return; }
    this._renderChannels(res.data);
  }

  _renderChannels(data) {
    const body = this._$("#nv-body");
    const rows = data.channels || [];
    const lic = data.license || {};
    const licTxt = `Licencia: ${lic.channels_in_use ?? 0} canal${lic.channels_in_use === 1 ? "" : "es"} en uso` +
      (lic.limit != null ? ` de ${lic.limit}` : "");
    const table = rows.length ? `<div class="cm-table-wrap nv-scroll"><table class="cm-table nv-table">
      <thead><tr><th></th><th>Imagen</th><th>Entrada</th><th>Estado</th><th>Canal en KarenVision</th><th></th></tr></thead><tbody>
      ${rows.map((r) => {
        const st = STATE[r.state] || ["Sin sondear", "nv-muted"];
        const warn = r.state === "sin_senal" || r.state === "congelado";
        const check = r.active ? "" : `<input type="checkbox" class="nv-chk" data-entry="${r.entry}" ${r.state === "con_video" ? "checked" : ""}>`;
        return `<tr class="nv-row">
          <td>${check}</td>
          <td>${r.thumbnail ? `<img class="nv-thumb" src="${r.thumbnail}" alt="Entrada ${r.entry}">` : '<div class="nv-thumb nv-thumb-empty">—</div>'}</td>
          <td><b>${r.entry}</b></td>
          <td><span class="nv-state ${st[1]}">${st[0]}</span>${r.pending ? `<div class="nv-sub">${esc(r.pending)}</div>` : ""}
            ${warn && !r.active ? '<div class="nv-sub nv-warn">⚠ Se puede activar, pero no hay imagen útil.</div>' : ""}</td>
          <td>${r.active ? `<span class="nv-state nv-ok">Activo · canal ${r.channel}</span>` : "—"}</td>
          <td>${r.active ? `<button class="cm-btn-ghost nv-off" data-entry="${r.entry}">Desactivar</button>` : ""}</td></tr>`;
      }).join("")}</tbody></table></div>` :
      `<div class="cm-empty">Aún no se han sondeado las entradas de este equipo. Pulsa <b>Sondear entradas</b>.</div>`;
    body.innerHTML = `
      <div class="nv-toolbar">
        <button class="cm-btn-secondary" id="nv-probe">Sondear entradas</button>
        <label class="nv-inline">Explorar <input id="nv-entries" type="number" min="1" max="256" placeholder="16"> entradas</label>
        <span class="nv-spacer"></span>
        <span class="nv-lic" id="nv-lic">${esc(licTxt)}</span>
        <button class="cm-btn-primary" id="nv-enable" ${rows.some((r) => !r.active) ? "" : "disabled"}>Activar seleccionados</button>
      </div>
      <div class="nv-progress" id="nv-prog"></div>${table}`;
    body.querySelector("#nv-probe").addEventListener("click", () => this._probe());
    body.querySelector("#nv-enable").addEventListener("click", () => this._enable());
    body.querySelectorAll(".nv-off").forEach((b) => b.addEventListener("click", () => this._disable(parseInt(b.dataset.entry, 10))));
  }

  _lock(on) {
    this._busy = on;
    this._$("#nv-probe")?.toggleAttribute("disabled", on);
    this._$("#nv-enable")?.toggleAttribute("disabled", on);
  }

  async _probe() {
    const prog = this._$("#nv-prog");
    const n = parseInt(this._$("#nv-entries").value, 10);
    this._lock(true);
    prog.innerHTML = '<div class="nv-line">Sondeando las entradas por contenido…</div>';
    const out = await this._runJob(`/nvr/device/${this._device.id}/probe`, Number.isFinite(n) ? { entries: n } : {}, (job) => {
      const ev = (job.events || []).slice(-1)[0];
      if (ev?.total) {
        const pct = Math.round((100 * ev.done) / ev.total);
        prog.innerHTML = `<div class="nv-line">Entrada ${ev.done} de ${ev.total}</div><div class="nv-bar"><div style="width:${pct}%"></div></div>`;
      }
    });
    this._lock(false);
    if (!out.ok) { prog.innerHTML = `<div class="nv-line nv-err">✘ ${esc(out.error)}</div>`; return; }
    const c = out.data.counts || {};
    this._showDevice(this._device).then(() => {
      this._$("#nv-prog").innerHTML = `<div class="nv-line nv-ok">✓ Sondeo terminado: ${c.con_video || 0} con video, ${c.sin_senal || 0} sin señal, ${c.congelado || 0} congeladas, ${c.error || 0} con error.</div>`;
    });
  }

  async _enable() {
    const picks = [...this._rootEl().querySelectorAll(".nv-chk:checked")].map((c) => c.dataset.entry);
    const prog = this._$("#nv-prog");
    if (!picks.length) { prog.innerHTML = '<div class="nv-line nv-err">Marca al menos una entrada.</div>'; return; }
    this._lock(true);
    prog.innerHTML = '<div class="nv-line">Activando…</div>';
    const out = await this._runJob(`/nvr/device/${this._device.id}/channels/enable`, { channels: picks.join(",") }, (job) => {
      const ev = (job.events || []).slice(-1)[0];
      if (ev) prog.innerHTML = `<div class="nv-line">Entrada ${esc(ev.entry)} (${esc(ev.n)} de ${esc(ev.of)}): ${esc(STEP_TXT[ev.step] || ev.message || ev.step)}…</div>`;
    });
    this._lock(false);
    if (!out.ok) { prog.innerHTML = `<div class="nv-line nv-err">✘ ${esc(out.error)}</div>`; return; }
    const r = out.data;
    const lines = [`<div class="nv-line nv-ok">✓ Activadas ${r.ok}; con error ${r.failed}. Graban de inmediato.</div>`]
      .concat((r.errors || []).map((e) => `<div class="nv-line nv-err">✘ Entrada ${e.entry}: ${esc(e.message)}</div>`));
    await this._showDevice(this._device);
    this._$("#nv-prog").innerHTML = lines.join("");
  }

  async _disable(entry) {
    this._lock(true);
    const res = await this.api({ method: "POST", path: `/nvr/device/${this._device.id}/channels/disable`, body: { channels: String(entry) } });
    this._lock(false);
    await this._showDevice(this._device);
    this._$("#nv-prog").innerHTML = res.ok
      ? `<div class="nv-line nv-ok">✓ Entrada ${entry} desactivada. Sus grabaciones se conservan.</div>`
      : `<div class="nv-line nv-err">✘ ${esc(this._err(res))}</div>`;
  }

  _rootEl() { return this.rootEl; }
}
