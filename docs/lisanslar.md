# Lisanslar ve kaynaklar

Oyunda kullanılan hazır yazı tipi, ses, simge ve görseller. Her yeni kaynak eklenince buraya
yazılır; kaynağı Kemal'e sorulmadan eklenmez.

| Ne | Nerede | Kaynak | Lisans |
|---|---|---|---|
| Poppins yazı tipi (400 ve 600) | bütün ekranlar | `@fontsource/poppins` paketi (https://fontsource.org/fonts/poppins) | SIL Open Font License 1.1 |
| Uygulama ikonu (`public/ikon/`, `public/favicon.ico`; 1024, 512, 192, iPhone için 180, sekme için 32 ve 16) | tarayıcı sekmesi, "Ana ekrana ekle" | Kemal'in onayladığı ikon (Antigravity'de üretildi; Kemal 30 Kasım 2026: "uygun görünüyor, kullanabiliriz"); görsel değiştirilmedi, yalnız boyutlandırıldı; iPhone boyunda saydam köşeler kenar rengiyle (#1C4330) dolduruldu | Kemal'in |
| Sürek Kulübü destesi arka yüzü, 1. set lacivert-kiremit ve 2. set ege-kırmızı (`src/assets/surek-arka-1.webp`, `surek-arka-2.webp`; 480x670) | kapalı kartlar (Sürek Kulübü destesi seçiliyken) | Kems Ajans, kodla çizildi, 24 Kasım 2026 | Kemal'in |
| Pul koleksiyonunun onaylı 12 pulu (`public/pullar/`, webp: aylık 250x300, büyük 330x400): 2026 Ocak, Şubat, Mart ve 1. çeyrek büyük pulu; 2026 Ekim, Kasım, Aralık ve 4. çeyrek büyük pulu; 2027 Ocak, Şubat, Mart ve 1. çeyrek büyük pulu | Ben → Ödüller → Pul koleksiyonu (kazanılmış pul) | Kems Ajans (İllüstratör), yapay zekâ taslağı, 17–19 Kasım 2026; Kemal onayladı (19 Kasım ve sonrası, `kkm/pullar.json`'da "onayli"; oyuna 1 Aralık 2026). Görsel değiştirilmedi: yalnız arka plan saydam yapıldı, pul kenarına kırpıldı, küçültüldü ve webp'ye çevrildi | Kemal'in |

Kartların ön yüzü (sade, dört renkli, iri köşeli), sade destenin arka yüzü, masa ve masa dokuları (çuha, ahşap,
taş, keten; SVG gürültü filtresi ve CSS çizgileri), kazanma hareketleri ve damga kodla çiziliyor (5 Aralık 2026);
dışarıdan görsel, doku ya da yazı tipi eklenmedi, lisans gerekmez. Sürek Kulübü destesinin
arka yüzü yukarıdaki görsel. Kemal'in onayladığı başka kart arkası görseli 5 Aralık 2026 itibarıyla yok (ajans
kayıtlarında arandı); onaylı arka geldikçe buraya satır olarak girer. Kart simgeleri (maça, kupa,
karo, sinek) yazı tipinin standart karakterleridir.
Masadaki "Geri al" ve "İpucu" simgeleri (ok ve ampul) kodla çizilir; dışarıdan yüklenen
simge yok, lisans gerekmez.

Yazılım kütüphaneleri (React, Vite, TypeScript) MIT ve Apache 2.0 lisanslıdır; oyunun
içinde görünmezler.
