// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tenjin (tenjinlab)
// Neon Ghost Protocol — licensed under GNU GPL v3.0; see LICENSE and NOTICE.

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('NeonFontStore', {
  save: (name, base64, ext) => ipcRenderer.invoke('custom-font:save', { name, base64, ext }),
  load: () => ipcRenderer.invoke('custom-font:load'),
  remove: () => ipcRenderer.invoke('custom-font:remove')
});

contextBridge.exposeInMainWorld('desktopSave', {
  load: () => ipcRenderer.invoke('desktop-save:load'),
  store: (code) => ipcRenderer.invoke('desktop-save:store', code),
  path: () => ipcRenderer.invoke('desktop-save:path'),
  loadSettings: () => ipcRenderer.invoke('desktop-settings:load'),
  storeSettings: (settings) => ipcRenderer.invoke('desktop-settings:store', settings)
});
