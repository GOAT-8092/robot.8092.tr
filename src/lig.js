// Lig anlatımının üç boyutlu parçaları: puan sütunları, şampiyona basamakları, Trakya haritası ve ödül puanları.
// Her parça bir grup ve robotumuzun üstünde durduğu bir yuva verir; gerçek robotu yuvaya ana.js taşır.
import * as THREE from 'three';
import { etiket, kucukRobot } from './saha.js';
import ILLER from './trakya.js';
const { lerp, smoothstep } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z);
const MOR = '#7e46a8', KOYU = '#34205a', SARI = '#ffd21a', KIRMIZI = '#d3203a', MAVI = '#2467d6';

// Örnek altı takım. Sıra: 8092, A, B, C, D, E. Her maç: kırmızı ittifak ve sonucu (k: kırmızı, m: mavi, b: berabere)
export const TAKIM = ['8092', 'Takım A', 'Takım B', 'Takım C', 'Takım D', 'Takım E'];
const MACLAR = [[[0, 1, 2], 'k'], [[0, 3, 4], 'm'], [[0, 2, 5], 'b'], [[0, 1, 3], 'k'], [[0, 4, 2], 'k'], [[0, 3, 5], 'k']];
const TUR = 3.4, SONUC = 1.5, BEKLE = 5;
export function puanDurumu(t) { // t saniyedeki tablo
  const son = MACLAR.length, x = t % (son * TUR + BEKLE), mac = Math.min(son - 1, Math.floor(x / TUR)), oynandi = x >= son * TUR || x - mac * TUR > SONUC, bitti = x >= son * TUR;
  const puan = TAKIM.map(() => 0), ek = TAKIM.map(() => 0);
  MACLAR.slice(0, mac + (oynandi ? 1 : 0)).forEach(([k, s], n) => TAKIM.forEach((_, i) => { const e = s === 'b' ? 1 : (s === 'k') === k.includes(i) ? 3 : 0; puan[i] += e; if (n === mac) ek[i] = e; }));
  const sira = TAKIM.map((_, i) => i).sort((a, b) => puan[b] - puan[a] || a - b);
  return { mac, oynandi, bitti, puan, ek, sira, kirmizi: MACLAR[mac][0], sonuc: MACLAR[mac][1] };
}

