import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/400-italic.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/atkinson-hyperlegible/700-italic.css';
import './stil.css';
import { SAHNE } from './sahneler.js';
import { robotKur, topMalzeme, TOP_R, cad } from './robot.js';
import { karakterKur } from './karakter.js';
import { sahaKur, OLCEK, BUYUT, SURE } from './saha.js';
import { ligKur, TAKIM } from './lig.js';

const { clamp, lerp, smoothstep, degToRad } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z), $ = (q) => document.querySelector(q);
const az = matchMedia('(prefers-reduced-motion: reduce)').matches, TABAN = import.meta.env.BASE_URL;
const kutup = (a, r, y = 0) => V(Math.sin(degToRad(a)) * r, y, Math.cos(degToRad(a)) * r);
const enYakin = (a, b) => a + ((((b - a) % 360) + 540) % 360) - 180;

// ---- sahne
const tuval = $('#tuval'), mobil = matchMedia('(pointer: coarse)').matches;
const cizer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
cizer.toneMapping = THREE.NeutralToneMapping; cizer.shadowMap.enabled = true; cizer.shadowMap.type = THREE.PCFShadowMap;
const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(32, 1, 0.05, 60);
const zeminR = new THREE.Color(SAHNE[0].zemin);
const pm = new THREE.PMREMGenerator(cizer); sahne.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; sahne.environmentIntensity = 0.62;
const gunes = new THREE.DirectionalLight('#fff4e4', 2.6); gunes.position.set(2.2, 4.6, 3.0); gunes.castShadow = true; gunes.shadow.mapSize.set(mobil ? 1024 : 2048, mobil ? 1024 : 2048);
Object.assign(gunes.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 12 }); gunes.shadow.bias = -0.0004; gunes.shadow.normalBias = 0.012; gunes.shadow.radius = 5; sahne.add(gunes);
const kenar = new THREE.DirectionalLight('#b48bff', 2.2); kenar.position.set(-3, 2.4, -3.4); sahne.add(kenar);
const yer = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.ShadowMaterial({ opacity: 0.34 })); yer.rotation.x = -Math.PI / 2; yer.receiveShadow = true; sahne.add(yer);

