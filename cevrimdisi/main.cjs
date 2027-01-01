// İnternetsiz sunum: site dosyaları uygulamanın içinden, videolar EXE'nin yanındaki "videolar" klasöründen gelir.
const { app, BrowserWindow, protocol, shell, session, powerSaveBlocker, ipcMain } = require('electron');
const { createReadStream } = require('node:fs'), { stat } = require('node:fs/promises'), path = require('node:path'), { Readable } = require('node:stream');

const SITE = path.join(__dirname, 'site');
const YAN = process.env.PORTABLE_EXECUTABLE_DIR || (app.isPackaged ? path.dirname(app.getPath('exe')) : __dirname), VIDEO = path.join(YAN, 'videolar');
const TUR = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', glb: 'model/gltf-binary', wasm: 'application/wasm', mp4: 'video/mp4' };

protocol.registerSchemesAsPrivileged([{ scheme: 'goat', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true } }]);
app.commandLine.appendSwitch('ignore-gpu-blocklist'); // eski okul bilgisayarları
app.commandLine.appendSwitch('enable-unsafe-swiftshader'); // ekran kartı yoksa işlemciyle çizer; içerik yalnızca kendi dosyalarımız
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

async function sun(istek) {
  const u = new URL(istek.url), kok = u.hostname === 'video' ? VIDEO : SITE;
  const yol = path.normalize(path.join(kok, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)));
  if (!yol.startsWith(kok + path.sep)) return new Response(null, { status: 403 });
  const s = await stat(yol).catch(() => null); if (!s?.isFile()) return new Response(null, { status: 404 });
  const baslik = { 'content-type': TUR[path.extname(yol).slice(1).toLowerCase()] || 'application/octet-stream', 'accept-ranges': 'bytes', 'access-control-allow-origin': '*' };
  const m = /^bytes=(\d*)-(\d*)$/.exec(istek.headers.get('range') || ''); let bas = 0, son = s.size - 1, kod = 200;
  if (m && (m[1] || m[2])) { // videoda ileri geri sarmak için
    if (m[1]) { bas = +m[1]; if (m[2]) son = Math.min(+m[2], son); } else bas = Math.max(0, s.size - +m[2]);
    if (bas > son) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${s.size}` } });
    kod = 206; baslik['content-range'] = `bytes ${bas}-${son}/${s.size}`;
  }
  baslik['content-length'] = String(son - bas + 1);
  return new Response(istek.method === 'HEAD' ? null : Readable.toWeb(createReadStream(yol, { start: bas, end: son })), { status: kod, headers: baslik });
}

let pencere;
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (pencere) { pencere.restore(); pencere.focus(); } });
  app.whenReady().then(() => {
    protocol.handle('goat', sun); powerSaveBlocker.start('prevent-display-sleep');
    session.defaultSession.webRequest.onBeforeSendHeaders({ urls: ['https://www.youtube-nocookie.com/*'] }, (d, ok) => ok({ requestHeaders: { ...d.requestHeaders, Referer: 'https://robot.8092.tr/' } }));
    pencere = new BrowserWindow({ width: 1280, height: 720, fullscreen: true, autoHideMenuBar: true, backgroundColor: '#512f75', webPreferences: { preload: path.join(__dirname, 'preload.cjs') } });
    pencere.removeMenu?.();
    const disari = (u) => { if (/^(https|mailto):/.test(u)) shell.openExternal(u).catch(() => {}); };
    pencere.webContents.setWindowOpenHandler(({ url }) => { disari(url); return { action: 'deny' }; });
    pencere.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('goat://')) { e.preventDefault(); disari(u); } });
    pencere.webContents.on('before-input-event', (e, g) => { if (g.type === 'keyDown' && g.key === 'F11') { e.preventDefault(); pencere.setFullScreen(!pencere.isFullScreen()); } });
    ipcMain.on('kapat', () => app.quit());
    pencere.loadURL('goat://site/?sunum');
  });
  app.on('window-all-closed', () => app.quit());
}
