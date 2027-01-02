// 8092.tr sitelerinin ortak ziyaret ölçümü. Asıl kopya: Araclar/ziyaret-olcumu/olcum.js
// Ziyaretçi "Kabul et" demeden Google'a istek gitmez. Yalnız 8092.tr adreslerinde çalışır.
// [data-cerez] taşıyan bir düğme ya da bağlantı onay kutusunu yeniden açar. Script etiketine data-dugme yazılırsa
// bu düğmeyi kendisi ekler. Yayındaki tek kopya robot.8092.tr/olcum.js, diğer siteler onu çağırır.
// Adresinde kişisel anahtar (k=) bulunan sayfada hiç çalışmaz: Analytics sayfa adresini Google'a gönderir.
(function () {
  var id = 'G-2M1LZVMP79', anahtar = 'goat8092-analytics-consent', yuklu = false, kutu, etiket = document.currentScript;
  if (window.goatOlcum) return; window.goatOlcum = true;
  if (!/(^|\.)8092\.tr$/.test(location.hostname) || /[?&]uygulama\b/.test(location.search) || /[?&#]k=/.test(location.href)) return;
  function yukle() {
    if (yuklu) return; yuklu = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', id);
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(s);
  }
  function oku() { try { return localStorage.getItem(anahtar); } catch (e) { return null; } }
  function sec(v) {
    try { localStorage.setItem(anahtar, v); } catch (e) {}
    kutu.remove();
    if (v === 'granted') return yukle();
    document.cookie.split(';').forEach(function (c) {
      var ad = c.split('=')[0].trim();
      if (ad === '_ga' || ad.indexOf('_ga_') === 0) ['', '; domain=.8092.tr', '; domain=.' + location.hostname].forEach(function (d) { document.cookie = ad + '=; Max-Age=0; path=/' + d; });
    });
    if (yuklu) location.reload();
  }
  function goster() {
    if (!kutu) {
      kutu = document.createElement('div');
      var en = /^en/.test(document.documentElement.lang);
      var k = kutu.attachShadow({ mode: 'open' });
      var stil = new CSSStyleSheet(); stil.replaceSync('section{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;box-sizing:border-box;max-width:436px;margin:auto;padding:14px 16px;border-radius:10px;border:1px solid #512f75;background:#fff;color:#2a1745;font:400 15px/1.4 system-ui,sans-serif;text-align:left}p{margin:0}a{color:inherit}div{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}button{font:700 16px system-ui,sans-serif;padding:11px;border-radius:8px;border:1px solid #512f75;background:#fff;color:#512f75;cursor:pointer}button:hover{background:#f3ecfa}'); k.adoptedStyleSheets = [stil]; // satır içi stil, sıkı CSP'de çalışmaz
      k.innerHTML = '<section><p></p><div><button data-v="denied"></button><button data-v="granted"></button></div></section>';
      k.querySelector('section').setAttribute('aria-label', en ? 'Cookie consent' : 'Çerez onayı');
      var a = document.createElement('a'), b = k.querySelectorAll('button');
      a.href = 'https://www.8092.tr/' + (en ? 'en/cookie-policy/' : 'cerez-politikasi/'); a.target = '_blank'; a.rel = 'noopener'; a.textContent = en ? 'Cookie policy' : 'Çerez politikası';
      k.querySelector('p').append(en ? 'With your consent we measure visits with Google Analytics cookies. ' : 'İzin verirseniz ziyaretleri Google Analytics çerezleriyle ölçeriz. ', a);
      b[0].textContent = en ? 'Decline' : 'Reddet'; b[1].textContent = en ? 'Accept' : 'Kabul et';
      b.forEach(function (x) { x.onclick = function () { sec(x.dataset.v); }; });
    }
    document.body.appendChild(kutu);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cerez]');
    if (t) { e.preventDefault(); goster(); }
  });
  function dugmeEkle() {
    var d = document.createElement('button'); d.type = 'button'; d.setAttribute('data-cerez', ''); d.textContent = 'Çerez tercihleri';
    d.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:90;padding:4px 8px;border:1px solid #512f75;border-radius:6px;background:#fff;color:#512f75;font:400 12px system-ui,sans-serif;cursor:pointer';
    document.body.appendChild(d);
  }
  function basla() { if (etiket && etiket.hasAttribute('data-dugme')) dugmeEkle();  if (oku() === 'granted') yukle(); else if (oku() !== 'denied') goster(); }
  if (document.body) basla(); else document.addEventListener('DOMContentLoaded', basla);
})();
