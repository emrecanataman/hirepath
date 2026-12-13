---
name: HirePath
description: Kişisel iş başvurusu takip arayüzü
colors:
  primary: "#607938"
  accent: "#CE7F20"
  cream: "#EEDFC7"
  brown: "#533416"
typography:
  body:
    fontFamily: "Manrope, Segoe UI, sans-serif"
---

## Overview

HirePath, sıcak renkli ve yoğun bilgiye uygun bir kişisel üretkenlik arayüzüdür. Tek sayfada başvuruları taramak, filtrelemek ve güncellemek önceliklidir.

## Colors

Kehribar `#CE7F20` seçili alan ve odak vurgusudur. Zeytin `#607938` marka ve ana eylem rengidir. Krem `#EEDFC7` özet ve yumuşak yüzeylere temel sağlar. Kahverengi `#533416` koyu yazı ailesinin kaynağıdır. Açık tema sıcak kırık beyaz üzerine koyu kahverengi, koyu tema derin zeytin-kahverengi yüzeyler üzerine açık krem kullanır. Başvuru durumları mavi, sarı, mor, yeşil, kırmızı ve gri metinli etiketlerle ayrılır.

## Typography

Tek aile Manrope, yerel font dosyasından yüklenir. Başlıklar belirgin ama ölçülüdür; form, tablo ve düğmeler aynı aileyi kullanır. Rakamlar özet alanında hizalanabilir biçimde gösterilir.

## Layout

Üstte marka ve ana işlem, ardından sayfa başlığı, beşli özet, filtre araçları ve başvuru listesi vardır. Masaüstünde tablo, dar ekranlarda kart görünümü kullanılır. Boş durumda ilk işlem açıkça gösterilir.

Özet paneli tek bir ızgaradır. Beş hücrenin yatay iç boşluğu eşittir; başlıklar aynı satır yüksekliğini, sayılar tabular rakamları kullanır. Tablet görünümünde beş sütun korunur, mobilde iki sütuna geçilir ve uzun başlıklar hücre içinde kırılır.

## Elevation & Depth

Ana ayrım zemin tonu ve sınırlarla yapılır. Modal dışındaki yüzeylerde gölge kullanılmaz; modal mevcut gölgesini korur.

## Shapes

Kontrollerde 7–9 piksel köşe yarıçapı; marka sembolünde 10 piksel kullanılır. Rozetler küçük ve metinle anlaşılırdır.

## Components

Başlık çubuğu, özet bandı, filtreler, tablo, mobil kart, form, detay ve onay pencereleri aynı renk değişkenlerini paylaşır. Tema düğmesi ay ve güneş SVG simgeleriyle çalışır. H biçimli yol oku logo ve favicon olarak aynı SVG dosyasını kullanır.

Ok, H harfinin orta çizgisinden sağ üste yönelir; aynı SVG hem başlıkta hem favicon olarak kullanılır.

## Motion

Tema renkleri ilk boyamadan sonra 300 ms `ease-in-out` ile değişir. Ay ve güneş simgeleri 190 ms içinde hafifçe belirir. Butonların renk ve basma tepkisi 150 ms sürer. Native dialog ve arka planı 220 ms içinde açılır, 180 ms içinde kapanır; kapanış bitince React dialogu kaldırır ve odağı açan öğeye döndürür. Boş durum ve hata metni 180 ms içinde belirir. `prefers-reduced-motion: reduce` hareketleri kapatır ve dialog gecikmeden kapanır.

## Do's and Don'ts

Görünür odak, metinli durumlar, okunabilir kontrast ve küçük ekranda erişilebilir işlemler korunur. Gereksiz gradient, glow, büyük kart dizileri, dekoratif çizgiler ve işlevsiz animasyon eklenmez.
