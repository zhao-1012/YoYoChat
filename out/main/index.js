"use strict";
const electron = require("electron");
const path = require("path");
const utils = require("@electron-toolkit/utils");
const icon = path.join(__dirname, "../../resources/yoyochat.ico");
function createWindow() {
  const mainWindow = new electron.BrowserWindow({
    width: 350,
    // 宽度
    height: 490,
    // 高度
    resizable: false,
    // 禁止用户改变窗口大小
    frame: true,
    // 是否带有原生边框/标题栏（false 无边框）
    titleBarStyle: "hidden",
    // 隐藏标题栏样式 (macOS)
    transparent: true,
    // 窗口是否透明
    maximizable: false,
    // 禁用双击最大化
    minimizable: false,
    // 禁用双击最小化（可选）
    icon: path.join(__dirname, "../../resources/yoyochat.ico"),
    show: false,
    autoHideMenuBar: true,
    ...process.platform === "linux" ? { icon } : {},
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: true,
      preload: path.join(__dirname, "../preload/index.js"),
      sandbox: false
    }
  });
  mainWindow.webContents.setWindowOpenHandler((details) => {
    electron.shell.openExternal(details.url);
    return { action: "deny" };
  });
  if (utils.is.dev && process.env["ELECTRON_RENDERER_URL"]) {
    mainWindow.loadURL(process.env["ELECTRON_RENDERER_URL"]);
  } else {
    mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  }
}
electron.app.whenReady().then(() => {
  utils.electronApp.setAppUserModelId("com.electron");
  electron.app.on("browser-window-created", (_, window) => {
    utils.optimizer.watchWindowShortcuts(window);
  });
  electron.ipcMain.on("ping", () => console.log("pong"));
  createWindow();
  electron.app.on("activate", function() {
    if (electron.BrowserWindow.getAllWindows().length === 0) createWindow();
  });
  electron.ipcMain.on("minimize-window", () => {
    const win = electron.BrowserWindow.getFocusedWindow();
    if (win) win.minimize();
  });
  electron.ipcMain.on("close-or-quit", (event, content) => {
    console.log("close-or-quit：", content);
    closeOrQuit(content);
  });
  electron.ipcMain.on("resize-window-to-component", (event, { width, height }) => {
    const win = electron.BrowserWindow.fromWebContents(event.sender);
    if (win && width && height) {
      win.setContentSize(width, height);
      win.center();
      win.show();
    } else {
      console.log("[Main] 获取窗口失败或尺寸无效");
    }
  });
});
function closeOrQuit(param) {
  const win = electron.BrowserWindow.getFocusedWindow();
  if (win) win.close();
  switch (param) {
    case "close":
      if (win) win.close();
      break;
    case "quit":
      electron.app.quit();
      break;
    default:
      console.warn(`Unknown action: ${param}`);
  }
}
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    electron.app.quit();
  }
});
