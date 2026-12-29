import { avisoLicencia } from "../license/license.js";
import { claveDeModulo, estaApagado, MODULOS } from "../common/module-gate.js";
import { getLocale } from "../../core/i18n.js";

export class Dashboard {
  constructor(rootEl, deps = {}) {
    this.rootEl = rootEl || null;
    this.deps = deps || {};
    this.modules = [];
    this.isMounted = false;
  }

  getModuleCards() {
    return [
      {
        id: "view",
        title: "Vista",
        icon: "👁",
        description: "Visualización de cámaras en vivo por grupo."
      },
      {
        id: "playback",
        title: "Reproducción",
        icon: "⏪",
        description: "Revisa lo grabado y guarda un clip como video."
      },
      {
        id: "camera",
        title: "Cámaras",
        icon: "📷",
        description: "Agrega, nombra y quita tus cámaras."
      },
      {
        id: "storage",
        title: "Almacenamiento",
        icon: "💾",
        description: "Cuánto espacio usa cada cámara y cuánto queda."
      },
      {
        id: "record-schedule",
        title: "Programar grabación",
        icon: "🗓",
        description: "Elige a qué horas graba cada cámara."
      },
      {
        id: "audit",
        title: "Auditoría",
        icon: "📋",
        description: "Historial de quién hizo qué y cuándo."
      },
      {
        id: "link",
        title: "Compartir clips",
        icon: "🔗",
        description: "Crea un enlace para que otra persona vea un momento de una cámara."
      },
      {
        id: "telegram",
        title: "Telegram",
        icon: "✈️",
        description: "Recibe avisos y consulta tus cámaras desde el celular."
      },
      {
        id: "ajustes",
        title: "Ajustes del sistema",
        icon: "🛠️",
        description: "Estado del equipo, avisos, actualizaciones y zona horaria."
      },
      {
        id: "commands",
        title: "Comandos",
        icon: "⚙",
        description: "Todas las acciones del sistema, una por una."
      },
      {
        id: "nvr",
        title: "Grabadores de otras marcas",
        icon: "📼",
        description: "Conecta un grabador que ya tengas y usa sus cámaras aquí."
      },
      {
        id: "license",
        title: "Licencia",
        icon: "🔑",
        description: "Canales de tu licencia y período de gracia."
      },
      {
        id: "agentes",
        title: "Agentes",
        icon: "🤖",
        description: "Da acceso temporal a asistentes de inteligencia artificial."
      },
      {
        id: "locale",
        title: "Idioma",
        icon: "🌐",
        description: "Elige si el sistema se muestra en español o en inglés."
      },
    ];
  }

  mount() {
    if (!this.rootEl) {
      return;
    }
    this.isMounted = true;
    this.rootEl.classList.add("kv-dashboard-host");
  }

  destroy() {
    if (!this.rootEl) {
      return;
    }
    this.rootEl.classList.remove("kv-dashboard-host");
    this.isMounted = false;
  }

  normalizeModules(modules) {
    return (Array.isArray(modules) ? modules : []).map((item) => {
      const id = String(item?.id || "").trim().toLowerCase();
      const title = String(item?.title || (id === "view" ? "View" : id || "Modulo")).trim();
      return {
        ...(item && typeof item === "object" ? item : {}),
        id,
        title
      };
    }).filter((item) => item.id);
  }

  hasEnabledModule(moduleId, modulesInput = this.modules) {
    const target = String(moduleId || "").trim().toLowerCase();
    if (!target) return false;
    return (Array.isArray(modulesInput) ? modulesInput : []).some((item) => (
      String(item?.id || "").trim().toLowerCase() === target && item?.enabled !== false
    ));
  }

  update(modules) {
    this.modules = this.normalizeModules(modules);
    this.render();
    return this.modules;
  }