// ---- yazılar ve gezinme
const bolum = [...document.querySelectorAll('.sahne')], yaziE = bolum.map((b) => b.querySelector('.yazi')), secim = $('#secim');
const SON = SAHNE.length - 1;
bolum.forEach((b, i) => { const c = new THREE.Color(SAHNE[i].zemin); b.dataset.yan = SAHNE[i].yan; b.dataset.ton = c.getHSL({}).l > 0.6 ? 'acik' : 'koyu'; secim.add(new Option(`${i + 1}. ${SAHNE[i].ad}`, i)); });
let konum = 0, hedefK = 0, aktif = -1, incele = false, dizi = [];
const olc = () => { dizi = bolum.map((b) => b.offsetTop + (b.offsetHeight - innerHeight) / 2); dizi[0] = 0; dizi[SON] = document.documentElement.scrollHeight - innerHeight; };
const oku = () => { const y = scrollY; let i = 0; while (i < SON && y >= dizi[i + 1]) i++; return i >= SON ? SON : i + clamp((y - dizi[i]) / (dizi[i + 1] - dizi[i]), 0, 1); };
let gitT = -1e9, elle = false, durak = 0; // durulan sahne: yavaş izleyen aktif'ten ayrı, boyut değişince buraya dönülür
const git = (i, ani) => { i = clamp(i, 0, SON); durak = i; gitT = performance.now(); elle = false; scrollTo({ top: dizi[i], behavior: az || ani ? 'instant' : 'smooth' }); history.replaceState(null, '', '#' + (i + 1)); };
let niyet = 0, niyetT = 0;
const adim = (d) => { const n = performance.now(); niyet = clamp((n - niyetT < 1200 ? niyet : Math.round(oku())) + d, 0, SON); niyetT = n; git(niyet); };
secim.onchange = () => git(+secim.value); $('#geri').onclick = () => adim(-1); $('#ileri').onclick = () => adim(1);
// Sunum modu: tahta ve projeksiyon için büyük yazı, az metin, sahneye oturan kaydırma. ?sunum ile doğrudan açılır.
let sunum = false, boyutT = -1e9, en = innerWidth, kilit = null;
const uyanikTut = async () => { try { kilit = sunum && !document.hidden ? await navigator.wakeLock?.request('screen') : (await kilit?.release(), null); } catch { kilit = null; } };
function sunumAyarla(ac) { if (sunum === ac) return; sunum = ac; boyutT = performance.now(); document.documentElement.classList.toggle('sunum', ac); $('#tam').setAttribute('aria-pressed', ac); uyanikTut(); uyandir(); if (robot) yenile(); }
const yenile = () => { boyut(); if (innerWidth !== en) { en = innerWidth; boyutT = performance.now(); } if (!incele && performance.now() - boyutT < 1500) git(durak, true); }; // telefonda adres çubuğu yalnız yüksekliği değiştirir, orada dokunulmaz
$('#tam').onclick = () => { const ac = !sunum; sunumAyarla(ac); if (ac) document.documentElement.requestFullscreen?.().catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen(); };
document.addEventListener('fullscreenchange', () => { sunumAyarla(!!document.fullscreenElement); boyutT = performance.now(); });
document.addEventListener('visibilitychange', () => sunum && uyanikTut());
let oturT, basili = false; const otur = () => { clearTimeout(oturT); if (!incele) oturT = setTimeout(() => { if (basili) return otur(); if (performance.now() - boyutT < 1000) return; const k = oku(), n = !elle && performance.now() - gitT < 2500 ? durak : Math.round(k); durak = n; /* yavaş bilgisayarda yarım kalan geçiş geri sarmasın */ if (sunum && Math.abs(k - n) > 0.015) git(n); }, 260); };
addEventListener('scroll', otur, { passive: true }); addEventListener('touchstart', () => { basili = elle = true; }, { passive: true }); addEventListener('wheel', () => { elle = true; }, { passive: true }); for (const e of ['touchend', 'touchcancel']) addEventListener(e, () => { basili = false; otur(); }, { passive: true });
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || $('#video').open) return;
  if (incele) { if (e.key === 'Escape') inceleKapat(); return; }
  const f = e.target.closest?.('button,select,a,input'); if (f && [' ', 'Enter'].includes(e.key)) return; if (f?.matches('select,input') && e.key.startsWith('Arrow')) return;
  const ileri = ['ArrowRight', 'ArrowDown', 'PageDown', ' '], geri = ['ArrowLeft', 'ArrowUp', 'PageUp'];
  if (ileri.includes(e.key) && !(e.key === ' ' && e.shiftKey)) { e.preventDefault(); adim(1); } else if (geri.includes(e.key) || e.key === ' ') { e.preventDefault(); adim(-1); }
  else if (e.key === 'Home') { e.preventDefault(); git(0); } else if (e.key === 'End') { e.preventDefault(); git(SON); } else if (e.key.toLowerCase() === 'f') $('#tam').click();
});
let uyku; const uyandir = () => { $('#cubuk').classList.remove('uyku'); clearTimeout(uyku); uyku = setTimeout(() => sunum && !mobil && $('#cubuk').classList.add('uyku'), 2500); };
addEventListener('pointermove', uyandir); addEventListener('pointerdown', uyandir);
const video = $('#video');
const cd = window.cevrimdisi; // internetsiz masaüstü uygulaması (cevrimdisi/)
const youtube = (b) => Object.assign(document.createElement('iframe'), { src: `https://www.youtube-nocookie.com/embed/${b.dataset.video}?autoplay=1&rel=0`, title: b.dataset.baslik, allow: 'autoplay; encrypted-media; fullscreen', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin' });
document.querySelectorAll('[data-video]').forEach(async (b) => {
  const yerel = cd && `goat://video/${b.dataset.dosya}`, var_ = yerel && await fetch(yerel, { method: 'HEAD' }).then((r) => r.ok, () => false);
  if (cd && !var_) { // dosya yoksa düğme ancak YouTube'a gerçekten ulaşılıyorsa çıkar
    b.hidden = true; const dene = () => fetch('https://www.youtube-nocookie.com/favicon.ico', { mode: 'no-cors', cache: 'no-store' }).then(() => { b.hidden = false; }, () => { b.hidden = true; }); dene(); addEventListener('online', dene); addEventListener('offline', () => { b.hidden = true; });
  }
  b.onclick = () => { const e = var_ ? Object.assign(document.createElement('video'), { src: yerel, controls: true, autoplay: true, title: b.dataset.baslik }) : youtube(b); video.querySelector('div').replaceChildren(e); video.showModal(); };
});
document.querySelectorAll('[data-yerel]').forEach((b) => { // sitenin kendi videosu, çevrimdışı pakette de uygulamanın içinden gelir
  b.onclick = () => {
    const e = Object.assign(document.createElement('video'), { src: b.dataset.yerel, controls: true, autoplay: true, playsInline: true, title: b.dataset.baslik });
    e.onerror = async () => { // Cloudflare parça parça vermiyor, Safari bunu oynatmıyor: dosya bütün indirilir
      e.onerror = null; const u = await fetch(b.dataset.yerel).then((r) => r.ok ? r.blob() : null, () => null).then((d) => d && URL.createObjectURL(d));
      if (!u) return; if (e.isConnected) { e.src = u; video.addEventListener('close', () => URL.revokeObjectURL(u), { once: true }); } else URL.revokeObjectURL(u);
    };
    video.querySelector('div').replaceChildren(e); video.showModal();
  };
});
if (cd) { $('#cik').hidden = false; $('#cik').onclick = () => cd.kapat(); }
$('#video-kapat').onclick = () => video.close(); video.onclose = () => { if (!video.open) video.querySelector('div').replaceChildren(); }; video.onclick = (e) => { if (e.target === video) video.close(); };

function kadraj() {
  const t = Math.tan(degToRad(16)), en = innerWidth / innerHeight;
  KADRAJ = SAHNE.map((s, i) => {
    if (s.saha) { const bos = clamp((yaziE[i].firstElementChild.offsetTop - 12) / innerHeight, 0.3, 0.75), pu = s.saha === 'puan'; return { bos, uz: Math.max((pu ? 0.58 : 0.66) / (t * en), (pu ? 1.05 : 1.12) / (t * bos)), h: V(0, pu ? 0.9 : 0.88, 0) }; }
    if (s.kadr) { const bos = clamp((yaziE[i].firstElementChild.offsetTop - 12) / innerHeight, 0.3, 0.75), [e, b, y, x = 0] = s.kadr; return { bos, uz: Math.max(e / (t * en), b / (t * bos)), h: V(x, y, 0) }; }
    const [ks, kn] = s.yer, g = s.robot.patla ? 0.95 : s.oyun === 'yanal' ? 0.85 : 0.56, sol = Math.min(-g, ks - 0.45), sag = Math.max(g, ks + 0.45);
    const bos = clamp((yaziE[i].firstElementChild.offsetTop - 12) / innerHeight, 0.3, 0.75), c = (sol + sag) / 2, a = degToRad(s.kam[0]);
    return { bos, uz: Math.max((sag - sol) / 2 / (t * en), 2.15 / 2 / (t * bos)) * 1.04 + Math.max(0, kn) * 0.75, h: V(Math.cos(a) * c, s.robot.patla ? 0.95 : 0.88, -Math.sin(a) * c) }; });
}
let kalite = 1, yavas = 0; // zayıf okul bilgisayarında ve 4K tahtada çözünürlük kendiliğinden düşer
function kaliteOlc(ms) { if (document.hidden || ms > 400) return; yavas = ms > 34 ? yavas + 1 : Math.max(0, yavas - 2); if (yavas > 50 && kalite > 0.45) { kalite *= 0.8; yavas = 0; cizer.setPixelRatio(Math.min(devicePixelRatio, mobil ? 1.75 : 2) * kalite); } }
function boyut() {
  if (saha) { const d = dik(); mOlcek = OLCEK * (d ? 0.64 : 1); saha.kok.rotation.y = d ? Math.PI / 2 : 0; saha.duzen(MASA / mOlcek - 0.36); }
  olc(); kadraj(); cizer.setPixelRatio(Math.min(devicePixelRatio, mobil ? 1.75 : 2) * kalite); cizer.setSize(innerWidth, innerHeight, false); kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix(); }

// ---- yükleme
const yukleyici = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), pay = [0, 0], cubukY = $('#yukleme progress');
const indir = (u, i, kg) => yukleyici.loadAsync(TABAN + u, (e) => { pay[i] = Math.min(1, e.loaded / kg); cubukY.value = pay[0] * 0.85 + pay[1] * 0.15; });
const MASA = 0.46; let lig, saha, mOlcek = OLCEK; const mP = V(0, 0, 0);
let robot, kar, alet = {}, toplar = [], konf;
const BOY = 0.86; // gerçek boyun biraz altında: robot ekranda büyük kalsın
const topG = new THREE.SphereGeometry(TOP_R, 28, 20);

function aletler() {
  const st = (c, m = 0, r = 0.5) => new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r }), mesh = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };
  const kg = new THREE.Group(), s = st('#17171b'), ac = st('#e9e6ef');
  kg.add(mesh(new THREE.CapsuleGeometry(0.026, 0.075, 6, 14).rotateZ(Math.PI / 2), s, 0, 0, 0)); for (const a of [-1, 1]) { const t = mesh(new THREE.CapsuleGeometry(0.019, 0.055, 6, 12), s, a * 0.066, -0.004, 0.026); t.rotation.set(1.1, 0, a * 0.25); kg.add(t); kg.add(mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.014, 16), ac, a * 0.027, 0.029, 0.006)); }
  kg.rotation.x = -0.35; 
  const ku = new THREE.Group(), al = st('#e8b53c', 0.9, 0.25); // kupa
  ku.add(mesh(new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.05, 0.02], [0.014, 0.035], [0.012, 0.075], [0.03, 0.1], [0.062, 0.15], [0.074, 0.23], [0.068, 0.23], [0.055, 0.155], [0, 0.115]].map((p) => new THREE.Vector2(...p)), 40), al, 0, 0, 0)); ku.children[0].material.side = THREE.DoubleSide;
  for (const a of [-1, 1]) { const t = mesh(new THREE.TorusGeometry(0.036, 0.007, 10, 24, Math.PI), al, a * 0.066, 0.175, 0); t.rotation.z = -a * Math.PI / 2; ku.add(t); }
  const fi = new THREE.Group(), y = st('#4c9a4a', 0, 0.8), k2 = st('#6f4a2c', 0, 0.9); // fidan
  fi.add(mesh(new THREE.CylinderGeometry(0.085, 0.062, 0.12, 28), st('#8a4fc0', 0, 0.7), 0, 0, 0), mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.01, 28), k2, 0, 0.057, 0), mesh(new THREE.CylinderGeometry(0.007, 0.01, 0.16, 10), k2, 0, 0.13, 0));
  for (let i = 0; i < 4; i++) fi.add(mesh(new THREE.ConeGeometry(0.105 - i * 0.022, 0.13 - i * 0.012, 9), y, 0, 0.2 + i * 0.068, 0));
  
  const tp = mesh(topG, topMalzeme, 0, 0, 0); tp.geometry = topG.clone().scale(1 / BOY, 1 / BOY, 1 / BOY);
  alet = { kumanda: kg, kupa: ku, fidan: fi, top: tp }; kar.k.govde.add(kg, fi, tp); kar.k.el_R.add(ku); ku.position.set(0, -0.1, 0.01); ku.rotation.set(Math.PI, 0, 0); for (const a in alet) { alet[a].visible = false; alet[a].userData.b = 0; }
}

