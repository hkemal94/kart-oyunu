# Lisanslar ve kaynaklar

Oyunda kullanılan hazır yazı tipi, ses, simge ve görseller. Her yeni kaynak eklenince buraya
yazılır; kaynağı Kemal'e sorulmadan eklenmez.

| Ne | Nerede | Kaynak | Lisans |
|---|---|---|---|
| Poppins yazı tipi (400 ve 600) | bütün ekranlar | `@fontsource/poppins` paketi (https://fontsource.org/fonts/poppins) | SIL Open Font License 1.1 |
| Uygulama ikonu (`public/ikon/`, `public/favicon.ico`; 1024, 512, 192, iPhone için 180, sekme için 32 ve 16) | tarayıcı sekmesi, "Ana ekrana ekle" | Kemal'in onayladığı ikon (Antigravity'de üretildi; Kemal 30 Kasım 2026: "uygun görünüyor, kullanabiliriz"); görsel değiştirilmedi, yalnız boyutlandırıldı; iPhone boyunda saydam köşeler kenar rengiyle (#1C4330) dolduruldu | Kemal'in |
| Pul koleksiyonunun onaylı 12 pulu (`public/pullar/`, webp: aylık 250x300, büyük 330x400): 2027 Ocak, Şubat, Mart ve 1. çeyrek büyük pulu; 2027 Ekim, Kasım, Aralık ve 4. çeyrek büyük pulu; 2028 Ocak, Şubat, Mart ve 1. çeyrek büyük pulu (7 Aralık 2026, Kemal: pullar Ocak 2027 ile başlar; görseller aynı, yalnız dosya adındaki yıl bir ileri alındı: eski 2026 → 2027, 2027 → 2028) | Ben → Ödüller → Pul koleksiyonu (kazanılmış pul) | Kems Ajans (İllüstratör), yapay zekâ taslağı, 17–19 Kasım 2026; Kemal onayladı (19 Kasım ve sonrası, `kkm/pullar.json`'da "onayli"; oyuna 1 Aralık 2026). Görsel değiştirilmedi: yalnız arka plan saydam yapıldı, pul kenarına kırpıldı, küçültüldü ve webp'ye çevrildi | Kemal'in |
| Pul koleksiyonunun 8 Aralık'ta onaylanan 20 pulu (`public/pullar/`, webp: aylık 250x300, büyük 330x400): 2027 Nisan–Eylül, 2. ve 3. çeyrek büyük pulu; 2028 Nisan–Aralık, 2., 3. ve 4. çeyrek büyük pulu. Bununla 2027 ve 2028'in 32 pulunun hepsi resimli | Ben → Ödüller → Pul koleksiyonu (kazanılmış pul) | Kems Ajans (İllüstratör), yapay zekâ taslağı, 22 Kasım–3 Aralık 2026; Kemal onayladı (8 Aralık 2026, Pul Onay Panosu; `kkm/pullar.json`'da "onayli"). Görsel değiştirilmedi: yalnız arka plan saydam yapıldı, pul kenarına kırpıldı, küçültüldü ve webp'ye çevrildi | Kemal'in |

Kartların ön yüzü (sade, dört renkli, iri köşeli; 8 Aralık 2026'da yeniden çizildi), sade destenin arka yüzü, renk
geçişli 7 arka (8 Aralık 2026; `src/kart/arkaCizimi.ts`), masa ve masa dokuları (çuha, ahşap, taş, keten; SVG gürültü
filtresi ve CSS çizgileri), kazanma hareketleri ve damga kodla çiziliyor; dışarıdan görsel, doku ya da yazı tipi
eklenmedi, lisans gerekmez. Kartın ön yüzündeki takım simgeleri (maça, kupa, karo, sinek) Kems Ajans'ın kodla çizdiği
şekiller (`src/kart/kartOnu.ts`, 8 Aralık 2026); başka bir destenin çizimi kopyalanmadı. Boş yuvalardaki ve öbür
ekranlardaki takım simgeleri yazı tipinin standart karakterleridir.
Sürek Kulübü destesinin 74 arka görseli (`src/assets/surek/`, Canva masası DAHa7q6xrzg'den kırpılmış) 8 Aralık 2026'da
oyundan kalktı ve silindi (Kemal: "çok karışık"); geçmişi git'te. Onaylı yeni arka geldikçe yukarıya satır olarak girer.
Masadaki "Geri al" ve "İpucu" simgeleri (ok ve ampul) kodla çizilir; dışarıdan yüklenen
simge yok, lisans gerekmez.

Yazılım kütüphaneleri (8 Aralık 2026'da oyundaki listeyle karşılaştırıldı; `package.json` ve derlenen paket):

| Ne | Nerede | Kaynak | Lisans |
|---|---|---|---|
| React, React DOM ve Scheduler (React DOM'un parçası) | oyunun içinde, derlenen pakette | `react`, `react-dom`, `scheduler` paketleri (Meta Platforms, Inc.) | MIT |
| Vite | yapım aracı; derlenen pakete yalnız küçük bir yükleme yardımcısı girer | `vite` paketi | MIT |
| @vitejs/plugin-react | yapım aracı; oyunun içine girmez | `@vitejs/plugin-react` paketi | MIT |
| TypeScript | yapım aracı; oyunun içine girmez | `typescript` paketi (Microsoft) | Apache 2.0 |

Poppins dosyaları `@fontsource/poppins` paketinden derlenen pakete girer (yukarıda, SIL OFL 1.1). Masadaki boş
yuvalarda ve menülerde görünen takım karakterleri (♠ ♥ ♦ ♣) Poppins'te yok; telefonun kendi yazı tipinden gelir, oyuna
dosya olarak girmez.

Oyunun içinde Ayarlar → Hakkında → Lisanslar ve emeği geçenler bu dosyanın özetini gösterir (8 Aralık 2026;
`src/hukuk/metinler.ts` → LISANSLAR). Yeni kaynak eklenince oraya da satır girer. Ses dosyası henüz yok
(`src/ses/ses.ts`'teki listeler boş); sesler eklenince buraya ve oyun içi listeye yazılır.
