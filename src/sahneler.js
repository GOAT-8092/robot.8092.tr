// Yerleşim kameraya göre yazılır, burada dünyaya çevrilir.
// kam: [açı, uzaklık, yükseklik, hedef sağ, hedef yükseklik, hedef yakın]  (açı 0 robotun önü, +90 solu)
// kar: [sağ, yakın, bakış, poz]  bakış 0 kameraya, eksi ekranın soluna; 'robot' robota döner. yan: yazının tarafı.
const R = { alim: 0, taret: 0, patla: 0, top: 1, isik: 0, don: 0, mini: 0, lig: 0, yol: 0, har: 0, odul: 0 }, D = Math.PI / 180;
const dunya = (a, sag, yakin) => [Math.cos(a * D) * sag + Math.sin(a * D) * yakin, -Math.sin(a * D) * sag + Math.cos(a * D) * yakin];
const s = (ad, zemin, yan, [a, uz, yuk, hs, hy, hn = 0], [ks, kn, b, poz], robot = {}, ek = {}) => {
  const [hx, hz] = dunya(a, hs, hy === undefined ? 0 : hn), [x, z] = dunya(a, ks, kn);
  return { ad, zemin, yan, yer: [ks, kn], kam: [a, uz, yuk, [hx, hy, hz]], kar: [Math.atan2(x, z) / D, Math.hypot(x, z), b === 'robot' ? Math.atan2(-x, -z) / D : a + b, poz], robot: { ...R, ...robot }, ...ek };
};
const MOR = '#512f75', LILA = '#dccff0', KOYU = '#38205a', ACIK = '#ece4f8';
export const SAHNE = [
  s('Açılış', MOR, 'sol', [28, 4.7, 1.35, 0.42, 0.84], [1.02, -0.3, -14, 'selam']),
  // FRC anlatımı: robot küçülüp masa üstü sahaya girer (mini: 1), saha: maketin o sahnede ne oynatacağı
  s('FRC nedir?', LILA, 'sag', [0, 6.2, 2.9, 0, 0.74], [0.1, -1.2, 0, 'anlat'], { mini: 1 }, { saha: 'saha' }),
  s('Üçe üç', MOR, 'sol', [0, 6.2, 2.9, 0, 0.74], [0.1, -1.2, 0, 'sun'], { mini: 1 }, { saha: 'ittifak' }),
  s('Bir maç', KOYU, 'sag', [0, 6.2, 3.05, 0, 0.74], [0.1, -1.2, 0, 'kavustur'], { mini: 1 }, { saha: 'mac', oyun: 'mac', aletler: 'kumanda' }),
  s('Puan', LILA, 'sol', [0, 4.1, 2.0, -0.72, 0.8], [-0.12, -1.2, -8, 'sunSag'], { mini: 1 }, { saha: 'puan', oyun: 'puan' }),
  // FRC bir lig: robot sırayla puan sütununa, basamaklara ve haritaya taşınır (src/lig.js). kadr: dikey ekranda [yarı en, yarı boy, orta yükseklik, orta x]
  s('Puan tablosu', KOYU, 'sag', [6, 5.3, 1.75, 0.08, 0.74], [1.22, -0.35, -14, 'sunSag'], { lig: 1 }, { oyun: 'lig', kadr: [1.52, 0.95, 0.72, 0.18] }),
  s('Dünya Şampiyonası', MOR, 'sol', [8, 5.2, 1.6, 0.16, 0.78], [1.32, -0.4, -16, 'sunSag'], { yol: 1 }, { oyun: 'yol', kadr: [1.5, 1.0, 0.8, 0.2] }),
  s('Bölgemiz', LILA, 'sag', [0, 5.4, 2.5, 0.0, 0.7], [0.15, -1.15, 0, 'anlat'], { har: 1 }, { oyun: 'har', kadr: [1.3, 1.0, 0.82] }),
  s('Altı haftada robot', MOR, 'sag', [-38, 5.6, 1.8, -0.32, 0.78], [-1.6, -0.1, 28, 'sun'], { patla: 1, top: 0 }, { oyun: 'kur' }),
  s('Takımdaki işler', KOYU, 'sol', [30, 4.7, 1.45, 0.42, 0.74], [1.3, -0.2, -16, 'sunSag'], {}, { oyun: 'isler', aletler: 'kumanda' }),
  s('FIRST nedir?', LILA, 'sag', [10, 3.5, 1.35, 0.0, 0.92, 1.3], [0.28, 1.35, 6, 'anlat']),
  s('Robotumuz', KOYU, 'sol', [-34, 3.5, 1.15, 0.24, 0.62], [0.98, -1.0, -18, 'kavustur'], { don: 1 }),
  s('Şasi', LILA, 'sag', [16, 3.7, 0.7, -0.12, 0.6], [-1.02, -1.0, 16, 'kumanda'], {}, { oyun: 'yanal', aletler: 'kumanda' }),
  s('Top toplama', MOR, 'sol', [142, 4.1, 1.15, 0.68, 0.52, 0.5], [1.4, 1.0, 'robot', 'comel'], { alim: 1, top: 0.45 }, { oyun: 'topla' }),
  s('Taret ve atıcı', LILA, 'sag', [-44, 4.8, 1.5, 0.72, 0.95, 0.7], [1.32, 1.4, 'robot', 'yakala'], { taret: 0 }, { oyun: 'at' }),
  s('Görüş ve yazılım', KOYU, 'sol', [42, 4.9, 1.35, -0.42, 0.8, 0.6], [-1.12, 1.35, 'robot', 'kumanda'], { isik: 1 }, { aletler: 'kumanda', oyun: 'izle' }),
  s('Ödüllerimiz', MOR, 'sol', [8, 4.1, 1.45, 0.16, 0.98, 0.6], [0.55, 0.9, -6, 'kutla'], {}, { aletler: 'kupa' }),
  s('Misyon ve vizyon', ACIK, 'sag', [-24, 4.6, 1.4, -0.42, 0.82], [-1.05, -0.2, 14, 'kavustur']),
  s('Impact Award', KOYU, 'sag', [-6, 4.7, 1.5, 0.06, 0.8], [0.98, -0.3, -14, 'sunSag'], { odul: 1 }, { oyun: 'odul', kadr: [1.25, 1.0, 0.8] }),
  s('Paylaştıklarımız', LILA, 'sol', [-8, 3.8, 1.3, 0.2, 0.9, 0.6], [0.55, 0.95, -4, 'tut'], {}, { aletler: 'fidan' }),
  s('Okulumuz', KOYU, 'sag', [-24, 4.6, 1.4, -0.42, 0.82], [-1.05, -0.2, 14, 'anlat']),
  s('Öğrenci projeleri', MOR, 'sol', [30, 4.7, 1.45, 0.42, 0.74], [1.3, -0.2, -16, 'sunSag'], {}, { aletler: 'kumanda' }),
  s('Okuldan dünyaya', LILA, 'sol', [14, 4.4, 1.35, 0.3, 0.84], [1.02, -0.3, -14, 'selam']),
  s('ELMAS Programı', ACIK, 'sag', [-18, 4.4, 1.35, -0.42, 0.82], [-1.05, -0.2, 14, 'sun']),
  s('Sponsorlarımız', '#ffffff', 'sol', [62, 4.4, 1.2, 0.2, 0.78], [0.98, -0.5, -12, 'tamam']),
  s('Teşekkürler', MOR, 'sol', [14, 4.1, 1.35, 0.12, 0.92, 0.5], [0.5, 0.85, -4, 'egil'], {}, { oyun: 'konfeti', sonra: 'selam' }),
];