// ---- uçan ve yuvarlanan toplar
function topAt(p, v, omur = 2.6) { let t = toplar.find((x) => !x.canli); if (!t) { if (toplar.length > 13) return; t = { m: new THREE.Mesh(topG, topMalzeme), v: V(0, 0, 0) }; t.m.castShadow = true; sahne.add(t.m); toplar.push(t); } t.canli = true; t.omur = omur; t.m.visible = true; t.m.position.copy(p); t.v.copy(v); t.m.scale.setScalar(1); t.hedef = null; return t; }
function toplarKare(dt) {
  for (const t of toplar) {
    if (!t.canli) continue; t.omur -= dt; const p = t.m.position;
    if (t.hedef) { t.u += dt / t.sure; const u = Math.min(t.u, 1); t.yol.getPoint(u, p); t.m.rotation.x += dt * 9; if (u >= 1) t.canli = t.m.visible = false; continue; }
    t.v.y -= 9.81 * dt; p.addScaledVector(t.v, dt); t.m.rotation.x += dt * 5;
    if (p.y < TOP_R && t.v.y < 0) { p.y = TOP_R; t.v.y *= -0.5; t.v.x *= 0.8; t.v.z *= 0.8; }
    if (t.omur < 0.35) t.m.scale.setScalar(Math.max(0.001, t.omur / 0.35)); if (t.omur <= 0) t.canli = t.m.visible = false;
  }
}
const atis = (hedefP, sure = 0.82) => { const { p } = robot.namlu(); topAt(p, V((hedefP.x - p.x) / sure, (hedefP.y - p.y) / sure + 4.905 * sure, (hedefP.z - p.z) / sure), sure + 0.02); };
function konfetiKur() { const n = 260, g = new THREE.PlaneGeometry(0.028, 0.016), m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); konf = new THREE.InstancedMesh(g, m, n); konf.frustumCulled = false; const c = ['#ffffff', '#c9a6ff', '#8f5bd0', '#ffd21a'].map((x) => new THREE.Color(x)); konf.userData.p = [...Array(n)].map((_, i) => { konf.setColorAt(i, c[i % 4]); return { x: (Math.random() - 0.5) * 4.4, z: (Math.random() - 0.3) * 3.4, y: Math.random() * 3.4, h: 0.35 + Math.random() * 0.4, f: Math.random() * 9 }; }); konf.visible = false; sahne.add(konf); }

