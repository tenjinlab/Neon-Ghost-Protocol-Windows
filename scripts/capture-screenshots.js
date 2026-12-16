// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tenjin (tenjinlab)
// Neon Ghost Protocol — licensed under GNU GPL v3.0; see LICENSE and NOTICE.

const { app, BrowserWindow, ipcMain } = require('electron');
let memSave='',memSettings={};
ipcMain.handle('desktop-save:load',()=>memSave);
ipcMain.handle('desktop-save:store',(_e,c)=>{memSave=c;return true;});
ipcMain.handle('desktop-save:path',()=>'/tmp/neon-ghost-save.txt');
ipcMain.handle('desktop-settings:load',()=>memSettings);
ipcMain.handle('desktop-settings:store',(_e,s)=>{memSettings=s;return true;});
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'screenshots');
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function shot(win, name) {
  const img = await win.webContents.capturePage();
  fs.writeFileSync(path.join(OUT, name), img.toPNG());
  console.log('shot', name, img.getSize());
}
app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1280, height: 720, show: true,
    webPreferences: { preload: path.join(ROOT, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false }
  });
  // reuse main-process save/settings handlers by requiring main logic is complex;
  // instead the renderer bridge will fail gracefully if handlers are absent.
  await win.loadFile(path.join(ROOT, 'renderer', 'index.html'));
  await sleep(2500);
  await shot(win, '01-main-menu.png');
  // settings (performance options)
  await win.webContents.executeJavaScript(`document.querySelector('[data-open="settings"]').click()`);
  await sleep(800);
  await win.webContents.executeJavaScript(`document.querySelector('[data-setting-key="quality"][data-setting-value="performance"]').click();
    document.querySelector('[data-setting-key="fpsCap"][data-setting-value="60"]').click();
    document.querySelector('[data-setting-key="particles"][data-setting-value="low"]').click();
    document.getElementById('desktopRow-quality').scrollIntoView({block:'center'});`);
  await sleep(600);
  console.log('SETTINGS', await win.webContents.executeJavaScript(`JSON.stringify({q:document.documentElement.dataset.quality,fps:document.documentElement.dataset.fpsCap,p:document.documentElement.dataset.particleLevel,tier:document.documentElement.dataset.perfTier})`));
  await shot(win, '02-settings-performance.png');
  await win.webContents.executeJavaScript(`document.querySelector('[data-setting-key="quality"][data-setting-value="auto"]').click();
    document.querySelector('[data-setting-key="fpsCap"][data-setting-value="120"]').click();
    document.querySelector('[data-setting-key="particles"][data-setting-value="medium"]').click();`);
  await win.webContents.executeJavaScript(`document.querySelector('#settingsMenu [data-close]').click()`);
  await sleep(400);
  // shop
  await win.webContents.executeJavaScript(`document.querySelector('[data-open="shop"]').click()`);
  await sleep(900);
  await shot(win, '03-black-market-shop.png');
  await win.webContents.executeJavaScript(`document.querySelector('#shopMenu [data-close]')?.click()`);
  await sleep(400);
  // start combat, move + skills
  await win.webContents.executeJavaScript(`document.getElementById('startBtn').click()`);
  await sleep(1500);
  const keys = ['KeyW','KeyD','KeyS','KeyA'];
  for (let i = 0; i < 8; i++) {
    const k = keys[i % 4];
    win.webContents.sendInputEvent({ type: 'keyDown', keyCode: k.replace('Key','') });
    await sleep(700);
    win.webContents.sendInputEvent({ type: 'keyUp', keyCode: k.replace('Key','') });
    if (i === 3) win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Q' });
    if (i === 5) win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Shift' });
  }
  await shot(win, '04-combat.png');
  const perf = await win.webContents.executeJavaScript(`({
    fps: document.documentElement.dataset.fps || null,
    frameWorkMs: document.documentElement.dataset.frameWorkMs || null,
    perfTier: document.documentElement.dataset.perfTier,
    quality: document.documentElement.dataset.quality,
    fpsCap: document.documentElement.dataset.fpsCap,
    particles: document.documentElement.dataset.particleLevel,
    saveCodePresent: !!document.getElementById('saveCodeOut')?.value?.startsWith('NGP1.')
  })`);
  console.log('PERF', JSON.stringify(perf));
  // measure rAF cadence + work over 3s in-page
  const measure = await win.webContents.executeJavaScript(`new Promise(res=>{
    let frames=0; const t0=performance.now(); let last=t0; const gaps=[];
    function f(now){ frames++; gaps.push(now-last); last=now;
      if(now-t0<3000) requestAnimationFrame(f);
      else { gaps.sort((a,b)=>a-b);
        res({frames, seconds:(now-t0)/1000, fps:frames/((now-t0)/1000),
             medianGapMs:gaps[Math.floor(gaps.length/2)],
             p95GapMs:gaps[Math.floor(gaps.length*0.95)]}); } }
    requestAnimationFrame(f);
  })`);
  console.log('MEASURE', JSON.stringify(measure));
  app.quit();
}).catch(e => { console.error(e); app.exit(1); });
