const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopSave', {
  load: () => ipcRenderer.invoke('desktop-save:load'),
  store: (code) => ipcRenderer.invoke('desktop-save:store', code),
  path: () => ipcRenderer.invoke('desktop-save:path'),
  loadSettings: () => ipcRenderer.invoke('desktop-settings:load'),
  storeSettings: (settings) => ipcRenderer.invoke('desktop-settings:store', settings)
});