// ---- sahne geçişi
const D = { kamA: 0, kamR: 4, kamY: 1.3, hedef: V(0, 0.8, 0), mH: V(0, 0, 0), karA: 0, karR: 1.2, karB: 0, kay: 0, r: {} };
const SR = SAHNE.reduce((a, s, i) => { const o = a[i - 1]; a.push({ kamA: o ? enYakin(o.kamA, s.kam[0]) : s.kam[0], karA: o ? enYakin(o.karA, s.kar[0]) : s.kar[0] }); return a; }, []);
const c1 = new THREE.Color(), c2 = new THREE.Color(), dik = () => innerWidth <= innerHeight;
let KADRAJ = []; // dikey ekranda robot ve karakter, yazının üstünde kalan alana sığdırılır
function hesapla(k) {
  const i = Math.min(Math.floor(k), SON - 1), f = k - i, u = smoothstep(f, 0.24, 0.84), a = SAHNE[i], b = SAHNE[i + 1], A = SR[i], B = SR[i + 1];
  D.kamA = lerp(A.kamA, B.kamA, u); D.kamR = lerp(a.kam[1], b.kam[1], u) + Math.sin(u * Math.PI) * 0.5; D.kamY = lerp(a.kam[2], b.kam[2], u);
  D.hedef.set(...a.kam[3]).lerp(V(...b.kam[3]), u); D.karA = lerp(A.karA, B.karA, u); D.karR = lerp(a.kar[1], b.kar[1], u) + Math.sin(u * Math.PI) * 0.25;
  D.karB = u < 0.5 ? a.kar[2] : b.kar[2]; const yk = (s) => (s.yan === 'sol' ? 1 : -1); D.kay = lerp(yk(a), yk(b), u);
  const ka = KADRAJ[i], kb = KADRAJ[i + 1]; D.mUz = lerp(ka.uz, kb.uz, u); D.mBos = lerp(ka.bos, kb.bos, u); D.mH.copy(ka.h).lerp(kb.h, u);
  for (const q in a.robot) D.r[q] = lerp(a.robot[q], b.robot[q], u); const kc = D.r.mini + D.r.lig + D.r.yol + D.r.har + D.r.odul; if (kc > 0.01 && (kc < 0.99 || D.r.mini < 0.99)) D.karR = Math.max(D.karR, 1.75 * Math.sin(u * Math.PI)); c1.set(a.zemin); c2.set(b.zemin); cizer.setClearColor(zeminR.copy(c1).lerp(c2, u));
  const n = u < 0.5 ? i : i + 1; if (n !== aktif) { aktif = n; secim.value = n; $('#geri').disabled = n === 0; $('#ileri').disabled = n === SON; $('meta[name=theme-color]').content = SAHNE[n].zemin; oyunT = 0; }
  yaziE.forEach((y, j) => { const o = j === i ? 1 - smoothstep(f, 0.14, 0.36) : j === i + 1 ? smoothstep(f, 0.66, 0.9) : 0; if (y._o !== o) { y._o = o; y.style.opacity = o; y.style.visibility = o > 0.01 ? 'visible' : 'hidden'; } });
}

let oyunT = 0, olayT = 0, zaman = 0, son = 0; const karP = V(0, 0, 0), karE = V(0, 0, 0), el1 = V(0, 0, 0), el2 = V(0, 0, 0), fare = { x: 0, y: 0 }, kafa = V(0, 0, 0), kamH = V(0, 0, 0); let isYon = 0, karYon = 0, hizY = 0, robX = 0, robYon = 0, ilk = true;
const canli = { alim: 0, taret: 0, patla: 0, top: 1, isik: 0, surus: [0, 0, 0, 0], alimHiz: 0, aticiHiz: 0 };
addEventListener('pointermove', (e) => { fare.x = e.clientX / innerWidth * 2 - 1; fare.y = e.clientY / innerHeight * 2 - 1; });
const denetim = new OrbitControls(kamera, tuval); Object.assign(denetim, { enabled: false, enableDamping: true, minDistance: 0.7, maxDistance: 11, maxPolarAngle: Math.PI * 0.52 });
const kd = (id) => +$('#k-' + id).value; let patlaO = 0;
$('#k-patla').addEventListener('input', () => { const y = kd('patla'), o = (1 + 0.85 * y) / (1 + 0.85 * patlaO), k = kamera.position.clone().sub(denetim.target).multiplyScalar(o); denetim.target.y += (y - patlaO) * 0.3; kamera.position.copy(denetim.target).add(k); patlaO = y; }); // parçalar açıldıkça kamera geri çekilir

