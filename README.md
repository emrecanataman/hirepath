# HirePath – İş Başvurusu Takip Sistemi

HirePath, iş başvurularını kaydetmek ve başvuru sürecini tek ekrandan takip etmek için geliştirilmiş bir frontend uygulamasıdır. Amaç; şirket, pozisyon, başvuru tarihi ve durum gibi bilgileri düzenli tutmayı kolaylaştırmaktır.

**Canlı uygulama:** [hirepath-tr.netlify.app](https://hirepath-tr.netlify.app/)

**GitHub deposu:** [github.com/emrecanataman/hirepath](https://github.com/emrecanataman/hirepath)

## Özellikler

- Başvuru ekleme, listeleme, detay görüntüleme, düzenleme ve onayla silme
- Şirket ve pozisyon araması, durum ve çalışma modeli filtreleri, tarihe göre sıralama
- Başvuru durumlarından hesaplanan özet istatistikler
- Varsayılan açık tema ve kaydedilen koyu tema tercihi; yumuşak tema geçişleri ve azaltılmış hareket desteği
- Manrope yazı tipi, SVG logo ve favicon; masaüstü tablo ve mobil kart görünümü
- JSON dosyasıyla tüm başvuruları yedekleme ve onayla geri yükleme

## Kullanılan teknolojiler

ReactJS, JavaScript ES6+, Vite, HTML5/JSX, Pure CSS, LocalStorage, JSON ve Git. Tasarım kararları [DESIGN.md](DESIGN.md), ürün bağlamı [PRODUCT.md](PRODUCT.md) dosyasındadır.

## Ekran görüntüleri

![Masaüstü açık tema](docs/screenshots/dashboard-light.png)
![Masaüstü koyu tema](docs/screenshots/dashboard-dark.png)
![Başvuru formu](docs/screenshots/application-form.png)
![Mobil görünüm](docs/screenshots/mobile-view.png)

Görüntülerde yalnızca kurgusal başvurular bulunur.

## Yerel kurulum

Node.js ve npm kurulu olmalıdır. Proje klasöründe:

```bash
npm install
npm run dev
```

Vite'ın terminalde gösterdiği yerel adresi tarayıcıda açın.

## npm komutları

| Komut | İşlev |
| --- | --- |
| `npm run dev` | Geliştirme sunucusunu açar |
| `npm run lint` | Kod denetimini çalıştırır |
| `npm run build` | Üretim dosyalarını `dist/` içine oluşturur |
| `npm run preview` | Üretim derlemesini yerelde gösterir |

## Proje yapısı

```text
docs/screenshots/       Ekran görüntüleri
src/components/         Form ve modal bileşenleri
src/constants/          Durum ve seçenek etiketleri
src/applicationData.js  Veri doğrulama ve yerel kayıt yükleme
src/App.jsx             Uygulama arayüzü ve etkileşimler
src/styles.css          Açık/koyu tema ve responsive stiller
src/redesign.css        Görsel kimlik ve mikro etkileşimler
public/logo.svg         Logo ve favicon
public/fonts/           Manrope yazı tipi ve OFL lisansı
netlify.toml            Netlify build yapılandırması
```

## Veri saklama ve yedekleme

Başvurular yalnızca kullanıcının tarayıcısındaki LocalStorage alanında tutulur. Kullanıcı hesabı veya merkezi veritabanı yoktur; farklı tarayıcılar ve cihazlar arasında otomatik senkronizasyon yapılmaz. Tarayıcı site verilerinin temizlenmesi kayıt kaybına neden olabilir.

JSON dışa aktarma tüm kayıtları bir dosyaya indirir. JSON içe aktarma, doğrulanan yedekle mevcut başvuru listesini **değiştirir** ve önce onay ister. Uygulama ilk açıldığında örnek başvuru içermez.

## Eğitim projesi

Bu proje, JavaScript Web Geliştirme eğitimi kapsamında öğrenilen kavramları pekiştirmek ve pratik geliştirme deneyimi kazanmak için hazırlanmıştır. Aynı zamanda geliştiricinin portföy çalışmasıdır.

**Geliştirici:** Emrecan Ataman
