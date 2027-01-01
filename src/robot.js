// Robot: CAD'den gelen gruplar + fotoğraflarda olup CAD'de olmayan parçalar (hazne, şerit, file, tampon, Limelight).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// CAD milimetresinden (x ön, y yan, z yukarı) sahne metresine (z ön, x yan, y yukarı)
export const cad = (x, y, z) => new THREE.Vector3((y + 7.25) / 1000, (z + 117.7) / 1000, (x - 1.25) / 1000);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TAM = Math.PI * 2;
export const TOP_R = 0.075;

const mat = {
  alu: new THREE.MeshStandardMaterial({ color: '#c9cdd2', metalness: 0.85, roughness: 0.36 }),
  serit: new THREE.MeshStandardMaterial({ color: '#ff6a1f', roughness: 0.75, side: THREE.DoubleSide }),
  pc: new THREE.MeshStandardMaterial({ color: '#dcebf5', roughness: 0.06, transparent: true, opacity: 0.17, side: THREE.DoubleSide, depthWrite: false }),
  file: new THREE.LineBasicMaterial({ color: '#f3f1ea' }),
  bant: new THREE.MeshStandardMaterial({ color: '#1e4fae', roughness: 0.5 }),
  tampon: new THREE.MeshStandardMaterial({ color: '#c8142a', roughness: 0.92 }),
  siyah: new THREE.MeshStandardMaterial({ color: '#17171b', roughness: 0.5 }),
  gri: new THREE.MeshStandardMaterial({ color: '#a7acb3', roughness: 0.45, metalness: 0.3 }),
  led: new THREE.MeshBasicMaterial({ color: '#62ff7d' }),
  hortum: new THREE.MeshStandardMaterial({ color: '#1c7fe0', roughness: 0.4 }),
  top: new THREE.MeshStandardMaterial({ color: '#ffd21a', roughness: 0.85 }),
};
export const topMalzeme = mat.top;

function kutu(g, m, a, b, r = 0) { // CAD köşelerinden kutu
  const p = cad(...a), q = cad(...b), s = q.clone().sub(p);
  const w = Math.abs(s.x), h = Math.abs(s.y), d = Math.abs(s.z);
  const k = new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 5, r) : new THREE.BoxGeometry(w, h, d), m);
  k.position.copy(p).add(q).multiplyScalar(0.5); k.castShadow = m !== mat.pc; k.receiveShadow = true; g.add(k); return k;
}

