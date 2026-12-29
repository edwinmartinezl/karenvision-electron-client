const fs = require("fs");
const path = require("path");
const { app, BrowserWindow, ipcMain, webContents, Menu, clipboard } = require("electron");

const { createAppWindows, handleSplashIntroComplete } = require("./windows/splash-window");
const { registerWindowIpcHandlers } = require("./ipc/window-ipc");
const { registerKvIpcHandlers } = require("./ipc/kv-ipc");
const { ensurePlaybackProxy } = require("./playback/playback-proxy");

function initMainProcess() {
  registerWindowIpcHandlers();
  registerKvIpcHandlers();
  ensurePlaybackProxy();

  ipcMain.on("splash:intro-complete", handleSplashIntroComplete);

  // Forward ALL renderer console messages — fires before window is shown
  app.on("web-contents-created", (_e, wc) => {
    wc.on("console-message", (_ev, level, message, line, sourceId) => {
      const prefix = ["DBG","INF","WRN","ERR"][level] || "LOG";
      const src = String(sourceId || "").split("/").slice(-2).join("/");
      console.log(`[R:${prefix}] ${message}  @${src}:${line}`);
    });

    // Menú de contexto: permite copiar cualquier texto seleccionado
    wc.on("context-menu", (_ev, params) => {
      const items = [];

      if (params.selectionText && params.selectionText.trim()) {
        items.push({
          label: "Copiar",
          accelerator: "CmdOrCtrl+C",
          click: () => clipboard.writeText(params.selectionText)
        });
        items.push({ type: "separator" });
      }

      items.push({
        label: "Seleccionar todo",
        accelerator: "CmdOrCtrl+A",
        role: "selectAll"
      });

      if (params.isEditable) {
        items.push({ type: "separator" });
        if (params.selectionText) {
          items.push({ label: "Cortar", accelerator: "CmdOrCtrl+X", role: "cut" });
        }
        items.push({ label: "Pegar", accelerator: "CmdOrCtrl+V", role: "paste" });
      }

      if (items.length) Menu.buildFromTemplate(items).popup({ window: BrowserWindow.fromWebContents(wc) });
    });
  });

  app.whenReady().then(() => {
    createAppWindows();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createAppWindows();
      }
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
}

module.exports = {
  initMainProcess
};