export function ligKur(kupaYap) {
  const m = (c, r = 0.6, ek = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...ek });
  const M = { k: m(KIRMIZI, 0.7), m: m(MAVI, 0.7), koyu: m('#25232b'), alu: m('#c9cdd2', 0.4, { metalness: 0.6 }), beyaz: m('#f4f4f6') };
  const kutu = (g, mt, x, y, z, w, h, d) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const sutun = (g, mt, x, w) => { const o = kutu(g, mt, x, 0, 0, w, 1, w); o.geometry.translate(0, 0.5, 0); return o; };
  const yazi = (g, metin, x, y, z, b, w = 256, renk = '#2a1640', zemin = SARI) => { const e = etiket(metin, renk, zemin, w); e.scale.set(b * w / 128, b, 1); e.position.set(x, y, z); g.add(e); return e; };
  const parca = () => { const g = new THREE.Group(); g.visible = false; return { g, yuva: V(0, 0, 0), don: 0, olcek: 0.34 }; };

  // 1. puan sütunları
  const lig = parca(), ADIM = 0.33, xs = (i) => (i - 2.5) * ADIM - 0.12, H = (p) => 0.2 + p * 0.058;
  kutu(lig.g, m(KOYU), -0.12, 0.03, 0, ADIM * 6 + 0.12, 0.06, 0.5);
  const yerler = [2, 0, 4, 1, 5, 3]; // sütunun soldan yeri, takım sırasına göre
  const sut = TAKIM.map((ad, i) => { const x = xs(yerler[i]), s = sutun(lig.g, m(i ? MOR : SARI), x, 0.27), r = i ? kucukRobot(M, M.k, i) : null; if (r) { r.g.scale.setScalar(0.29); lig.g.add(r.g); }
    const e = [1, 3].map((n) => { const q = yazi(lig.g, '+' + n, x, 0, 0.1, 0.2, 128); q.visible = false; return q; }); return { x, s, r, e, h: H(0) }; });

  // 2. şampiyona basamakları
  const yol = parca(), BAS = [0.16, 0.36, 0.56, 0.84], bx = (i) => -0.95 + i * 0.52; yol.olcek = 0.42;
  BAS.forEach((h, i) => { const s = sutun(yol.g, m(i === 3 ? SARI : ['#8f5bd0', '#a878dd', '#c39bea'][i]), bx(i), 0.5); s.scale.y = h; yazi(yol.g, String(i + 1), bx(i), h * 0.5, 0.27, 0.2, 128, i === 3 ? '#2a1640' : '#fff', null); });
  const kupa = kupaYap(); kupa.scale.setScalar(1.5); kupa.position.set(bx(3) + 0.02, BAS[3], -0.08); yol.g.add(kupa);

  // 3. Trakya haritası
  const har = parca(), OL = 0.0152, mx = 100, my = 60, ic = new THREE.Group(); har.g.add(ic); har.olcek = 0.3; ic.position.set(0, 0.42, 0); ic.rotation.x = 0.42;
  const ilG = (id, renk, h, sec) => { for (const d of sec ? [ILLER[id][sec]] : ILLER[id]) { const s = new THREE.Shape(); for (let i = 0; i < d.length; i += 2) s[i ? 'lineTo' : 'moveTo']((d[i] - mx) * OL, -(d[i + 1] - my) * OL); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.006, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); const o = new THREE.Mesh(g, m(renk, 0.75)); o.castShadow = o.receiveShadow = true; ic.add(o); } };
  ilG('istanbul-avrupa', '#9c8bb4', 0.05); ilG('canakkale', '#9c8bb4', 0.05, 1); ilG('edirne', '#6b3a9c', 0.1); ilG('kirklareli', '#8450b5', 0.1); ilG('tekirdag', SARI, 0.16);
  const har3 = (x, y) => [(x - mx) * OL, (y - my) * OL];

  // 4. ödül puanları: sıralama birinciliği 22, Engineering Inspiration 28, Impact Award 45 (2026 oyun kitapçığı, tablo 12-1)
  const odul = parca(), ODUL = [[22, '#8f5bd0'], [28, '#a878dd'], [45, SARI]], ox = (i) => -0.72 + i * 0.56, OH = 0.0185; odul.olcek = 0.44;
  kutu(odul.g, m('#24123f'), ox(1), 0.03, 0, 1.8, 0.06, 0.6);
  const os = ODUL.map(([p, c], i) => ({ s: sutun(odul.g, m(c), ox(i), 0.46), e: yazi(odul.g, String(p), ox(i), 0, 0.26, 0.24, 160, i === 2 ? '#2a1640' : '#fff', null), p }));
  const kupa2 = kupaYap(); kupa2.scale.setScalar(1.6); odul.g.add(kupa2);

  const api = { lig, yol, har, odul, har3, ic, yazi, ILLER, tablo: puanDurumu(0), basamak: 0 };
  api.kare = (dt, t, az) => { // t: sahnede geçen süre
    const q = az ? 1 : 1 - Math.exp(-dt * 7);
    if (lig.g.visible) {
      const d = api.tablo = puanDurumu(az ? 20.5 : t);
      sut.forEach((o, i) => { o.h = lerp(o.h, H(d.puan[i]), q); o.s.scale.y = o.h; const kir = d.kirmizi.includes(i), u = d.oynandi && !d.bitti ? (t % (6 * TUR + BEKLE)) - d.mac * TUR - SONUC : -1;
        if (o.r) { o.r.g.position.set(o.x, o.h, 0); o.r.tampon.material = kir ? M.k : M.m; } else lig.yuva.set(o.x, o.h, 0);
        o.e.forEach((e, j) => { e.visible = u >= 0 && d.ek[i] === (j ? 3 : 1); e.position.y = o.h + 0.34 + Math.min(u, 1) * 0.12; e.material.opacity = 1 - smoothstep(u, 1.1, 1.8); }); });
    }
    if (yol.g.visible) {
      const s = az ? 9.9 : t % 14, i = Math.min(3, Math.floor(s / 2.5)), g = Math.min(3, i + 1), f = i < 3 ? smoothstep(s - i * 2.5, 1.85, 2.5) : 0; api.basamak = f > 0.6 ? g : i;
      yol.yuva.set(lerp(bx(i), bx(g), f) - 0.04, lerp(BAS[i], BAS[g], f) + Math.sin(f * Math.PI) * 0.2, 0.05); if (api.basamak === 3) yol.yuva.x -= 0.05 * f; kupa.rotation.y += az ? 0 : dt * 0.8;
      kupa.position.z = -0.14; yol.don = 0.5;
    }
    if (odul.g.visible) { const u = az ? 1 : smoothstep(t, 0.1, 1.5); os.forEach((o, i) => { o.s.scale.y = 0.06 + o.p * OH * lerp(0.35, 1, u); o.e.position.y = o.s.scale.y - 0.16; if (!i) odul.yuva.set(ox(0), o.s.scale.y, 0); }); kupa2.position.set(ox(2), os[2].s.scale.y, 0); kupa2.rotation.y += az ? 0 : dt * 0.8; }
  };
  return api;
}
