// GOAT öğrencisi: pozlar derece cinsinden, sol taraf için yazılır; sağ taraf kendiliğinden aynalanır.
import * as THREE from 'three';
const D = Math.PI / 180, { clamp, lerp } = THREE.MathUtils;
const KOL = ['kol', 'onkol', 'el', 'parmak', 'isaret'], BACAK = ['bacak', 'baldir', 'ayak'];
const sakin = { kol: [4, 0, 9], onkol: [-16, 0, 0], el: [0, 0, 0], parmak: [0, 0, -22], isaret: [0, 0, -14], bacak: [0, 6, 3], baldir: [3, 0, 0], ayak: [0, 0, 0] };
const yumruk = { parmak: [0, 0, -105], isaret: [0, 0, -105] };
const P = (o) => ({ govde: [0, 0, 0], bas: [0, 0, 0], ...o });
const belde = { kol: [22, -62, 42], onkol: [-98, 0, 0], ...yumruk };
export const POZ = {
  dur: P({}),
  selam: P({ bas: [0, 0, -5], R: { kol: [0, 90, 72], onkol: [-78, 0, 0], el: [0, 90, 0], parmak: [0, 0, 0], isaret: [0, 0, 0] }, L: belde }),
  anlat: P({ govde: [2, 8, 0], L: { kol: [-32, 25, 18], onkol: [-66, 0, 0], el: [0, 0, 0], parmak: [0, 0, -8] }, R: { kol: [-20, 20, 14], onkol: [-58, 0, 0], parmak: [0, 0, -12] } }),
  sun: P({ govde: [0, 8, 0], L: { kol: [-22, 60, 62], onkol: [-26, 0, 0], parmak: [0, 0, 0], isaret: [0, 0, 0] }, R: { kol: [0, 0, 12], onkol: [-22, 0, 0] } }),
  sunSag: P({ govde: [0, -8, 0], R: { kol: [-22, 60, 62], onkol: [-26, 0, 0], parmak: [0, 0, 0], isaret: [0, 0, 0] }, L: { kol: [0, 0, 12], onkol: [-22, 0, 0] } }),
  tut: P({ govde: [4, 0, 0], bas: [8, 0, 0], L: { kol: [-30, -34, 4], onkol: [-66, 0, 0], el: [0, 0, 0], parmak: [0, 0, -18] }, R: { kol: [-30, -34, 4], onkol: [-66, 0, 0], parmak: [0, 0, -18] } }),
  comel: P({ govde: [22, 0, 0], bas: [-14, 0, 0], L: { kol: [-42, 0, 6], onkol: [-30, 0, 0], bacak: [-96, 14, 8], baldir: [118, 0, 0] }, R: { kol: [-50, 0, 6], onkol: [-24, 0, 0], bacak: [-72, 14, 8], baldir: [112, 0, 0] } }),
  korun: P({ govde: [26, 0, 0], bas: [16, 0, 0], L: { kol: [-128, 30, 16], onkol: [-104, 0, 0], bacak: [-62, 8, 6], baldir: [88, 0, 0] }, R: { kol: [-128, 30, 16], onkol: [-104, 0, 0], bacak: [-62, 8, 6], baldir: [88, 0, 0] } }),
  yakala: P({ govde: [-8, 0, 0], bas: [-20, 0, 0], L: { kol: [-138, 0, 6], onkol: [-18, 0, 0], parmak: [0, 0, -12] }, R: { kol: [-138, 0, 6], onkol: [-18, 0, 0], parmak: [0, 0, -12] } }),
  kumanda: P({ govde: [4, 0, 0], bas: [14, 0, 0], L: { kol: [-20, -38, 5], onkol: [-80, 0, 0], ...yumruk }, R: { kol: [-20, -38, 5], onkol: [-80, 0, 0], ...yumruk } }),
  kutla: P({ govde: [-6, 0, 0], bas: [-14, 0, 0], L: { kol: [-10, 0, 158], onkol: [-14, 0, 0], ...yumruk }, R: { kol: [-10, 0, 158], onkol: [-14, 0, 0], ...yumruk } }),
  kavustur: P({ bas: [-3, 0, 0], L: { kol: [-34, -58, 12], onkol: [-98, 0, 0] }, R: { kol: [-40, -58, 12], onkol: [-96, 0, 0] } }),
  egil: P({ govde: [32, 0, 0], bas: [18, 0, 0], L: { kol: [-30, 0, 8], onkol: [-10, 0, 0] }, R: { kol: [-34, -58, 8], onkol: [-104, 0, 0] } }),
  tamam: P({ bas: [0, 0, 5], R: { kol: [-52, 10, 14], onkol: [-58, 0, 0], ...yumruk }, L: belde }),
};
const el = (poz, yan, k) => (poz[yan] && poz[yan][k]) || sakin[k];

