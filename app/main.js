// Гонщик — Windows-приложение. Это только обёртка: игра = game/index.html (тот же HTML, что и в Edge).
const { app, BrowserWindow, protocol, net, shell, Menu, session, ipcMain } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

// Постоянная папка данных (сохранения, localStorage) — одна и та же для всех версий игры.
app.setPath('userData', path.join(app.getPath('appData'), 'Gonshchik'));
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('force_high_performance_gpu'); // ноутбуки: играть на мощной видеокарте

// Своя «стабильная» адресная схема app://gonshchik/ — сохранения не зависят от имени файла и версии.
protocol.registerSchemesAsPrivileged([{
  scheme: 'app',
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true }
}]);

const GAME_DIR = path.join(__dirname, 'game');
const fs = require('fs');
const crypto = require('crypto');
// Автообновление игры: новая версия HTML скачивается в %APPDATA%\Gonshchik\game и запускается вместо встроенной.
const UPDATE_BASE = process.env.GONSHCHIK_UPDATE_BASE || 'https://nedomerok1.github.io/gonshchik-app/';
const UPD_DIR = path.join(app.getPath('userData'), 'game');
function buildOf(dir) { try { return JSON.parse(fs.readFileSync(path.join(dir, 'version.json'), 'utf8')).build | 0; } catch (e) { return 0; } }
const BUNDLED_BUILD = buildOf(GAME_DIR);
function activeIndex() {
  return buildOf(UPD_DIR) > BUNDLED_BUILD && fs.existsSync(path.join(UPD_DIR, 'index.html'))
    ? path.join(UPD_DIR, 'index.html') : path.join(GAME_DIR, 'index.html');
}
let checking = false;
async function checkUpdate() {
  if (checking || !win || win.isDestroyed()) return;
  checking = true;
  try {
    const r = await net.fetch(UPDATE_BASE + 'version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return;
    const v = await r.json();
    const have = buildOf(path.dirname(activeIndex()));
    if (!Number.isSafeInteger(v.build) || v.build <= have || !/^[a-f0-9]{64}$/.test(v.sha256)) return;
    const h = await net.fetch(UPDATE_BASE + 'index.html?b=' + v.build, { cache: 'no-store' });
    if (!h.ok) return;
    const buf = Buffer.from(await h.arrayBuffer());
    if (crypto.createHash('sha256').update(buf).digest('hex') !== v.sha256) return;
    fs.mkdirSync(UPD_DIR, { recursive: true });
    fs.writeFileSync(path.join(UPD_DIR, 'index.html.tmp'), buf);
    fs.renameSync(path.join(UPD_DIR, 'index.html.tmp'), path.join(UPD_DIR, 'index.html'));
    fs.writeFileSync(path.join(UPD_DIR, 'version.json.tmp'), JSON.stringify(v));
    fs.renameSync(path.join(UPD_DIR, 'version.json.tmp'), path.join(UPD_DIR, 'version.json'));
    offerReload(v.build);
  } catch (e) { /* нет интернета — играем в то, что есть */ }
  finally { checking = false; }
}
function offerReload(build) {
  if (!win || win.isDestroyed()) return;
  const js = `(function(){
    const old = document.getElementById('gameUpdatePrompt');
    if (old) old.remove();
    if (window.gonshchikUpdateReady?.(${build})) return;
    if (Number(window.NET?.build?.slice(1)) >= ${build}) return;
    var d=document.createElement('div');d.id='gameUpdatePrompt';d.style.cssText='position:fixed;z-index:2147483647;left:50%;top:14px;transform:translateX(-50%);background:#0d1b2a;color:#fff;border:2px solid #29d3ff;border-radius:12px;padding:10px 14px;font:600 15px sans-serif;box-shadow:0 4px 20px #0008;display:flex;gap:10px;align-items:center';d.innerHTML='Скачана новая версия игры v${build}<button style="background:#29d3ff;border:0;border-radius:8px;padding:6px 12px;font:700 14px sans-serif;cursor:pointer">Обновить</button><button style="background:#333;color:#fff;border:0;border-radius:8px;padding:6px 10px;font:600 14px sans-serif;cursor:pointer">Потом</button>';var b=d.querySelectorAll('button');b[0].onclick=function(){location.reload()};b[1].onclick=function(){d.remove()};document.body.appendChild(d);})()`;
  win.webContents.executeJavaScript(js).catch(() => {});
}
let win = null;

if (!app.requestSingleInstanceLock()) { app.quit(); }
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 760, minWidth: 800, minHeight: 500,
    fullscreen: true,
    backgroundColor: '#000000',
    icon: path.join(__dirname, 'game', 'icon.png'),
    title: 'Гонщик',
    autoHideMenuBar: true,
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false, contextIsolation: true, sandbox: true, spellcheck: false }
  });
  Menu.setApplicationMenu(null);
  win.once('ready-to-show', () => win.show());
  win.on('page-title-updated', e => e.preventDefault());

  // Ссылки «наружу» открываем в обычном браузере.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('app://gonshchik/')) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); }
  });

  // Клавиши: F11 / Alt+Enter — полный экран, F5 / Ctrl+R — перезапуск, Ctrl+Shift+I — консоль.
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F11' || (i.alt && i.key === 'Enter')) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (i.key === 'F5' || (i.control && !i.shift && i.key.toLowerCase() === 'r')) { win.reload(); e.preventDefault(); }
    else if (i.control && i.shift && i.key.toLowerCase() === 'i') { win.webContents.toggleDevTools(); e.preventDefault(); }
  });

  win.loadURL('app://gonshchik/index.html');
}

app.whenReady().then(() => {
  protocol.handle('app', req => {
    const u = new URL(req.url);
    let p = decodeURIComponent(u.pathname);
    if (p === '/' || p === '') p = '/index.html';
    if (p === '/index.html') return net.fetch(pathToFileURL(activeIndex()).toString());
    const file = path.normalize(path.join(GAME_DIR, p));
    if (!file.startsWith(GAME_DIR)) return new Response('forbidden', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });
  // Разрешаем полный экран/звук/буфер обмена, остальное запрещаем.
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) =>
    cb(['fullscreen', 'clipboard-sanitized-write', 'clipboard-read', 'pointerLock', 'media'].includes(perm)));
  createWindow();
  win.webContents.once('did-finish-load', () => {
    checkUpdate();
    const timer = setInterval(checkUpdate, 300000);
    win.on('closed', () => clearInterval(timer));
  });
});

ipcMain.on('gonshchik-quit', () => app.quit());

app.on('window-all-closed', () => app.quit());