function ciz(dt) {
  zaman += dt; oyunT += dt; const S = SAHNE[aktif], yerlesik = Math.abs(konum - aktif) < 0.2, oyun = incele ? null : yerlesik ? S.oyun : null;
  const r = incele ? { alim: kd('alim'), taret: kd('taret'), patla: kd('patla'), top: kd('patla') > 0.05 ? 0 : 1, isik: 0, don: 0, mini: 0, lig: 0, yol: 0, har: 0, odul: 0 } : { ...D.r };
  const mini = smoothstep(r.mini, 0, 1), ms = saha.durum, B = saha.biz; saha.kok.visible = mini > 0.02;
  if (saha.kok.visible) { saha.kok.scale.setScalar(mOlcek * lerp(0.35, 1, mini)); saha.kok.position.y = lerp(-0.5, MASA, mini); saha.kare(dt, S.saha, az); saha.etiket.visible = mini > 0.97; }
  for (const q of PARCALAR) { const g = lig[q].g, u = smoothstep(r[q], 0.5, 1); g.visible = u > 0.01; if (g.visible) { g.scale.setScalar(lerp(0.4, 1, u)); g.position.y = lerp(-0.7, 0, u); } }
  lig.kare(dt, oyun === 'lig' || oyun === 'yol' || oyun === 'odul' ? oyunT : 0, az);
  let isNo = -1; // sıralı anlatılan listelerde o an yanan madde
  if (oyun === 'kur') { const h7 = az ? 5 : (oyunT / 1.9) % 8; isNo = Math.min(4, Math.floor(h7 / 1.2)); r.patla = 1 - smoothstep(h7, 1.4, 5.2); r.top = smoothstep(h7, 5, 5.8); }
  if (oyun === 'isler') { isNo = az ? 0 : Math.floor(oyunT / 3.6) % 5; r.patla = isNo === 0 ? 0.45 : 0; r.top = isNo === 0 ? 0 : 1; r.isik = isNo === 2 ? 0.5 : 0; r.alim = isNo === 1 ? 0.5 + Math.sin(zaman * 3) * 0.5 : 0; }
  if (yerlesik && S.oyun !== 'mac') vurgula(S.oyun === 'kur' || S.oyun === 'isler' ? isNo : S.oyun === 'yol' ? lig.basamak : -1);
  if (oyun === 'lig') ligYaz(lig.tablo);
  if (oyun === 'mac') macYaz(ms);
  // karakter
  const v = 1 - Math.exp(-dt * 10); karP.copy(kutup(incele ? 115 : D.karA, incele ? 1.55 : D.karR));
  if (oyun === 'at' && !az) karP.x += Math.sin(oyunT * 1.1) * 0.5;
  const dx = karP.x - karE.x, dz = karP.z - karE.z, h = ilk ? 0 : Math.hypot(dx, dz) / Math.max(dt, 1e-3); hizY = lerp(hizY, h, v); karE.copy(karP); kar.kok.position.copy(karP);
  const yan = oyun === 'at', bakis = hizY > 0.35 && !yan ? Math.atan2(dx, dz) : degToRad(incele ? 60 : D.karB); let fark = ((bakis - karYon + Math.PI * 3) % (Math.PI * 2)) - Math.PI; karYon += ilk ? fark : fark * (1 - Math.exp(-dt * 8)); kar.kok.rotation.y = karYon;
  kar.k.bas.getWorldPosition(kafa); const by = Math.atan2(kamera.position.x - kafa.x, kamera.position.z - kafa.z) + (mobil ? 0 : fare.x * 0.35), rel = ((by - karYon + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  let poz = incele ? 'sun' : yerlesik || hizY < 0.35 ? S.kar[3] : 'dur'; if (S.sonra && yerlesik && oyunT > 2.4) poz = S.sonra; if (oyun === 'mac') poz = ms.bitti ? 'kutla' : ms.evre ? 'kumanda' : 'kavustur'; if (oyun === 'isler') poz = ['sunSag', 'sunSag', 'kumanda', 'kavustur', 'selam'][isNo]; if ((oyun === 'yol' && lig.basamak === 3) || (oyun === 'lig' && lig.tablo.bitti)) poz = 'kutla'; if (S.oyun === 'at' && yerlesik && Math.sin(oyunT * 0.55) < -0.72) poz = 'korun';
  const robotaBak = ['comel', 'yakala', 'sunSag', 'korun'].includes(poz) || (poz === 'kumanda' && S.oyun && S.oyun !== 'mac');
  kar.kare(dt, poz, hizY, robotaBak || Math.abs(rel) > 1.9 ? 0 : rel, mobil ? 0 : fare.y * 0.12, az);
  // elindekiler
  const istenen = !incele && yerlesik ? (S.oyun === 'mac' || S.oyun === 'isler') && poz !== 'kumanda' ? null : S.aletler : null;
  for (const a in alet) { const o = alet[a]; o.userData.b = lerp(o.userData.b, a === istenen ? 1 : 0, 1 - Math.exp(-dt * 10)); o.visible = o.userData.b > 0.02; o.scale.setScalar(Math.max(0.01, o.userData.b)); }
  kar.kok.updateMatrixWorld(true); el1.set(0, -0.075, 0).applyMatrix4(kar.k.el_L.matrixWorld); el2.set(0, -0.075, 0).applyMatrix4(kar.k.el_R.matrixWorld); kar.k.govde.worldToLocal(el1.add(el2).multiplyScalar(0.5));
  alet.kumanda.position.copy(el1).add(el2.set(0, 0.015, 0.02)); alet.fidan.position.copy(el1); alet.top.position.copy(el1); alet.top.position.y += oyun === 'zipla' && !az ? Math.abs(Math.sin(oyunT * 2.6)) * 0.5 : 0; alet.top.rotation.x = oyunT * 3;
  // robot
  const q = 1 - Math.exp(-dt * 6); let taret = r.taret;
  if (oyun === 'at' || oyun === 'izle') taret = THREE.MathUtils.radToDeg(Math.atan2(kar.kok.position.x, kar.kok.position.z - robot.d.taret.position.z)) - THREE.MathUtils.radToDeg(robYon);
  if (oyun === 'isler' && isNo === 2) taret = Math.sin(oyunT * 1.6) * 40;
  if (oyun === 'izle' && !az) taret += Math.sin(oyunT * 0.9) * 10; taret = clamp(taret, -90, 90);
  for (const [k2, h2] of [['alim', r.alim], ['taret', taret], ['patla', r.patla], ['top', r.top], ['isik', r.isik]]) canli[k2] = incele || ilk ? h2 : lerp(canli[k2], h2, q);
  const hx = oyun === 'yanal' && !az ? Math.sin(oyunT * 1.15) * 0.34 : 0, vx = (hx - robX) * Math.min(1, dt * 5); robX += vx; const wx = dt > 0 ? vx / dt / 0.076 : 0; robot.kok.position.set(robX, 0, 0); robot.kok.scale.setScalar(1);
  canli.surus = [-wx, wx, wx, -wx]; if (!incele && !az) robYon = r.don > 0.02 ? robYon + dt * 0.32 * r.don : enYakinR(robYon, 0, dt); else robYon = lerp(robYon, 0, q); robot.kok.rotation.y = robYon;
  if (oyun === 'isler' && isNo === 1) canli.surus = [9, 9, 9, 9]; isYon = lerp(isYon, oyun === 'isler' && isNo === 4 ? -0.75 : 0, q); robot.kok.rotation.y += isYon;
  if (mini > 0.001) { // büyük robot, makette bizim yerimize oturur
    saha.kok.updateMatrixWorld(true); saha.ic.localToWorld(mP.copy(B.p)); robot.kok.scale.setScalar(lerp(1, mOlcek * BUYUT, mini)); robot.kok.position.lerp(mP, mini); robot.kok.position.y += Math.sin(mini * Math.PI) * 0.55; robot.kok.rotation.y = lerp(robYon, B.y + saha.kok.rotation.y, mini);
    const w2 = B.atiyor ? 0 : B.hiz * 3; canli.surus = [w2, w2, w2, w2]; canli.alim = lerp(canli.alim, B.topluyor ? 1 : 0, q); canli.aticiHiz = B.atiyor ? 40 : 0;
  }
  const kc = PARCALAR.reduce((a, q) => a + r[q], 0); // robot, ağırlığı olan parçaların yuvalarına kayar
  if (kc > 0.001) {
    const w = mini + kc, u = smoothstep(Math.min(w, 1), 0, 1); yP.set(0, 0, 0); let ol = 0, yd = 0; if (mini > 0.001) { yP.addScaledVector(mP, mini / w); ol += mOlcek * BUYUT * mini / w; yd += (B.y + saha.kok.rotation.y) * mini / w; }
    for (const q of PARCALAR) if (r[q] > 0.001) { const o = lig[q]; o.g.updateMatrixWorld(true); o.g.localToWorld(yQ.copy(o.yuva)); yP.addScaledVector(yQ, r[q] / w); ol += o.olcek * r[q] / w; yd += o.don * r[q] / w; }
    robot.kok.position.lerpVectors(V(0, 0, 0), yP, u); robot.kok.position.y += Math.sin(u * Math.PI) * 0.55; robot.kok.scale.setScalar(lerp(1, ol, u)); robot.kok.rotation.y = lerp(robYon, yd, u);
  }
  canli.alimHiz = lerp(canli.alimHiz, oyun === 'topla' || (incele && r.alim > 0.6) ? 14 : 0, q); canli.aticiHiz = lerp(canli.aticiHiz, oyun === 'at' || olayT > zaman ? 40 : 0, q);
  if (!az) robot.don(dt, canli); robot.uygula(canli);
  robot.d.limelight.userData.isik.rotation.z = 0;
  // toplar
  if (oyun === 'at' && zaman > olayT - 0.6 && oyunT > 0.9 && !az) { if (!atis.son || zaman - atis.son > 1.15) { atis.son = zaman; atis(V(karP.x, poz === 'korun' ? 1.05 : 1.62, karP.z - 0.1)); } }
  if (oyun === 'topla' && oyunT > 0.7 && !az && (!topla.son || zaman - topla.son > 1.25)) topla();
  toplarKare(dt);
  konf.visible = oyun === 'konfeti' && !az; if (konf.visible) { const m = konfM; konf.userData.p.forEach((p, i) => { p.y -= p.h * dt; if (p.y < 0) p.y = 3.4; m.position.set(p.x + Math.sin(zaman + p.f) * 0.12, p.y, p.z); m.rotation.set(zaman * 2 + p.f, p.f, zaman * 1.3 + p.f); m.updateMatrix(); konf.setMatrixAt(i, m.matrix); }); konf.instanceMatrix.needsUpdate = true; }
  // kamera
  if (incele) { denetim.update(); const w = innerWidth, hh = innerHeight; if (dik()) kamera.setViewOffset(w, hh, 0, hh * 0.2, w, hh); else kamera.setViewOffset(w, hh, -w * 0.13, 0, w, hh); } else {
    const d = dik(), w = innerWidth, hh = innerHeight, a = D.kamA + (az || mobil ? 0 : fare.x * 2.2), uz = d ? D.mUz : D.kamR * Math.max(1, 1.72 / kamera.aspect); kamH.copy(d ? D.mH : D.hedef);
    kamera.position.copy(kutup(a, uz, d ? D.kamY * 1.25 : D.kamY)).add(V(kamH.x, 0, kamH.z)); kamera.lookAt(kamH);
    if (d) kamera.setViewOffset(w, hh, 0, hh * (0.5 - D.mBos / 2), w, hh); else kamera.setViewOffset(w, hh, -D.kay * w * 0.2, 0, w, hh);
  }
  ilk = false; cizer.render(sahne, kamera);
}
const PARCALAR = ['lig', 'yol', 'har', 'odul'], yP = V(0, 0, 0), yQ = V(0, 0, 0);
function haritaKur() { // robotumuz Çerkezköy'de durur
  const { har, har3, ic, yazi } = lig, ust = (x, y, h) => { const [a, c] = har3(x, y); return V(a, h, c); };
  for (const [ad, x, y, h, w, r] of [['Tekirdağ', 92, 74, 0.24, 400, '#2a1640'], ['Edirne', 45, 83, 0.18, 340, '#fff'], ['Kırklareli', 102, 24, 0.18, 440, '#fff'], ['İstanbul', 152, 62, 0.13, 400, '#2a1640']]) yazi(ic, ad, 0, 0, 0, 0.16, w, r, null).position.copy(ust(x, y, h));
  const c = ust(126, 57, 0.17); ic.updateMatrix(); har.yuva.copy(c.applyMatrix4(ic.matrix)); har.don = 0.35;
}
const ligS = document.querySelectorAll('#lig li'); let ligA = '';
function ligYaz(d) { // satırlar sıraya göre yer değiştirir
  const a = [d.mac, d.oynandi, d.bitti].join(); if (a === ligA) return; ligA = a;
  yazE('l-durum', d.bitti ? 'Altı maç sonunda sıralama' : `${d.mac + 1}. maç: ` + (d.oynandi ? { k: 'kırmızı kazandı', m: 'mavi kazandı', b: 'berabere' }[d.sonuc] : 'oynanıyor'));
  ligS.forEach((l, i) => { l.style.setProperty('--s', d.sira.indexOf(i)); l.dataset.r = d.bitti ? '' : d.kirmizi.includes(i) ? 'k' : 'm'; l.children[0].textContent = d.sira.indexOf(i) + 1; l.children[1].textContent = TAKIM[i]; l.children[2].textContent = !d.bitti && d.ek[i] ? '+' + d.ek[i] : ''; l.children[3].textContent = d.puan[i]; });
}
const HK = {}; // aynı değeri yeniden yazmamak için
const yazE = (id, v) => { if (HK[id] !== v) { HK[id] = v; $('#' + id).textContent = v; } };
let sonV = null; const liste = () => yaziE[aktif].querySelector('.sirali');
function vurgula(n) { const l = liste(); if (sonV && sonV.l === l && sonV.n === n) return; sonV = { l, n }; if (l) [...l.children].forEach((c, i) => c.classList.toggle('simdi', i === n)); }
function macYaz(m) { const k = Math.ceil(SURE - m.t); yazE('m-sure', Math.floor(k / 60) + ':' + String(k % 60).padStart(2, '0')); yazE('m-k', m.kirmizi); yazE('m-m', m.mavi); yazE('m-sonuc', m.bitti ? (m.kirmizi === m.mavi ? 'Berabere bitti' : (m.kirmizi > m.mavi ? 'Kırmızı' : 'Mavi') + ' ittifak kazandı') : ['Robot kendi başına', 'Kumanda öğrencilerde', 'Son 30 saniye'][m.evre]); $('#m-ilerle').style.transform = `scaleX(${m.t / SURE})`; vurgula(m.bitti ? -1 : m.evre); }
const konfM = new THREE.Object3D(), enYakinR = (a, b, dt) => { const f = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; return a + f * (1 - Math.exp(-dt * 5)); };
function topla() { topla.son = zaman; const x = (Math.random() - 0.5) * 0.3, t = topAt(V(0, 0, 0), V(0, 0, 0), 9); if (!t) return; const b = V(karP.x * 0.78, 0, karP.z * 0.78);
  t.hedef = 1; t.u = 0; t.sure = 1.7; t.yol = new THREE.CatmullRomCurve3([V(b.x, TOP_R, b.z), V(x, TOP_R, -0.95), V(x, 0.09, -0.68), V(x, 0.24, -0.5), V(x, 0.34, -0.36), V(x, 0.42, -0.2)]); }

// ---- inceleme
const PARCA = { taret: 'Taret: atıcıyı taşıyan ve hedefe dönen üst bölüm. Kırmızı tabla 200 dişli.', atici_teker: 'Atıcı tekerlekleri: turuncu, 4 inçlik yumuşak tekerlekler topu sıkıştırıp fırlatıyor. Hedef devri 4000 RPM.', taret_pinyon: 'Taret dişlisi: 19 dişli, 200 dişli tablayı çeviriyor.', tasiyici: 'Taşıyıcı: topu hazneden alıp yukarıdaki atıcıya kaldıran tekerlekler ve motor.', hazne: 'Hazne: şeffaf paneller, file ve turuncu şeritler topları robotun içinde tutuyor.', alim: 'Alım: dönen rulolar yerdeki topu içeri çekiyor.', piston: 'Pnömatik piston: basınçlı havayla alım kolunu indirip kaldırıyor.', sasi: 'Şasi: robotun taşıyıcı tabanı, sürüş motorları ve dişli kutuları burada.', cerceve: 'Çerçeve: üst modüllerin bağlandığı alüminyum profiller.', teker: 'Mecanum tekerlek: 45° açılı makaralar sayesinde robot yana da gidebiliyor.', tampon: 'Tampon: çarpışmalarda robotu koruyor. Rengi ittifaka göre kırmızı ya da mavi oluyor.', limelight: 'Limelight: sahadaki etiketleri tanıyan kamera. Tareti hedefe yönlendiren bilgi buradan geliyor.', hortum: 'Hava hortumları: pistonlara basınçlı hava taşıyor.' };
const isin = new THREE.Raycaster(), basla = { x: 0, y: 0 };
tuval.addEventListener('pointerdown', (e) => { basla.x = e.clientX; basla.y = e.clientY; });
tuval.addEventListener('pointerup', (e) => { if (!incele || Math.hypot(e.clientX - basla.x, e.clientY - basla.y) > 6) return; isin.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), kamera); const x = isin.intersectObject(robot.kok, true).filter((i) => i.object.isMesh && i.object.visible && !(i.object.material.opacity < 0.3 && i.object.geometry.type === 'ConeGeometry')); let o = (x.find((i) => !i.object.material.transparent) || x[0])?.object; while (o) { const k = Object.keys(PARCA).find((k2) => o.name === k2 || (['alim', 'piston', 'teker'].includes(k2) && o.name.startsWith(k2 + '_')) || robot.d[k2] === o); if (k) { $('#bilgi').textContent = PARCA[k]; return; } o = o.parent; } });
let geriY = 0, odak;
document.querySelectorAll('[data-incele]').forEach((b) => b.onclick = () => { odak = b; geriY = scrollY; incele = true; document.body.classList.add('incele'); $('#panel').hidden = false; denetim.enabled = true; ['patla', 'alim', 'taret'].forEach((q) => { $('#k-' + q).value = 0; }); patlaO = 0; kamera.position.set(1.5, 1.25, 2.3).multiplyScalar(dik() ? 1.75 : 1); denetim.target.set(0, 0.38, 0); denetim.update(); cizer.setClearColor('#dccff0'); $('#kapat').focus({ preventScroll: true }); });
function inceleKapat() { incele = false; document.body.classList.remove('incele'); $('#panel').hidden = true; denetim.enabled = false; scrollTo({ top: geriY, behavior: 'instant' }); odak?.focus({ preventScroll: true }); }
$('#kapat').onclick = inceleKapat;
$('#k-at').onclick = () => { const a = robot.taretAci; olayT = zaman + 1; atis(V(Math.sin(a) * 3.2, 0.1, Math.cos(a) * 3.2), 1.1); };

