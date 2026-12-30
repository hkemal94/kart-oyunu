# Lisanslar ve kaynaklar

Oyunda kullanılan hazır yazı tipi, ses, simge ve görseller. Her yeni kaynak eklenince buraya
yazılır; kaynağı Kemal'e sorulmadan eklenmez.

| Ne | Nerede | Kaynak | Lisans |
|---|---|---|---|
| Poppins yazı tipi (400, 600 ve 700; 700 kalınlığı 30 Aralık 2026'da yeni ekran düzeninin başlıkları ve büyük düğmeleri için aynı paketten eklendi, yeni paket yok) | bütün ekranlar | `@fontsource/poppins` paketi (https://fontsource.org/fonts/poppins) | SIL Open Font License 1.1 |
| "Düzada Games" yatay logosu, ters renk (`src/assets/duzada-games-yatay-ters.svg`; 22 Aralık 2026) | açılışın altı | Kems Ajans marka kiti (`marka-kiti/duzada-games/logo/duzada-games_logo-yatay-ters.svg`; Kemal 10 Aralık 2026'da onayladı); dosya değiştirilmedi | Kems Company'nin kendi markası; harfler Poppins'ten yola çevrili (SIL OFL 1.1) |
| Uygulama simgesi (`public/ikon/`, `public/favicon.ico`; 1024, 512, 192, Android maskesi için 512, iPhone için 180, sekme için 48, 32 ve 16; kaynağı `public/ikon/ikon.svg`; mağaza ve Android katmanları `docs/magaza/simge/`) | tarayıcı sekmesi, "Ana ekrana ekle", ileride mağazalar | Kems Ajans'ın çizimi, kodla: biri kapalı biri açık iki kartın önünde ü'lü kart; ü'nün noktaları iki karo. ü ve karolar ajansın kendi çizimi (Kemal seçti, 22 Aralık 2026: "açık ve kapalı kartlı simge olsun"). Önceki maça, ada ve deniz simgesi `docs/eski/uygulama-ikonu-maca-2026-12-22/`'de | Kemal'in |
| Yazı logosu, iki satır (`src/assets/logo-yazi-koyu.svg`, `logo-yazi-acik.svg`; 22 Aralık 2026) | açılış, ana ekran, Hakkında | harfler **Caprasimo** yazı tipinden (© 2023 The Caprasimo Project Authors, https://github.com/docrepair-fonts/caprasimo-fonts), şekle çevrildi; ü ajansın çizimi. Yazı tipi dosyası oyuna girmez | harfler SIL Open Font License 1.1; logo Kems Company'nin |
| Google Play öne çıkan görseli (`docs/magaza/gorseller/play-one-cikan-1024x500.png`; Kemal onayladı, 24 Aralık 2026) | yalnız mağaza sayfası; oyunun içine girmez | oyunun kendi yazı logosu ve kendi çizdiği kartlar (bu tablodaki satırlar) `araclar/one-cikan-gorsel.cjs` ile yan yana kondu; yeni çizim yok | parçalarının lisansı |
| Kartların ön yüzü (8 Aralık 2026): köşedeki değerin çizgi harfleri, takım simgeleri, sayı kartlarının simge dizilimi (`src/kart/kartOnu.ts`; dört tarzın hepsinde); "Klasik resimli" tarzın J, Q, K resimleri (`src/assets/kennard/`, 12 SVG) | bütün masalar, açılış, ana ekran, Özelleştirme | Adrian Kennard, "SVG playing cards" (https://www.me.uk/cards/; kaynak kodu https://codeberg.org/RevK/SVG-playing-cards). Üreteçteki seçenekler: poker boyu, "Super index" büyük, "All pips same way up". Değiştirildi: renkler markaya çevrildi (lacivert, canlı kırmızı #D3263A, krem; resimlerde mavi açık laciverte, sarı bala), resimlerin içindeki maça ve sinek işaretleri siyaha (#111111; 30 Aralık 2026), resimli kartlardan yalnız resim alındı, sayılar kısaltıldı; köşe, değer ve yanındaki simgeyle kodla daha büyük ve kalın dizilir. Lisans 8 Aralık 2026'da sitenin kendisinden yeniden okundu: "© Copyright 2018 Adrian Kennard Released under CC0 Public Domain licence", "No attribution required" (yazar maça asındaki bağlantının kalmasını rica ediyor, şart değil; bizim asta bağlantı yok) | CC0 1.0 (kamu malı; https://creativecommons.org/publicdomain/zero/1.0/legalcode) |
| "Düz çizim" tarzının J, Q, K karakterleri (kral, kız, vale; `src/kart/duzKarakterler.tsx`, 8 Aralık 2026) | masalar, Özelleştirme → Kartın önü | **Ajansın kendi çizimi** (Kems Ajans, Oyun Geliştiricisi): kodla çizilen basit geometrik şekiller, marka renkleri (lacivert, kiremit, krem, bal) ve beyaz; hiçbir hazır desteden ya da oyundan alınmadı, yazı ve ad yok | Kemal'in |
| Pul koleksiyonunun onaylı 12 pulu (`public/pullar/`, webp: aylık 250x300, büyük 330x400): 2027 Ocak, Şubat, Mart ve 1. çeyrek büyük pulu; 2027 Ekim, Kasım, Aralık ve 4. çeyrek büyük pulu; 2028 Ocak, Şubat, Mart ve 1. çeyrek büyük pulu (7 Aralık 2026, Kemal: pullar Ocak 2027 ile başlar; görseller aynı, yalnız dosya adındaki yıl bir ileri alındı: eski 2026 → 2027, 2027 → 2028) | Ben → Ödüller → Pul koleksiyonu (kazanılmış pul) | Kems Ajans (İllüstratör), yapay zekâ taslağı, 17–19 Kasım 2026; Kemal onayladı (19 Kasım ve sonrası, `kkm/pullar.json`'da "onayli"; oyuna 1 Aralık 2026). Görsel değiştirilmedi: yalnız arka plan saydam yapıldı, pul kenarına kırpıldı, küçültüldü ve webp'ye çevrildi | Kemal'in |
| Pul koleksiyonunun 8 Aralık'ta onaylanan 20 pulu (`public/pullar/`, webp: aylık 250x300, büyük 330x400): 2027 Nisan–Eylül, 2. ve 3. çeyrek büyük pulu; 2028 Nisan–Aralık, 2., 3. ve 4. çeyrek büyük pulu. Bununla 2027 ve 2028'in 32 pulunun hepsi resimli | Ben → Ödüller → Pul koleksiyonu (kazanılmış pul) | Kems Ajans (İllüstratör), yapay zekâ taslağı, 22 Kasım–3 Aralık 2026; Kemal onayladı (8 Aralık 2026, Pul Onay Panosu; `kkm/pullar.json`'da "onayli"). Görsel değiştirilmedi: yalnız arka plan saydam yapıldı, pul kenarına kırpıldı, küçültüldü ve webp'ye çevrildi | Kemal'in |
| Kulüp etkinliği kart arkaları, altı çizim (`src/assets/etkinlik-arka-8`, `-9`, `-10`, `-12`, `-13`, `-19.webp`; Liman 1 ve 2, İskele 1, Çiftlik 1 ve 2, Renk 2) | Özelleştirme → Kartın arkası, Ben → Kart arkaları, Kulüp etkinliği, masalar | Antigravity'de yapay zekâ ile üretildi (1 Aralık 2026); Kemal 22 Aralık 2026'da tuttu. Kenardaki krem pay kırpıldı, kart oranına getirildi | Kems Company; yapay zekâ çizimi |
| Kulüp etkinliği kart arkaları, üç çizim daha (`src/assets/etkinlik-arka-1`, `-2`, `-18.webp`; İskele, Liman, Renk 1) | aynı yerler | Antigravity'de yapay zekâ ile üretildi (22 Aralık 2026); Kemal 22 Aralık 2026'da şimdilik onayladı, ikinci tura çıkışa yakın bakacak. Kenardaki krem pay kırpıldı, yuvarlak köşeler çerçeve rengiyle dolduruldu, kart oranına getirildi | Kems Company; yapay zekâ çizimi |
| Kulüp etkinliği kart arkası, İskele 2 (`src/assets/etkinlik-arka-11.webp`) | aynı yerler | Ajansın yapay zekâ çizimi; Kemal 22 Aralık 2026'da tuttu | Kems Company; yapay zekâ çizimi |

Kartın ön yüzü 8 Aralık 2026'dan beri dört tarzda (yukarıdaki iki satır; "Düzada özel" tarzın Kol çizimi gelince ayrıca satır açılır). Sade destenin arka yüzü, renk
geçişli 5 arka (8 Aralık 2026; ikisi 22 Aralık'ta kalktı; `src/kart/arkaCizimi.ts`), masa ve masa dokuları (çuha, ahşap, taş, keten; SVG gürültü
filtresi ve CSS çizgileri), kazanma hareketleri ve damga kodla çiziliyor; dışarıdan görsel, doku ya da yazı tipi
eklenmedi, lisans gerekmez. Kazanma hareketindeki takım simgeleri ve boş yuvalardaki, öbür ekranlardaki takım simgeleri
yazı tipinin standart karakterleridir.
Sürek Kulübü destesinin 74 arka görseli (`src/assets/surek/`, Canva masası DAHa7q6xrzg'den kırpılmış) 8 Aralık 2026'da
oyundan kalktı ve silindi (Kemal: "çok karışık"); geçmişi git'te. Onaylı yeni arka geldikçe yukarıya satır olarak girer.
Masadaki "Geri al" ve "İpucu" simgeleri (ok ve ampul) kodla çizilir; dışarıdan yüklenen
simge yok, lisans gerekmez.
Yeni ekran düzeninin simgeleri de (30 Aralık 2026: geri, artı, takvim, deste, albüm, mola, ev, yenile, çark; `src/ekranlar/kaliplar.tsx`) ve kâğıtların
üstündeki baklava desenli şerit ajansın kodla çizdiği düz çizgi şekilleridir; hazır simge takımı eklenmedi, lisans gerekmez.

Yazılım kütüphaneleri (8 Aralık 2026'da oyundaki listeyle karşılaştırıldı; `package.json` ve derlenen paket):

| Ne | Nerede | Kaynak | Lisans |
|---|---|---|---|
| React, React DOM ve Scheduler (React DOM'un parçası) | oyunun içinde, derlenen pakette | `react`, `react-dom`, `scheduler` paketleri (Meta Platforms, Inc.) | MIT |
| Capacitor (çekirdek, Android, App eklentisi; 24 Aralık 2026) | Android paketinin içinde; çekirdeğin küçük bir parçası web'de de | `@capacitor/core`, `@capacitor/android`, `@capacitor/app` paketleri | MIT |
| AndroidX (appcompat, core, splashscreen, webkit ve bağlı parçalar) | Android paketinin içinde | Google | Apache 2.0 |
| Capacitor CLI, Gradle, Android Gradle eklentisi | yapım aracı; oyunun içine girmez | `@capacitor/cli` paketi; gradle.org; Google | MIT; Apache 2.0; Apache 2.0 |
| Vite | yapım aracı; derlenen pakete yalnız küçük bir yükleme yardımcısı girer | `vite` paketi | MIT |
| @vitejs/plugin-react | yapım aracı; oyunun içine girmez | `@vitejs/plugin-react` paketi | MIT |
| TypeScript | yapım aracı; oyunun içine girmez | `typescript` paketi (Microsoft) | Apache 2.0 |

Poppins dosyaları `@fontsource/poppins` paketinden derlenen pakete girer (yukarıda, SIL OFL 1.1). Masadaki boş
yuvalarda ve menülerde görünen takım karakterleri (♠ ♥ ♦ ♣) Poppins'te yok; telefonun kendi yazı tipinden gelir, oyuna
dosya olarak girmez.

Oyunun içinde Ayarlar → Hakkında → Lisanslar ve emeği geçenler bu dosyanın özetini gösterir (8 Aralık 2026;
`src/hukuk/metinler.ts` → LISANSLAR). Yeni kaynak eklenince oraya da satır girer. Kart sesleri aşağıda; müzik
dosyası henüz yok, gelince buraya ve oyun içi listeye yazılır.

## Ödüllü reklam (yalnız Android paketi; 28 Aralık 2026)

DK Lite'takilerle aynı sürümler:

- `@capacitor-community/admob` 9.0.1: ödüllü reklam ve Google'ın onay aracı. MIT, Capacitor Community. Oyundaki listede var.
- Getirdiği Google kütüphaneleri: Google Mobile Ads SDK (`com.google.android.libraries.ads.mobile.sdk:ads-mobile-sdk`) ve User Messaging Platform. Açık
  kaynak değil, Google'ın kendi koşullarıyla kullanılır; oyundaki listeye girip girmeyeceği hukuki kontrolde.
- `io.github.webview-native-ui:engine` 1.2.1 (MIT): eklenti onsuz derlenmez, oyun kullanmaz. Sürüm `package-lock.json` ve `android/gradle.properties`'te
  aynı tutulur.

## Sesler (Kemal seçti, 25 Aralık 2026: A yönü, gerçek kart kaydı)

`public/sesler/` altındaki 16 dosyanın hepsi: Kenney, "Casino Audio" 1.1, **CC0 1.0** (atıf gerekmez).
Sayfa: https://opengameart.org/content/54-casino-sound-effects-cards-dice-chips · lisans: https://creativecommons.org/publicdomain/zero/1.0/
(paketin License.txt'si okundu). Kems Company düzenledi: kırpıldı, süzgeçten geçirildi, düzeyi eşitlendi, bazıları üst üste ya da art arda kondu.

| Dosya | An | Kaynaktaki dosya |
|---|---|---|
| `kaldirma-a1`, `a2`, `a3` | kart seçildi ya da sürüklenmeye başladı | card-slide-1, 3, 4 |
| `birakma-a1`, `a2`, `a3` | kart yerine geçti | card-place-1, 2, 4 |
| `gecersiz-a1` | kart gidemedi | card-place-2 (iki kez) |
| `deste-a1`, `a2`, `a3` | klasikte desteden kart açıldı | card-slide-6, 5, 8 |
| `dagitma-a1`, `a2`, `a3` | kartlar dağıtılıyor | card-slide-2, 4, 7 |
| `seri-a1` | Spider'da dizi tamamlandı | card-fan-1 |
| `kazanma-a1` | el kazanıldı | card-shuffle, card-fan-1 |
| `dugme-a1` | düğmeye dokunuldu | card-place-1 |