function yazi(metin, w = 1024, h = 256, renk = '#fff', boy = 210) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = renk; x.font = `700 ${boy}px "Atkinson Hyperlegible", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(metin, w / 2, h / 2 + 8);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const resim = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });

async function sponsorPaneli() { // robotun yan panelindeki çıkartmalar
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1600; const x = c.getContext('2d');
  const koy = async (dosya, X, Y, W, H, zemin) => {
    const i = await resim(import.meta.env.BASE_URL + 'logo/' + dosya); if (!i) return;
    if (zemin) { x.fillStyle = zemin; x.fillRect(X, Y, W, H); }
    const iw = i.naturalWidth || 300, ih = i.naturalHeight || 100, p = 0.84, s = Math.min(W * p / iw, H * p / ih);
    x.drawImage(i, X + (W - iw * s) / 2, Y + (H - ih * s) / 2, iw * s, ih * s);
  };
  x.translate(0, -260);
  await koy('AsosProcess.jpg', 40, 500, 420, 200, '#fff'); await koy('Indcomach.png', 40, 730, 440, 140, '#fff');
  await koy('CetinGroup.png', 520, 600, 450, 210, '#fff'); await koy('Politem.png', 40, 900, 400, 140, '#fff');
  await koy('Cemobsan.jpg', 520, 840, 450, 170, '#fff'); await koy('SarayAluminyum.svg', 40, 1070, 440, 150, '#fff'); await koy('ButanMakina.png', 520, 1040, 450, 150, '#fff');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function hazne() {
  const g = new THREE.Group(), U = 644, on = 8, arka = -350, y0 = -344, y1 = 329, b = 30;
  for (const [x, y, z0] of [[on, y0, 75], [on, y1 - b, 75], [on, y0 + 118, 75], [arka, y0, 75], [arka, y1 - b, 75]]) {
    kutu(g, mat.alu, [x, y, z0], [x + b, y + b, U]); kutu(g, mat.bant, [x - 2, y - 2, U - 46], [x + b + 2, y + b + 2, U - 24]);
  }
  kutu(g, mat.alu, [arka, y0, U], [arka + b, y1, U + b]);
  for (const y of [y0 + 5, y1 - 11]) kutu(g, mat.alu, [arka + b, y, U - 8], [on, y + 6, U - 2]);
  for (let i = 0; i < 5; i++) { const z = U - 40 - i * 55; kutu(g, mat.serit, [on + b, y0 + 8, z], [on + b + 1.6, y1 - 8, z + 38]); }
  for (const y of [y0 + 13, y1 - 16]) kutu(g, mat.pc, [arka + b, y, 175], [on, y + 3, U - 4]);
  for (const y of [y0 + 4, y1 - 4]) for (const x of [arka + 15, on + 15]) kutu(g, mat.bant, [x - 17, y - 9, 214], [x + 17, y + 9, 226]);
  const n = []; const ag = (f, a, c) => { // file: baklava örgü
    for (let i = 0; i < a; i++) for (let j = 0; j < c; j++) n.push(f(i / a, j / c), f((i + 1) / a, (j + 1) / c), f((i + 1) / a, j / c), f(i / a, (j + 1) / c)); };
  ag((u, v) => cad(arka + 4 + Math.sin(u * 9) * 3, y0 + 30 + u * (y1 - y0 - 60), 300 + v * (U - 300)), 9, 5);
  ag((u, v) => cad(arka + 30 + v * (on - arka - 20), y0 + 20 + u * (y1 - y0 - 40), U - 8 - 26 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v)), 9, 5);
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(n), mat.file)); return g;
}

function tamponlar() {
  const g = new THREE.Group(), z0 = -84, z1 = 36, k = 78, X0 = -360, X1 = 363, Y0 = -346, Y1 = 331, e = 5;
  const parca = [
    ['on', kutu(new THREE.Group(), mat.tampon, [X1 + e, Y0 - k, z0], [X1 + k, Y1 + k, z1], 0.026), V(0, 0, 1)],
    ['arka', kutu(new THREE.Group(), mat.tampon, [X0 - k, Y0 - k, z0], [X0 - e, Y1 + k, z1], 0.026), V(0, 0, -1)],
    ['sol', kutu(new THREE.Group(), mat.tampon, [X0, Y1 + e, z0], [X1, Y1 + k, z1], 0.026), V(1, 0, 0)],
    ['sag', kutu(new THREE.Group(), mat.tampon, [X0, Y0 - k, z0], [X1, Y0 - e, z1], 0.026), V(-1, 0, 0)],
  ];
  const t = yazi('8092', 640, 256, '#fff', 250);
  for (const [, m, yon] of parca) {
    m.userData.yon = yon; g.add(m);
    const y = new THREE.Mesh(new THREE.PlaneGeometry(0.255, 0.102), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }));
    const yari = new THREE.Vector3(); m.geometry.computeBoundingBox(); m.geometry.boundingBox.getSize(yari).multiplyScalar(0.5);
    y.position.copy(yon).multiply(yari).multiplyScalar(1.006); y.rotation.y = Math.atan2(yon.x, yon.z); m.add(y);
  }
  return g;
}

function solma() { // ışık huzmesi uca doğru kaybolur
  const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c);
}

function limelight() {
  const g = new THREE.Group();
  kutu(g, mat.alu, [330, -300, 280], [360, -160, 310]);
  kutu(g, mat.gri, [338, -300, 312], [372, -195, 366], 0.006);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) for (const s of [0, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 8, 8), mat.led); l.position.copy(cad(372, -290 + s * 65 + j * 12, 325 + i * 13)); g.add(l); }
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 20), mat.siyah); m.rotation.x = Math.PI / 2; m.position.copy(cad(374, -247, 339)); g.add(m);
  const isik = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.75, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#7dff94', alphaMap: solma(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  isik.geometry.translate(0, -0.875, 0); isik.position.copy(cad(376, -247, 339)); isik.rotation.x = -Math.PI / 2; g.add(isik); g.userData.isik = isik; return g;
}

function hortumlar() {
  const g = new THREE.Group();
  const yol = [[[320, -250, 40], [345, -290, 150], [250, -300, 210], [60, -300, 190], [-90, -285, 130]], [[330, 210, 60], [350, 250, 170], [270, 290, 200], [60, 290, 180], [-90, 255, 130]], [[300, -120, 50], [345, -40, 60], [350, 90, 55], [300, 200, 70]]];
  for (const n of yol) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n.map((p) => cad(...p))), 40, 0.0032, 7), mat.hortum); m.castShadow = true; g.add(m); }
  return g;
}

export async function robotKur(gltf, golge = true) {
  const kok = new THREE.Group(); kok.name = 'robot_kok'; const d = {};
  const saydam = {};
  gltf.scene.traverse((o) => {
    if (o.isMesh) {
      const m = o.material; o.castShadow = golge && !m.transparent; o.receiveShadow = true;
      if (m.transparent && !saydam[m.name]) { saydam[m.name] = m; m.depthWrite = false; m.side = THREE.DoubleSide; }
    } else if (o.name) d[o.name] = o;
  });
  kok.add(gltf.scene);
  const ek = { hazne: hazne(), tampon: tamponlar(), limelight: limelight(), hortum: hortumlar() };
  for (const k in ek) { kok.add(ek[k]); d[k] = ek[k]; }
  sponsorPaneli().then((t) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.469), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, side: THREE.FrontSide }));
    p.position.copy(cad(-160, 327, 408)); p.rotation.y = Math.PI / 2; ek.hazne.add(p);
  });

  // hazneye dizilen toplar
  const topG = new THREE.SphereGeometry(TOP_R, 28, 20);
  const yuva = [[-255, -235, 270], [-255, -80, 262], [-255, 75, 262], [-255, 228, 270], [-95, -235, 262], [-95, -78, 285], [-95, 80, 285], [-95, 230, 262], [-180, -160, 392], [-175, 0, 396], [-180, 155, 392]];
  const dolu = yuva.map((p) => { const m = new THREE.Mesh(topG, mat.top); m.position.copy(cad(...p)); m.castShadow = true; m.receiveShadow = true; ek.hazne.add(m); return m; });

  // durağan konumlar: parçalama ve çeviri bunların üstüne eklenir
  const dur = {}; for (const k in d) dur[k] = d[k].position.clone();
  const patlama = { taret: V(0, 0.62, 0.1), tasiyici: V(0, 0.27, 0.34), taret_pinyon: V(0.2, 0.42, 0.42), hazne: V(0, 0.55, -0.42), cerceve: V(0, 0.15, 0), alim_kol: V(0, 0.2, -0.62), alim_sabit: V(0, 0.2, -0.34), piston_govde_sol: V(0.32, 0.22, -0.3), piston_mil_sol: V(0.32, 0.22, -0.42), piston_govde_sag: V(-0.32, 0.22, -0.3), piston_mil_sag: V(-0.32, 0.22, -0.42), limelight: V(-0.22, 0.4, 0.45), hortum: V(0, 0.15, 0.1),
    teker_on_sol: V(0.26, 0, 0.12), teker_on_sag: V(-0.26, 0, 0.12), teker_arka_sol: V(0.26, 0, -0.12), teker_arka_sag: V(-0.26, 0, -0.12) };
  const tDur = ek.tampon.children.map((m) => m.position.clone());

  // piston: gövde şasideki mafsaldan, mil koldaki gözden döner
  const G = [-92, 0, 95], K = [-338, 0, 245], PV = [-358.5, 0, 145];
  const pis = ['sol', 'sag'].map((y) => ({ g: d['piston_govde_' + y], m: d['piston_mil_' + y] }));
  const dz = (a, b) => Math.atan2(b[2] - a[2], b[0] - a[0]), aci0 = dz(G, K);
  const etrafinda = (o, dur0, p, a, kay) => { // CAD xz düzleminde p noktası etrafında a kadar döndür
    const c = cad(p[0], 0, p[2]); c.x = 0; const s = dur0.clone(); const x = s.x; s.x = 0; s.sub(c).applyAxisAngle(V(1, 0, 0), -a).add(c); s.x = x; o.position.copy(s).add(kay); o.rotation.x = -a; };

  const api = { kok, d, dolu, teker: 0, taretAci: 0, atici: 0, alimDon: 0 };
  api.uygula = (s) => { // s: {alim 0..1 açık, taret derece, patla 0..1, top 0..1, isik 0..1}
    const e = s.patla, y = new THREE.Vector3();
    for (const k in patlama) if (d[k]) d[k].position.copy(dur[k]).addScaledVector(patlama[k], e);
    ek.tampon.children.forEach((m, i) => m.position.copy(tDur[i]).addScaledVector(m.userData.yon, e * 0.42));
    // 0 kapalı (yukarıda), 1 açık (0803REV1 çizimindeki indirilmiş konum)
    const r = (-62 + 78 * s.alim) * Math.PI / 180;
    d.alim_kol.rotation.x = -r;
    const u = [K[0] - PV[0], K[2] - PV[2]], K2 = [PV[0] + u[0] * Math.cos(r) - u[1] * Math.sin(r), 0, PV[2] + u[0] * Math.sin(r) + u[1] * Math.cos(r)];
    const da = dz(G, K2) - aci0;
    pis.forEach(({ g, m }, i) => {
      const yan = i ? 'sag' : 'sol'; etrafinda(g, dur['piston_govde_' + yan], G, da, y.copy(patlama['piston_govde_' + yan]).multiplyScalar(e));
      const t = cad(K2[0], 0, K2[2]).sub(cad(K[0], 0, K[2])); t.x = 0; etrafinda(m, dur['piston_mil_' + yan], K, da, y.copy(patlama['piston_mil_' + yan]).multiplyScalar(e).add(t));
    });
    d.taret.rotation.y = Math.PI / 2 + s.taret * Math.PI / 180; api.taretAci = s.taret * Math.PI / 180;
    if (d.taret_pinyon) d.taret_pinyon.rotation.y = -(s.taret * Math.PI / 180) * 200 / 19;
    dolu.forEach((m, i) => { const v = THREE.MathUtils.clamp(s.top * dolu.length - i, 0, 1); m.scale.setScalar(Math.max(v, 0.0001)); m.visible = v > 0.01; });
    ek.limelight.userData.isik.material.opacity = 0.42 * s.isik;
  };
  api.don = (dt, s) => { // sürekli dönen parçalar. s.surus = {sol ön, sağ ön, sol arka, sağ arka} rad/s
    const T = ['teker_on_sol', 'teker_on_sag', 'teker_arka_sol', 'teker_arka_sag']; T.forEach((k, i) => { d[k].rotation.x = (d[k].rotation.x + s.surus[i] * dt) % TAM; });
    if (d.alim_rulo) d.alim_rulo.rotation.x -= s.alimHiz * dt; if (d.alim_yildiz) d.alim_yildiz.rotation.x -= s.alimHiz * 1.3 * dt;
    d.atici_teker.rotation.z -= s.aticiHiz * dt;
  };
  const uc = V(0, 0, 0);
  api.namlu = () => { // topun çıkış noktası ve yönü (dünya)
    const a = api.taretAci, p = d.taret.getWorldPosition(uc.clone()); const ileri = V(Math.sin(a), 0, Math.cos(a)).applyQuaternion(kok.quaternion);
    return { p: p.addScaledVector(ileri, 0.10).add(V(0, 0.27, 0)), yon: ileri };
  };
  return api;
}
