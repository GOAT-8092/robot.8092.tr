// Masa üstü maket: 2026 REBUILT sahası ve üçe üç bir maç. Ölçüler metre, resmî oyun kitapçığından (16,54 x 8,07 m).
// x sahanın boyu (kırmızı taraf eksi), z eni. Bizim robotumuz kırmızı ittifakın 0 numaralı oyuncusu; gerçek modeli ana.js taşır.
import * as THREE from 'three';
const { lerp, clamp } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SURE = 160, HIZ = 4, OLCEK = 0.17, BUYUT = 1.25;
const BX = 8.27, BZ = 4.03, HX = 3.64, KIRMIZI = '#d3203a', MAVI = '#2467d6';
export const EVRE = [[0, 'otonom'], [20, 'suruculu'], [130, 'son']];
// Otonomu kırmızı önde bitirir, bu yüzden ilk vardiyada hedefi söner; sonra sırayla yanarlar.
const yanik = (s, t) => t < 30 || t >= 130 || (Math.floor((t - 30) / 25) % 2 === 1) === (s < 0);

function rota(s, z, tirman) { // [zaman, |x|, z, y] durakları ve atış aralıkları
  const k = [[0, 5.0, z, 0]], at = [], don = (t0, sure, toplaN) => { // sahanın ortasına git, topla, dön
    const a = sure / (toplaN + 3); k.push([t0 + a * 0.9, HX, z]); for (let i = 0; i < toplaN; i++) k.push([t0 + a * (2 + i), i % 2 ? 0.95 : 2.1, z + (i % 2 ? 0.25 : -0.2) * Math.sign(z)]); k.push([t0 + sure - a, HX, z], [t0 + sure, 5.7, z]); };
  at.push([1, s < 0 ? 7 : 5]); k.push([7, 5.0, z]); don(8, 13, 3); at.push([21, 29]); k.push([30, 5.7, z]);
  for (let i = 0; i < 4; i++) { const t = 30 + i * 25; if (yanik(s, t + 1)) { at.push([t, t + 8], [t + 21, t + 25]); k.push([t + 8, 5.7, z]); don(t + 8, 13, 2); k.push([t + 25, 5.7, z]); } else don(t, 24, 5); }
  at.push([130, tirman ? 141 : 157]); k.push([tirman ? 141 : 157, 5.7, z]);
  if (tirman) k.push([147, 7.45, tirman], [149, 7.45, tirman, 0], [154, 7.45, tirman, 0.75]);
  return { k, at };
}
const konum = (R, s, t, o) => { const k = R.k; let i = 0; while (i < k.length - 2 && t >= k[i + 1][0]) i++; const a = k[i], b = k[i + 1], u = clamp((t - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1), x = lerp(a[1], b[1], u), z = lerp(a[2], b[2], u);
  const tumsek = Math.abs(z) < 2.4 ? 0.165 * Math.max(0, 1 - Math.abs(x - HX) / 0.7) : 0; return o.set(s * x, lerp(a[3] || 0, b[3] || 0, u) + tumsek, z); };

export function etiket(metin, renk, zemin, w = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = 128; const x = c.getContext('2d');
  if (zemin) { x.fillStyle = zemin; x.beginPath(); x.roundRect(4, 4, w - 8, 88, 18); x.fill(); x.beginPath(); x.moveTo(w / 2 - 20, 90); x.lineTo(w / 2 + 20, 90); x.lineTo(w / 2, 122); x.fill(); }
  x.fillStyle = renk; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 72px "Atkinson Hyperlegible"'; x.fillText(metin, w / 2, 52);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, toneMapped: false, transparent: true })); s.renderOrder = 5; return s;
}

const TEKER = new THREE.CylinderGeometry(0.1, 0.1, 0.07, 14).rotateZ(Math.PI / 2);
export function kucukRobot(M, R, i) { // diğer takımların robotu; tamponu ittifak renginde
  const g = new THREE.Group(), kutu = (mt, x, y, z, w, h, d) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const tampon = kutu(R, 0, 0.13, 0, 0.86, 0.13, 0.86); kutu(M.koyu, 0, 0.21, 0, 0.66, 0.05, 0.66); for (const a of [-1, 1]) for (const b of [-1, 1]) { const t = new THREE.Mesh(TEKER, M.koyu); t.position.set(a * 0.3, 0.1, b * 0.3); g.add(t); }
  kutu(i % 2 ? M.alu : M.beyaz, 0, 0.3, -0.08, 0.5, 0.16, 0.42); kutu(M.koyu, 0, 0.42, 0.1, 0.26, 0.1, 0.26); kutu(M.alu, 0, 0.24, -0.4, 0.5, 0.06, 0.16);
  return { g, tampon };
}

export function sahaKur(topMalzeme) {
  const kok = new THREE.Group(), ic = new THREE.Group(); kok.add(ic); kok.visible = false;
  const m = (c, r = 0.7, ek = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...ek });
  const M = { hali: m('#8f929c', 0.95), govde: m('#34205a', 0.6), alu: m('#c9cdd2', 0.4, { metalness: 0.6 }), pc: m('#e4eef8', 0.1, { transparent: true, opacity: 0.22, depthWrite: false }), k: m(KIRMIZI), m: m(MAVI), koyu: m('#25232b', 0.6), beyaz: m('#f4f4f6') };
  const kutu = (g, mt, x, y, z, w, h, d) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); o.position.set(x, y, z); o.castShadow = mt !== M.pc; o.receiveShadow = true; g.add(o); return o; };
  kutu(ic, M.govde, 0, -0.2, 0, BX * 2 + 0.7, 0.34, BZ * 2 + 0.7); kutu(ic, M.hali, 0, -0.02, 0, BX * 2, 0.04, BZ * 2);
  const ayak = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.3, 1, 40), M.govde); ayak.castShadow = true; ic.add(ayak);
  kutu(ic, M.beyaz, 0, 0.004, 0, 0.06, 0.006, BZ * 2); for (const z of [-1, 1]) { kutu(ic, M.alu, 0, 0.5, z * BZ, BX * 2, 0.06, 0.06); kutu(ic, M.pc, 0, 0.25, z * BZ, BX * 2, 0.5, 0.03); }
  const isik = {};
  for (const s of [-1, 1]) {
    const R = s < 0 ? M.k : M.m, renk = s < 0 ? KIRMIZI : MAVI; kutu(ic, R, s * (HX + 0.62), 0.006, 0, 0.09, 0.008, BZ * 2);
    // oyuncu duvarı
    kutu(ic, M.alu, s * BX, 0.45, 0, 0.08, 0.9, BZ * 2); kutu(ic, M.pc, s * BX, 1.4, 0, 0.04, 1.0, BZ * 2); kutu(ic, R, s * BX, 1.95, 0, 0.12, 0.12, BZ * 2);
    // hedef (HUB): 1,19 m kare, ağzı 1,83 m yukarıda
    const h = new THREE.Group(); h.position.x = s * HX; ic.add(h); kutu(h, M.koyu, 0, 0.62, 0, 1.19, 1.24, 1.19); kutu(h, R, 0, 0.75, 0, 1.21, 0.34, 1.21);
    const huni = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.5, 0.56, 6, 1, true), m('#dfe3ea', 0.4, { side: THREE.DoubleSide })); huni.position.y = 1.53; huni.castShadow = true; h.add(huni);
    const l = new THREE.MeshBasicMaterial({ color: renk, toneMapped: false }), hal = new THREE.Mesh(new THREE.TorusGeometry(0.67, 0.075, 10, 6), l); hal.rotation.set(Math.PI / 2, 0, Math.PI / 6); hal.position.y = 1.83; h.add(hal);
    const hale = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.7, 1.3, 32, 1, true), new THREE.MeshBasicMaterial({ color: s < 0 ? '#ff5a6e' : '#5b9bff', transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); hale.position.y = 2.5; h.add(hale);
    isik[s] = { l, hale, acik: new THREE.Color(s < 0 ? '#ff4a5f' : '#4d92ff'), vur: 0 };
    for (const z of [-1, 1]) { // tümsek ve tünel
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.8, 0.165, 4, 1), R); b.geometry.rotateY(Math.PI / 4); b.scale.set(1, 1, 1.64); b.position.set(s * HX, 0.083, z * 1.52); b.receiveShadow = true; ic.add(b);
      kutu(ic, M.alu, s * HX, 0.66, z * 3.24, 0.5, 0.08, 1.58); kutu(ic, M.alu, s * HX, 0.33, z * 2.47, 0.5, 0.62, 0.06);
    }
    // kule
    const q = -s * 1.0; for (const d of [-0.42, 0.42]) kutu(ic, M.alu, s * 7.75, 0.99, q + d, 0.09, 1.98, 0.09); for (const y of [0.69, 1.14, 1.6]) kutu(ic, R, s * 7.75, y, q, 0.07, 0.07, 0.94);
  }
  // robotlar
  const oy = [];
  [[-1, 1.5, 0], [-1, -3.2, 0], [-1, 3.2, 1.0], [1, -1.5, 0], [1, 3.2, 0], [1, -3.2, -1.0]].forEach(([s, z, tir], i) => {
    const g = i ? kucukRobot(M, s < 0 ? M.k : M.m, i).g : new THREE.Group();
    g.scale.setScalar(BUYUT); ic.add(g); oy.push({ g, s, z, R: rota(s, z, tir), p: V(s * 5, 0, z), y: s < 0 ? Math.PI / 2 : -Math.PI / 2, atSon: 0, atiyor: false, topluyor: false });
  });
  const biz = etiket('8092', '#2a1640', '#ffd21a'); biz.scale.set(1.9, 0.95, 1); ic.add(biz);
  const arti = [...Array(8)].map(() => { const e = etiket('+1', '#2a1640', '#ffd21a', 128); e.visible = false; e.scale.set(0.8, 0.8, 1); ic.add(e); return { e, u: 1 }; });
  // yerdeki ve havadaki toplar
  const tg = new THREE.IcosahedronGeometry(0.1, 1), N = 190, H = 90, d = new THREE.Object3D(); let tohum = 7; const ras = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
  const yerde = new THREE.InstancedMesh(tg, topMalzeme, N), ucan = new THREE.InstancedMesh(tg, topMalzeme, H); for (const o of [yerde, ucan]) { o.castShadow = true; o.frustumCulled = false; ic.add(o); }
  const yt = [...Array(N)].map(() => ({ x: (ras() - 0.5) * 5, z: (ras() - 0.5) * 7.4, b: 1, bek: 0 })), ut = [...Array(H)].map(() => ({ u: 2, a: V(0, 0, 0), b: V(0, 0, 0), i: 0, say: false }));
  let mod = '', T = 0, bit = 0, sayac = 0, artiI = 0; const p = V(0, 0, 0), durum = { t: 0, evre: 0, kirmizi: 0, mavi: 0, bitti: false };
  const sifirla = () => { T = 0; bit = 0; durum.kirmizi = durum.mavi = 0; durum.bitti = false; ut.forEach((o) => { o.u = 2; }); };
  const api = { kok, ic, oy, durum, biz: oy[0], etiket: biz };
  api.duzen = (masa) => { ayak.scale.y = masa; ayak.position.y = -0.36 - masa / 2; };
  api.kare = (dt, yeniMod, az) => {
    if (yeniMod && yeniMod !== mod) { mod = yeniMod; sifirla(); if (az && mod !== 'ittifak') T = 62; }
    const oynuyor = mod === 'mac' || mod === 'saha'; sayac += dt;
    if (oynuyor && !az) { if (T < SURE) T = Math.min(SURE, T + dt * HIZ); else { durum.bitti = true; bit += dt; if (bit > 4.5) sifirla(); } }
    durum.t = T; durum.evre = T < 20 ? 0 : T < 130 ? 1 : 2;
    for (const s of [-1, 1]) { const y = mod === 'puan' ? s < 0 : mod === 'ittifak' ? true : yanik(s, T) && !durum.bitti, I = isik[s]; I.vur = Math.max(0, I.vur - dt * 5); I.y = y; I.l.color.copy(I.acik).multiplyScalar(y ? 1 + I.vur * 0.5 : 0.16); I.hale.visible = y; I.hale.material.opacity = 0.2 + I.vur * 0.25; }
    oy.forEach((o, i) => {
      const e = p.copy(o.p); let h = V(0, 0, 0); o.atiyor = false; o.topluyor = false;
      if (oynuyor) { konum(o.R, o.s, T, h); o.atiyor = !durum.bitti && o.R.at.some(([a, b]) => T >= a && T < b); o.topluyor = Math.abs(h.x) < 2.6; }
      else if (mod === 'puan') { h.set(o.s * (i ? 7.1 : 6.1), 0, o.z); o.atiyor = !i; }
      else { h.set(o.s * 5.2, 0, o.z); if (!az) { const f = (sayac * 0.55) % 2, sira = o.s < 0 ? f : f - 1; if (sira > 0 && sira < 1) h.y = Math.abs(Math.sin(sira * Math.PI * 2)) * 0.45; } }
      const q = az ? 1 : 1 - Math.exp(-dt * 14); o.p.lerp(h, q); const dx = o.p.x - e.x, dz = o.p.z - e.z, hz = Math.hypot(dx, dz) / Math.max(dt, 1e-3);
      const yon = o.atiyor || hz < 0.4 || !oynuyor ? Math.atan2(o.s * HX - o.p.x, -o.p.z) : Math.atan2(dx, dz) + (o.topluyor && !i ? Math.PI : 0); // bizim alım arkada
      const f = ((yon - o.y + Math.PI * 5) % (Math.PI * 2)) - Math.PI; o.y += f * (az ? 1 : 1 - Math.exp(-dt * 9)); o.g.position.copy(o.p); o.g.rotation.y = o.y; o.hiz = hz;
      const ara = mod === 'puan' ? 0.62 : 0.21; if (o.atiyor && !az && sayac - o.atSon > ara + i * 0.013) { o.atSon = sayac; const t = ut.find((x) => x.u >= 1); if (t) { t.u = 0; t.i = o.s; t.say = isik[o.s].y; t.a.copy(o.p); t.a.y += i ? 0.6 : 0.95; t.b.set(o.s * HX + (Math.random() - 0.5) * 0.5, 1.75, (Math.random() - 0.5) * 0.5); } }
    });
    biz.position.copy(oy[0].p); biz.position.y += 1.95 + (az ? 0 : Math.sin(sayac * 3) * 0.08);
    for (const a of arti) { if (a.u >= 1) { a.e.visible = false; continue; } a.u += dt * 1.1; a.e.visible = true; a.e.position.y = 2.5 + a.u * 1.1; a.e.material.opacity = 1 - a.u * a.u; }
    ut.forEach((o, i) => { if (o.u < 1) { o.u += dt / 0.6; if (o.u >= 1) { isik[o.i].vur = 1; if (o.say && !durum.bitti) { durum[o.i < 0 ? 'kirmizi' : 'mavi']++; if (mod === 'puan') { const a = arti[artiI++ % 8]; a.u = 0; a.e.position.set(o.i * HX + (artiI % 3 - 1) * 0.35, 2.5, 0); } } } }
      if (o.u < 1) { d.position.lerpVectors(o.a, o.b, o.u); d.position.y += Math.sin(o.u * Math.PI) * 1.25; d.scale.setScalar(1); } else d.scale.setScalar(0); d.updateMatrix(); ucan.setMatrixAt(i, d.matrix); }); ucan.instanceMatrix.needsUpdate = true;
    yt.forEach((o, i) => { if (o.bek > 0) o.bek -= dt; else if (oynuyor && oy.some((r) => Math.abs(r.p.x - o.x) < 0.62 && Math.abs(r.p.z - o.z) < 0.62)) o.bek = 2.2 + (i % 7) * 0.35; o.b = lerp(o.b, o.bek > 0 ? 0 : 1, 1 - Math.exp(-dt * 12)); d.position.set(o.x, 0.09, o.z); d.scale.setScalar(o.b); d.updateMatrix(); yerde.setMatrixAt(i, d.matrix); }); yerde.instanceMatrix.needsUpdate = true;
  };
  return api;
}