function dongu(t) { if (son) kaliteOlc(t - son); const dt = Math.min((t - son) / 1000 || 0.016, 0.05); son = t; hedefK = oku(); konum = az ? hedefK : lerp(konum, hedefK, 1 - Math.exp(-dt * 7)); if (Math.abs(konum - hedefK) < 0.0004) konum = hedefK; if (!incele) hesapla(konum); ciz(dt); }

async function basl() {
  const h = +location.hash.slice(1); // sunum modu açılırken adresi değiştirir, önce okunur
  const logo = new Image(); logo.src = TABAN + 'logo/logo-white.svg';
  const [g1, g2] = await Promise.all([indir('model/robot.glb', 0, 2.85e6), indir('model/karakter.glb', 1, 5.2e5), document.fonts.load('700 40px "Atkinson Hyperlegible"'), logo.decode().catch(() => 0)]);
  robot = await robotKur(g1); kar = karakterKur(g2); kar.logo(logo); kar.kok.scale.setScalar(BOY); saha = sahaKur(topMalzeme); aletler(); lig = ligKur(() => { const k = alet.kupa.clone(); k.visible = true; k.scale.setScalar(1); k.position.set(0, 0, 0); k.rotation.set(0, 0, 0); return k; }); haritaKur(); sahne.add(robot.kok, kar.kok, saha.kok, ...PARCALAR.map((q) => lig[q].g)); konfetiKur(); boyut(); addEventListener('resize', yenile); if (new URLSearchParams(location.search).has('sunum')) sunumAyarla(true);
  if (h) git(h - 1, true); addEventListener('hashchange', () => { const n = +location.hash.slice(1); if (n && !incele) git(n - 1, true); }); konum = oku(); hesapla(konum);
  await cizer.compileAsync(sahne, kamera); cizer.setAnimationLoop(dongu); $('#yukleme').classList.add('bitti'); setTimeout(() => $('#yukleme').remove(), 600);
  if (import.meta.env.DEV) window.g = { sunumAyarla, saha, robot, kar, sahne, kamera, cizer, D, canli, git, konumAl: () => konum, adimAt: (n = 60, dt = 1 / 60) => { for (let i = 0; i < n; i++) { hedefK = konum = oku(); hesapla(konum); ciz(dt); } } };
}
basl().catch((e) => { console.error(e); $('#yukleme').innerHTML = '<p>Sahne açılamadı. Sayfayı yenileyin ya da güncel bir tarayıcı kullanın.</p>'; });
