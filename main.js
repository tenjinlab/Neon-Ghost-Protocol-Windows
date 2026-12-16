// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tenjin (tenjinlab)
// Neon Ghost Protocol — licensed under GNU GPL v3.0; see LICENSE and NOTICE.

const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const fs = require('fs');
const path = require('path');

const SAVE_FILE_NAME = 'neon-ghost-save.txt';
const SETTINGS_FILE_NAME = 'desktop-settings.json';
const FONT_FILE_NAME = 'custom-font.json';
const FONT_EXTS = ['ttf', 'otf', 'woff', 'woff2'];
const FONT_MAX_BYTES = 20 * 1024 * 1024;

// Safe mode for very old integrated GPUs (UHD 630 / Vega):
// launch with --disable-gpu or --safe-mode for software rendering.
if (process.argv.includes('--disable-gpu') || process.argv.includes('--safe-mode')) {
  app.disableHardwareAcceleration();
}

function saveFilePath() {
  return path.join(app.getPath('userData'), SAVE_FILE_NAME);
}

function readSaveCode() {
  try {
    const file = saveFilePath();
    if (!fs.existsSync(file)) return '';
    return fs.readFileSync(file, 'utf8').trim();
  } catch (_) {
    return '';
  }
}

function writeSaveCode(code) {
  if (typeof code !== 'string' || !/^NGP1\.[A-Za-z0-9_-]+\.[0-9a-fA-F]{8}$/.test(code.trim())) {
    return false;
  }
  const file = saveFilePath();
  const tmp = `${file}.tmp`;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(tmp, `${code.trim()}\n`, 'utf8');
  fs.renameSync(tmp, file);
  return true;
}

ipcMain.handle('desktop-save:load', () => readSaveCode());
ipcMain.handle('desktop-save:store', (_event, code) => writeSaveCode(code));
ipcMain.handle('desktop-save:path', () => saveFilePath());
ipcMain.handle('desktop-settings:load', () => {
  try {
    const file = path.join(app.getPath('userData'), SETTINGS_FILE_NAME);
    if (!fs.existsSync(file)) return {};
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (_) { return {}; }
});
ipcMain.handle('desktop-settings:store', (_event, settings) => {
  try {
    const file = path.join(app.getPath('userData'), SETTINGS_FILE_NAME);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(`${file}.tmp`, JSON.stringify(settings || {}, null, 2), 'utf8');
    fs.renameSync(`${file}.tmp`, file);
    return true;
  } catch (_) { return false; }
});

// Imported custom font persistence (user-supplied font file, base64 JSON
// in userData; licence is the user's responsibility).
function fontFilePath() {
  return path.join(app.getPath('userData'), FONT_FILE_NAME);
}
ipcMain.handle('custom-font:save', (_event, payload) => {
  try {
    const { name, base64, ext } = payload || {};
    const cleanExt = String(ext || '').toLowerCase().replace(/^\./, '');
    if (!FONT_EXTS.includes(cleanExt)) return false;
    if (typeof base64 !== 'string' || base64.length > Math.ceil(FONT_MAX_BYTES * 4 / 3) + 1024) return false;
    if (!/^[A-Za-z0-9+/=\s]+$/.test(base64)) return false;
    const file = fontFilePath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(`${file}.tmp`, JSON.stringify({
      name: String(name || 'Custom Font').slice(0, 120), ext: cleanExt, base64
    }), 'utf8');
    fs.renameSync(`${file}.tmp`, file);
    return true;
  } catch (_) { return false; }
});
ipcMain.handle('custom-font:load', () => {
  try {
    const file = fontFilePath();
    if (!fs.existsSync(file)) return null;
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!data || !FONT_EXTS.includes(data.ext) || typeof data.base64 !== 'string') return null;
    return { name: String(data.name || 'Custom Font'), ext: data.ext, base64: data.base64 };
  } catch (_) { return null; }
});
ipcMain.handle('custom-font:remove', () => {
  try { fs.rmSync(fontFilePath(), { force: true }); return true; }
  catch (_) { return false; }
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 854,
    minHeight: 480,
    backgroundColor: '#05070d',
    autoHideMenuBar: true,
    title: '霓虹幽靈協議 Neon Ghost Protocol',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false
    }
  });

  const toggleFullscreen = () => win.setFullScreen(!win.isFullScreen());
  const menu = Menu.buildFromTemplate([
    {
      label: '遊戲',
      submenu: [
        { label: '全螢幕 / 視窗切換', accelerator: 'F11', click: toggleFullscreen },
        { label: '開啟存檔資料夾', click: () => shell.showItemInFolder(saveFilePath()) },
        { type: 'separator' },
        { role: 'quit', label: '結束' }
      ]
    },
    {
      label: '檢視',
      submenu: [
        { role: 'reload', label: '重新載入' },
        { role: 'togglefullscreen', label: '全螢幕' }
      ]
    }
  ]);
  Menu.setApplicationMenu(menu);

  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      event.preventDefault();
      toggleFullscreen();
    }
  });

  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  return win;
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
