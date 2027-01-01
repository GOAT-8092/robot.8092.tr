# G.O.A.T. 8092 robot vitrini ve takım sunumu

[robot.8092.tr](https://robot.8092.tr) sitesinin kaynak kodu. 2026 robotumuzu üç boyutlu gösterir, aynı sayfa okul ziyaretlerinde ve fuarlarda takım sunumu olarak kullanılır. Sayfa kaydırıldıkça 26 sahne ilerler, keçi kasklı takım üyemiz de sahneden sahneye poz değiştirir.

[![Açılış sahnesi: robotumuz ve keçi kasklı takım üyesi](docs/acilis.jpg)](https://robot.8092.tr)

| Bir maçın masa üstü canlandırması | Robotun yakından görünümü |
| --- | --- |
| ![Masa üstünde oynanan maç](docs/mac.jpg) | ![Robotun top toplama tarafı](docs/robot.jpg) |

**In English:** Source of robot.8092.tr, a scroll-driven three.js showcase of our 2026 robot that doubles as our team presentation. Built by *FIRST* Robotics Competition Team 8092, G.O.A.T., from Tekirdağ, Türkiye. The content is in Turkish. An offline Windows build is on the [releases page](https://github.com/GOAT-8092/robot.8092.tr/releases/latest).

## Sunumda neler var?

- **FRC nedir?** Oyun, puanlama, bir maçın akışı ve Dünya Şampiyonası yolu, hiç bilmeyenler için.
- **Robotumuz:** Şasi, top toplama, taret ve yazılım. "Robotu kendin incele" düğmesiyle robot elle döndürülebilir.
- **Takım ve okul:** Ödüllerimiz, topluma katkı çalışmalarımız, okulumuz ve sponsorlarımız.

## İnternetsiz paketi indirmek

[Son sürümden](https://github.com/GOAT-8092/robot.8092.tr/releases/latest) `GOAT-8092-Sunum.zip` dosyasını indirip bir klasöre çıkarın, içindeki `GOAT-8092-Sunum.exe` dosyasını açın. Windows 10 veya 11, 64 bit gerekir. EXE imzalı olmadığı için Windows "bilgisayarınızı korudu" diyebilir: Ek bilgi > Yine de çalıştır.

Oyun animasyonu ve sezon tanıtımı *FIRST*'e ait olduğu için pakette yoktur, internet varsa YouTube'dan açılır. Dosyalar sizdeyse EXE'nin yanına `videolar` klasörü açıp `oyun.mp4` ve `tanitim.mp4` adlarıyla koyabilirsiniz.

## Bilgisayarda çalıştırmak

    npm install
    npm run dev      # http://localhost:8793
    npm run build    # dist/

Sunum: ok tuşları, boşluk ya da PageUp/PageDown sahne değiştirir, Home/End başa ve sona gider, F tam ekran yapar. `#8` gibi bir adres doğrudan o sahneyi açar.

## Neyi nerede değiştirmeli?

- Metinler: `index.html`
- Kamera, karakter yeri, poz ve renkler: `src/sahneler.js`
- Puan sütunları, şampiyona basamakları, harita ve ödül puanları: `src/lig.js`. Puan kuralları 2026 kitapçığından, yeni sezonda kontrol edin.
- Harita sınırları: `src/trakya.js` (SVG Türkiye Haritası, MIT lisansı, dnomak.com)
- Masa üstü saha, maçın akışı ve süreler: `src/saha.js` (ölçü ve kurallar 2026 oyun kitapçığından)
- Karakterin pozları: `src/karakter.js` içindeki `POZ`
- Robotun hareketleri ve CAD'de olmayan parçalar: `src/robot.js`

Modeller `araclar/` altındaki numaralı betiklerle üretilir: STEP dosyası parçalara ayrılır, sadeleştirilir, sıkıştırılır. Karakterin başı `Araclar/maskot/kask` dosyasından gelir, bu Blender dosyası ve robotun STEP dosyası bu depoda yoktur. Hazır modeller `public/model/` altındadır. Ham çıktılar `araclar/ham/` altındadır ve git dışıdır.

Yayın: `npm run build && wrangler deploy` (Cloudflare, `robot.8092.tr`).

## Tahtada sunmak

- `https://robot.8092.tr/?sunum` ya da çubuktaki **Sun** düğmesi (`F`): büyük yazı, az metin, tam ekran.
- İleri ve geri: ok tuşları, boşluk, PageUp/PageDown (sunum kumandası). Akıllı tahtada parmakla kaydırınca sahneye kendisi oturur.
- `?sunum` yalnızca yazıyı büyütür, tarayıcı tam ekranı kendiliğinden açtırmaz. `F11` ile açılır.
- Karekod `public/karekod.svg`, adres değişirse yeniden üretilir.

## İnternetsiz sürüm (Windows EXE)

`cevrimdisi/` altında, Electron ile. `cd cevrimdisi && npm install && npm run exe`, çıktı `cevrimdisi/cikti/GOAT-8092-Sunum.exe`.
Mac'te denemek için `npm run dene`. Videolar EXE'nin yanındaki `videolar` klasöründen okunur (`oyun.mp4`, `tanitim.mp4`), EXE'ye gömülmez. Ödül anı (`public/video/odul.mp4`) ve maç videosu (`public/video/mac.mp4`) ise sitenin parçasıdır, EXE'nin içinden gelir. Cloudflare tek dosyada 25 MB sınırı koyduğu için sıkıştırılmış hâlleri kullanılıyor.

Maç videosu, *FIRST*'ün YouTube'daki Avrasya Regional 2026 18. sıralama maçı kaydından kısaltıldı (`3NOi8he6ILI`). Robotu izleyen ok `araclar/mac-videosu/iz.py`, kurgu ve canlı skor `kur.py` ile üretildi.

## Görseller ve haklar

*FIRST*, FYF ve sponsor logoları sahiplerine aittir. Maç görüntüsü *FIRST*'ün yayınından alınmıştır. Fotoğraflar ve ödül videosu takımın çalışmalarını göstermek için buradadır, başka bir yerde kullanmadan önce takıma yazın: iletisim@8092.tr
