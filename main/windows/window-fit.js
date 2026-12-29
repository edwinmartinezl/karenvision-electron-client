// Ajusta el tamaño y la posición de una ventana al área visible del monitor.
const { screen } = require("electron");

const MARGIN = 24;

function getWorkArea() {
  try {
    const point = screen.getCursorScreenPoint();
    return screen.getDisplayNearestPoint(point).workArea;
  } catch (_err) {
    return { x: 0, y: 0, width: 1024, height: 700 };
  }
}

// Devuelve opciones de BrowserWindow: tamaño = min(configurado, área de trabajo),
// centrada y con mínimos que nunca superan el área visible.
function fitWindowOptions(width, height, minWidth, minHeight) {
  const wa = getWorkArea();
  const maxW = Math.max(320, wa.width - MARGIN * 2);
  const maxH = Math.max(240, wa.height - MARGIN * 2);
  const w = Math.min(width, maxW);
  const h = Math.min(height, maxH);
  return {
    width: w,
    height: h,
    minWidth: Math.min(minWidth, w),
    minHeight: Math.min(minHeight, h),
    x: Math.round(wa.x + (wa.width - w) / 2),
    y: Math.round(wa.y + (wa.height - h) / 2)
  };
}

// Si la ventana quedó (parcialmente) fuera del área visible, la reduce y la recoloca.
function clampWindowToWorkArea(win) {
  try {
    if (!win || win.isDestroyed() || win.isMaximized() || win.isFullScreen()) return;
    const b = win.getBounds();
    const wa = screen.getDisplayMatching(b).workArea;
    const w = Math.min(b.width, wa.width);
    const h = Math.min(b.height, wa.height);
    const x = Math.min(Math.max(b.x, wa.x), wa.x + wa.width - w);
    const y = Math.min(Math.max(b.y, wa.y), wa.y + wa.height - h);
    if (x !== b.x || y !== b.y || w !== b.width || h !== b.height) {
      win.setBounds({ x, y, width: w, height: h });
    }
  } catch (_err) {
    // No es fatal.
  }
}

function keepWindowOnScreen(win) {
  const reclamp = () => clampWindowToWorkArea(win);
  screen.on("display-metrics-changed", reclamp);
  screen.on("display-removed", reclamp);
  win.once("closed", () => {
    screen.removeListener("display-metrics-changed", reclamp);
    screen.removeListener("display-removed", reclamp);
  });
}

// Muestra la ventana al frente (no detrás de otras) y con el foco.
function showAndRaise(win) {
  try {
    if (!win || win.isDestroyed()) return;
    clampWindowToWorkArea(win);
    win.show();
    win.moveTop();
    win.focus();
  } catch (_err) {
    // No es fatal.
  }
}

module.exports = { showAndRaise, fitWindowOptions, clampWindowToWorkArea, keepWindowOnScreen };
