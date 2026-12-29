import { formDialog, resultCard } from "../common/kv-ui.js";

const _esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const MEDIUM_LABEL = { local: "En este equipo", network: "En la red", cloud: "En la nube", unknown: "—" };
const MEDIUM_ICON  = { local: "🖥", network: "🌐", cloud: "☁", unknown: "?" };
const MEDIUM_CLASS = { local: "stor-med-local", network: "stor-med-network", cloud: "stor-med-cloud", unknown: "stor-med-unknown" };

function _fmt(bytes) {
  if (bytes == null) return "—";
  if (bytes >= 1e12) return (bytes / 1e12).toFixed(2) + " TB";
  if (bytes >= 1e9)  return (bytes / 1e9).toFixed(1)  + " GB";
  if (bytes >= 1e6)  return (bytes / 1e6).toFixed(0)  + " MB";
  return (bytes / 1e3).toFixed(0) + " KB";
}

function _pct(used, total) {
  if (!total || total === 0) return 0;
  return Math.min(100, Math.round((used / total) * 100));
}

function _barClass(pct) {
  if (pct >= 90) return "stor-bar-fill-crit";
  if (pct >= 70) return "stor-bar-fill-warn";
  return "stor-bar-fill-ok";
}

export class StoragePanel {
  constructor(mountEl, api) {
    this._el = mountEl;
    this._api = api;
    this._root = null;
    this._interval = null;
  }

  mount() {
    this._root = document.createElement("div");
    this._root.className = "stor-root";
    this._root.innerHTML = `
      <div class="stor-topbar">
        <div class="stor-title">Espacio de grabación</div>
        <button class="stor-refresh-btn" title="Actualizar">↺</button>
      </div>
      <div class="stor-body">
        <div class="stor-loading">Cargando datos…</div>
      </div>
    `;
    this._el.appendChild(this._root);
    this._root.querySelector(".stor-refresh-btn").addEventListener("click", () => this._load());
    this._load();
    this._interval = setInterval(() => this._load(), 30000);
  }

  destroy() {
    clearInterval(this._interval);
    this._root?.remove();
    this._root = null;
  }

