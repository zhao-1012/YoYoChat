"use strict";
const electron = require("electron");
const preload = require("@electron-toolkit/preload");
const api = {};
console.log("渲染进程");
if (process.contextIsolated) {
  try {
    electron.contextBridge.exposeInMainWorld("electron", preload.electronAPI);
    electron.contextBridge.exposeInMainWorld("api", api);
  } catch (error) {
    console.error(error);
  }
} else {
  window.electron = preload.electronAPI;
  window.api = api;
}
electron.contextBridge.exposeInMainWorld("ipcRenderer", {
  on: (channel, listener) => electron.ipcRenderer.on(channel, listener),
  send: (channel, data) => electron.ipcRenderer.send(channel, data)
});