export function karakterKur(gltf) {
  const kok = new THREE.Group(), k = {}; kok.name = 'karakter';
  gltf.scene.traverse((o) => { if (o.name.startsWith('k_')) k[o.name.slice(2)] = o; if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
  kok.add(gltf.scene);
  const renk = { Kabuk_Mor: ['#5b2f8c', 0.38], Kumas_Mor: ['#7343ad', 0.85], Kumas_Koyu: ['#352b46', 0.95], Koyu_Parca: ['#211c29', 0.5], Krem: ['#f6ecd6', 0.4] };
  gltf.scene.traverse((o) => { if (o.isMesh && renk[o.material.name]) { o.material.color.set(renk[o.material.name][0]); o.material.roughness = renk[o.material.name][1]; } });
  // eller kaymasın diye mekik dönüş sırası: önce kendi ekseni, sonra öne, sonra yana
  for (const y of 'LR') for (const n of [...KOL, ...BACAK]) k[n + '_' + y].rotation.order = 'ZXY';
  k.bas.rotation.order = 'YXZ'; k.govde.rotation.order = 'YXZ';
  const su = { govde: [0, 0, 0], bas: [0, 0, 0], L: {}, R: {} };
  for (const y of 'LR') for (const n of [...KOL, ...BACAK]) su[y][n] = [...sakin[n]];
  const s = { faz: 0, yuru: 0, bakis: [0, 0], t: 0 };
  const api = { kok, k, s };

  api.logo = (resim, sirt) => { // göğüste takım logosu, sırtta numara
    gltf.scene.traverse((o) => {
      if (!o.isMesh || !/^rozet/.test(o.name)) return;
      const g = /gogus/.test(o.name + o.parent.name), c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
      if (g) { const h = 470, w = h * 200 / 354; x.drawImage(resim, 256 - w / 2, 21, w, h); }
      else { x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '700 190px "Atkinson Hyperlegible"'; x.fillText('8092', 256, 250); x.font = '700 74px "Atkinson Hyperlegible"'; x.fillText('G.O.A.T.', 256, 350); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8;
      o.material = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }); o.castShadow = false;
    });
  };

  const hedef = [0, 0, 0];
  const ak = (dizi, h, q) => { for (let i = 0; i < 3; i++) dizi[i] += (h[i] - dizi[i]) * q; };
  api.kare = (dt, poz, hiz, bakYaw, bakPitch, sakinMod) => {
    s.t += dt; const p = POZ[poz] || POZ.dur, q = 1 - Math.exp(-dt * 7), t = sakinMod ? 0 : s.t;
    const yh = clamp(hiz / 1.1, 0, 1); s.yuru = lerp(s.yuru, yh, 1 - Math.exp(-dt * 9)); const w = s.yuru, kos = clamp((hiz - 1.6) / 1.8, 0, 1);
    s.faz += dt * (hiz > 0.05 ? 4.2 + Math.min(hiz, 4) * 1.9 : 0); const f = s.faz, n = Math.sin(t * 1.7), cos = Math.cos, sin = Math.sin;
    ak(su.govde, p.govde, q); ak(su.bas, p.bas, q);
    let ek = {}; // poza özel küçük hareketler
    if (poz === 'selam') ek = { R: { onkol: [sin(t * 7) * 15, 0, 0] } };
    if (poz === 'anlat') ek = { L: { onkol: [sin(t * 2.1) * 10, 0, 0], kol: [sin(t * 2.1) * 4, 0, 0] }, R: { onkol: [sin(t * 1.6 + 1) * 9, 0, 0] } };
    if (poz === 'kutla') ek = { L: { onkol: [sin(t * 9) * 10, 0, 0] }, R: { onkol: [sin(t * 9 + 1) * 10, 0, 0] } };
    if (poz === 'kumanda') ek = { L: { onkol: [sin(t * 5) * 2, 0, 0] }, R: { onkol: [sin(t * 6.1) * 2, 0, 0] } };
    const zip = poz === 'kutla' && !sakinMod ? Math.abs(sin(t * 5)) * 0.1 * (1 - w) : 0; let en = 9;
    for (const y of 'LR') {
      const a = y === 'L' ? 1 : -1, ff = f + (y === 'L' ? 0 : Math.PI);
      for (const nn of KOL) {
        ak(su[y][nn], el(p, y, nn), q); const v = su[y][nn], e = (ek[y] && ek[y][nn]) || [0, 0, 0], serbest = p[y] && p[y].kol ? 0.25 : 1;
        for (let i = 0; i < 3; i++) hedef[i] = v[i] + e[i] * (1 - w);
        if (nn === 'kol') { hedef[0] = lerp(hedef[0], sin(ff) * (24 + kos * 26), w * serbest); hedef[0] += n * 0.8; hedef[2] += n * 0.7; }
        if (nn === 'onkol') hedef[0] = lerp(hedef[0], -18 - kos * 62 + Math.min(0, sin(ff) * 14), w * serbest);
        k[nn + '_' + y].rotation.set(hedef[0] * D, hedef[1] * a * D, hedef[2] * a * D);
      }
      for (const nn of BACAK) ak(su[y][nn], el(p, y, nn), q);
      const B = su[y].bacak, C = su[y].baldir, bx = lerp(B[0], -sin(ff) * (24 + kos * 16) - 4 * w, w), bd = lerp(C[0], 8 + Math.max(0, cos(ff + 0.5)) * -0 + Math.max(0, sin(ff - 1.9)) * (44 + kos * 40), w);
      k['bacak_' + y].rotation.set(bx * D, B[1] * a * D, B[2] * a * (1 - w) * D); k['baldir_' + y].rotation.x = bd * D;
      const tab = -(bx + bd); k['ayak_' + y].rotation.set(lerp(tab, clamp(tab, -28, 22), w) * D, 0, -B[2] * a * (1 - w) * D);
      en = Math.min(en, -0.02 - 0.37 * cos(bx * D) - 0.36 * cos((bx + bd) * D) - 0.11); // kalçadan en alçak ayağa
    }
    k.kok.position.y = -en + zip; k.kok.rotation.set(w * (3 + kos * 7) * D, sin(f) * 5 * w * D, n * 0.35 * D);
    k.govde.rotation.set((su.govde[0] + n * 0.8) * D, su.govde[1] * D - sin(f) * 9 * w * D, su.govde[2] * D);
    const b = 1 - Math.exp(-dt * 5); s.bakis[0] = lerp(s.bakis[0], clamp(bakYaw, -1.05, 1.05), b); s.bakis[1] = lerp(s.bakis[1], clamp(bakPitch, -0.45, 0.4), b);
    k.bas.rotation.set(su.bas[0] * D + s.bakis[1], su.bas[1] * D + s.bakis[0] - k.govde.rotation.y * 0.6, su.bas[2] * D + sin(t * 0.9) * 0.012);
    // boynuzdaki robot kol: konuşurken oynar
    if (k.Kol_Eklem_1) { k.Kol_Uzuv_1.rotation.z = sin(t * 0.8) * 0.05; k.Kol_Eklem_1.rotation.z = sin(t * 1.1) * 0.16; k.Kol_Eklem_2.rotation.z = sin(t * 1.5 + 1) * 0.2; const c = Math.max(0, sin(t * 2.3)) * 0.25; k.Kol_Parmak_Ust.rotation.z = c; k.Kol_Parmak_Alt.rotation.z = -c; }
  };
  return api;
}