  render() {
    this.deps.setViewerControlsMode?.("dashboard");
    this.deps.prepareViewerBodyForDashboard?.();
    const host = this.rootEl;
    if (!host) {
      return;
    }
    this.mount();
    const lb = this.licenseBanner;
    const lbHtml = lb && lb.aviso && lb.modo !== "licenciado"
      ? `<div class="kv-license-banner ${lb.modo === "gracia" ? "lc-warn" : "lc-err"}" id="kv-license-banner">${String(avisoLicencia(lb)).replace(/</g, "&lt;")}</div>`
      : "";
    host.innerHTML = `
      ${lbHtml}
      <div class="dashboard-grid"></div>
    `;
    host.querySelector("#kv-license-banner")?.addEventListener("click", () => this.deps.onOpenModule?.({ id: "license", title: "Licencia" }));

    const gridEl = host.querySelector(".dashboard-grid");
    if (!gridEl) {
      return;
    }

    this._gridEl = gridEl;

    // «Grabadores de otras marcas» se muestra si el módulo está instalado (encendido o apagado: apagado se ve como tal);
    // solo se oculta si el equipo no lo tiene o no se pudo consultar y tampoco está encendido.
    const nvrPresente = this.nvrEnabled === true || Boolean(this.moduleStates && this.moduleStates.has(MODULOS.nvr.server));
    this.getModuleCards().filter((c) => (c.id !== "nvr" || nvrPresente)).forEach((moduleCard) => {
      const cardEl = document.createElement("div");
      const apagado = estaApagado(moduleCard.id, this.moduleStates) === true;
      cardEl.className = `module-card module-card-${String(moduleCard.id || "").trim().toLowerCase()}${apagado ? " is-off" : ""}`;
      cardEl.setAttribute("role", "button");
      cardEl.setAttribute("tabindex", "0");
      cardEl.setAttribute("aria-label", `Abrir modulo ${moduleCard.title}`);
      cardEl.dataset.moduleId = moduleCard.id;
      cardEl.innerHTML = `
        <div class="module-card-toprow">
          <div class="module-icon">${moduleCard.icon}</div>
          ${apagado ? `<span class="module-off-badge">${getLocale() === "en" ? "Off" : "Apagado"}</span>` : ""}
          <span class="module-alert-badge hidden"></span>
        </div>
        <div class="module-content">
          <h3 class="module-title">${moduleCard.title}</h3>
          <p class="module-description">
             ${moduleCard.description}
          </p>
        </div>
      `;

      const activateCard = () => {
        if (typeof this.deps.onOpenModule === "function") {
          this.deps.onOpenModule({ ...moduleCard });
          return;
        }
        if (String(moduleCard.id || "").trim().toLowerCase() === "view") {
          this.deps.onOpenViewModule?.();
          return;
        }
        console.log(`${moduleCard.id} clicked`);
      };

      cardEl.addEventListener("click", () => {
        activateCard();
      });
      cardEl.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        activateCard();
      });

      gridEl.appendChild(cardEl);
    });
  }

  // El módulo nvr_conector es flexible: si está apagado o ausente, la tarjeta no aparece y todo lo demás sigue igual.
  setNvrEnabled(flag) {
    const next = flag === true;
    if (next === this.nvrEnabled) return;
    this.nvrEnabled = next;
    if (this.isMounted && this._gridEl) this.render();
  }

  // Estado real de los módulos del equipo (mapa de «/skill/modules»): los apagados llevan el distintivo «Apagado».
  setModuleStates(mapa) {
    this.moduleStates = mapa instanceof Map ? mapa : null;
    if (this.isMounted && this._gridEl) this.render();
  }

  // Aviso de licencia en la pantalla principal (período de gracia, gracia vencida, sin licencia).
  setLicenseBanner(status) {
    this.licenseBanner = status || null;
    if (this.isMounted && this._gridEl) this.render();
  }

  setModuleBadge(moduleId, count) {
    if (!this._gridEl) return;
    const card = this._gridEl.querySelector(`[data-module-id="${moduleId}"]`);
    if (!card) return;
    const badge = card.querySelector(".module-alert-badge");
    if (!badge) return;
    if (count > 0) {
      badge.textContent = count > 99 ? "99+" : String(count);
      badge.classList.remove("hidden");
      badge.classList.toggle("badge-error", count >= 1);
    } else {
      badge.classList.add("hidden");
    }
  }
}