  async _load() {
    const body = this._root?.querySelector(".stor-body");
    if (!body) return;

    const [usageResp, cameraResp] = await Promise.allSettled([
      this._api({ method: "GET", path: "/storage/usage" }),
      this._api({ method: "GET", path: "/camera/list" }),
    ]);

    const channels = usageResp.status === "fulfilled" && usageResp.value?.ok
      ? (usageResp.value.data?.channels || []) : [];
    const nvr = usageResp.status === "fulfilled" && usageResp.value?.ok
      ? usageResp.value.data?.nvr : null;
    const cameras = cameraResp.status === "fulfilled" && cameraResp.value?.ok
      ? (cameraResp.value.data || []) : [];

    const cameraByChannel = {};
    cameras.forEach(c => { if (c.channel != null) cameraByChannel[c.channel] = c; });

    body.innerHTML = "";

    if (channels.length === 0) {
      body.innerHTML = `<div class="stor-empty">Aún no hay cámaras grabando. Agrega una cámara y aquí verás cuánto espacio usa.</div>`;
      return;
    }

    // ── NVR total bar ──────────────────────────────────────────────
    if (nvr) {
      const nvrPct = _pct(nvr.used_bytes, nvr.assigned_bytes);
      const nvrEl = document.createElement("div");
      nvrEl.className = "stor-nvr-card";
      nvrEl.innerHTML = `
        <div class="stor-nvr-header">
          <span class="stor-nvr-label">Espacio total del sistema</span>
          <span class="stor-nvr-nums">
            <span class="stor-used">${_fmt(nvr.used_bytes)}</span>
            <span class="stor-sep"> / </span>
            <span class="stor-total">${_fmt(nvr.assigned_bytes)}</span>
            <span class="stor-pct-badge ${nvrPct >= 90 ? "stor-pct-crit" : nvrPct >= 70 ? "stor-pct-warn" : "stor-pct-ok"}">${nvrPct}%</span>
          </span>
        </div>
        <div class="stor-bar-track">
          <div class="stor-bar-fill ${_barClass(nvrPct)}" data-width="${nvrPct}"></div>
        </div>
        <div class="stor-nvr-free">Libre: <strong>${_fmt(nvr.free_bytes)}</strong></div>
      `;
      body.appendChild(nvrEl);
      // animate bar
      requestAnimationFrame(() => {
        const fill = nvrEl.querySelector(".stor-bar-fill");
        if (fill) fill.style.width = fill.dataset.width + "%";
      });
    }

    // ── Per-channel cards ──────────────────────────────────────────
    const section = document.createElement("div");
    section.className = "stor-section";
    section.innerHTML = `<div class="stor-section-title">Por cámara</div>`;

    const grid = document.createElement("div");
    grid.className = "stor-grid";

    channels.sort((a, b) => (a.channel ?? 0) - (b.channel ?? 0)).forEach(ch => {
      const cam      = cameraByChannel[ch.channel];
      const pct      = _pct(ch.used_bytes, ch.assigned_bytes);
      const hasQuota = ch.assigned_bytes != null;
      const path     = ch.active_path || "—";
      const med      = ch.medium || "unknown";
      const medLabel = MEDIUM_LABEL[med] ?? med;
      const medIcon  = MEDIUM_ICON[med]  ?? "?";
      const medCls   = MEDIUM_CLASS[med] ?? "stor-med-unknown";

      const card = document.createElement("div");
      card.className = "stor-ch-card";
      card.innerHTML = `
        <div class="stor-ch-header">
          <span class="stor-ch-num" data-no-i18n>${_esc(cam?.name || ("Cámara " + ch.channel))}</span>
          ${med !== "local" && med !== "unknown" ? `<span class="stor-med-badge ${medCls}">${medIcon} ${medLabel}</span>` : ""}
        </div>

        ${hasQuota ? `
          <div class="stor-bar-track stor-bar-sm">
            <div class="stor-bar-fill ${_barClass(pct)}" data-width="${pct}"></div>
          </div>
          <div class="stor-ch-nums">
            <span class="stor-ch-used">${_fmt(ch.used_bytes)}</span>
            <span class="stor-ch-sep"> de </span>
            <span class="stor-ch-total">${_fmt(ch.assigned_bytes)}</span>
            <span class="stor-pct-badge ${pct >= 90 ? "stor-pct-crit" : pct >= 70 ? "stor-pct-warn" : "stor-pct-ok"}">${pct}%</span>
          </div>
          <div class="stor-ch-free">Libre: ${_fmt(ch.free_bytes)}</div>
        ` : `
          <div class="stor-ch-nums">
            <span class="stor-ch-used">${_fmt(ch.used_bytes)}</span>
            <span class="stor-no-quota">Aún sin límite de espacio</span>
          </div>
        `}

        <div class="stor-ch-act"><button type="button" class="kvu-btn stor-limit">${hasQuota ? "Cambiar espacio" : "Definir espacio"}</button></div>
      `;
      card.querySelector(".stor-limit").addEventListener("click", () => this._cambiarEspacio(ch, cam, hasQuota));

      grid.appendChild(card);
      requestAnimationFrame(() => {
        const fill = card.querySelector(".stor-bar-fill");
        if (fill) fill.style.width = fill.dataset.width + "%";
      });
    });

    section.appendChild(grid);
    body.appendChild(section);
  }

  async _cambiarEspacio(ch, cam, hasQuota) {
    const nombre = cam?.name || `Cámara ${ch.channel}`;
    const actualGB = ch.assigned_bytes ? Math.round(ch.assigned_bytes / 1e9) : 100;
    const base = [25, 50, 100, 200, 500, 1000, 2000];
    if (!base.includes(actualGB) && hasQuota) base.push(actualGB);
    base.sort((a, b) => a - b);
    const v = await formDialog({
      title: `Espacio para «${nombre}»`,
      text: "Es cuánto espacio puede usar esta cámara para guardar video. Cuando se llena, se borra lo más antiguo.",
      fields: [{ key: "gb", label: "Espacio", type: "select", value: hasQuota ? actualGB : 100,
        options: base.map((g) => ({ value: g, label: g >= 1000 ? `${g / 1000} TB` : `${g} GB` })) }],
      ok: "Guardar" });
    if (!v) return;
    const res = await this._api({ method: "POST", path: hasQuota ? "/quota/change" : "/quota/set", body: { channel: ch.channel, size: `${v.gb}GB` } });
    await this._load();
    const body = this._root?.querySelector(".stor-body");
    if (body) body.prepend(resultCard({ ok: res.ok, title: res.ok ? "Espacio guardado" : "No se pudo cambiar el espacio",
      text: res.ok ? "" : (res.data?.message || "Revisa que el disco tenga ese espacio libre e inténtalo de nuevo.") }));
  }
}
