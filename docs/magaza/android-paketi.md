# Düzada Cards Club · Android paketi (Google Play)

**TASLAK · Kemal onaylayacak.** Hazırlayan: Kems Ajans, Oyun Geliştiricisi, 24 Aralık 2026 (`ajans/android-paketi`).
Yöntem ve kararlar DK Lite'taki gibi (Capacitor: oyun paketin içinde durur, internetsiz açılır). 28 Aralık 2026: ilk yüklenecek paket reklamlı **1.0.1** (Kemal); reklamsız
1.0.0 imzalandı, Play'e yüklenmedi.

## Paketin özellikleri

| Alan | Değer | Nerede |
|---|---|---|
| Uygulama kimliği | `company.kems.cardsclub` **(kesin; Kemal, 24 Aralık 2026). Play'de kalıcıdır, değişmez** | `capacitor.config.json`, `android/app/build.gradle` |
| Sürüm | 1.0.5 (versionCode 6; tam seçim çerçevesi, yeni Kulüp etkinliği ekranı, hazır olmayanlar gizli, 1 Ocak 2027; 1.0.4 (5) imzalandı, yerine bu geçer; dahili testte 1.0.3 (4) var). Oyunda "1.0.5" yazar, buradan okunur | `android/app/build.gradle` |
| Telefondaki ad | **Cards Club** (mağaza adı "Düzada Cards Club"; aşağıda "Simgenin altındaki ad") | `android/app/src/main/res/values/strings.xml` |
| Ekran | Dikey, tam ekran; çubuklar kenardan kaydırınca görünür | `AndroidManifest.xml`, `MainActivity.java` |
| Simge | Kemal'in seçtiği simge; ön katman, lacivert zemin, tek renk katman (`simge/`'den) | `res/mipmap-*` |
| Açılış | Lacivert zemin, ortada simgedeki kartlar | `res/values/styles.xml` |
| En düşük / hedef Android | 8.0 (API 26) / API 37; DK Lite'la aynı | `android/variables.gradle` |
| Tür | Oyun (`appCategory="game"`) | `AndroidManifest.xml` |
| İzin | İnternet (reklam için; oyunun kendisi istek göndermez) ve titreşim; reklam kütüphanesi reklam kimliği ve ağ durumu gibi izinleri ekler. Hiçbiri oyuncuya sorulmaz | `AndroidManifest.xml` |
| Yedekleme | Açık, DK Lite'taki gibi: telefonda Google yedeklemesi açıksa kayıt oyuncunun kendi yedeğine girebilir | `AndroidManifest.xml` |
| Reklam | Yalnız isteğe bağlı ödüllü reklam (AdMob; `@capacitor-community/admob` 9.0.1): geri al ve ipucu. Kişiselleştirilmemiş, içerik sınıfı PG | `src/reklam/`, `AndroidManifest.xml` |

**Simgenin altındaki ad: "Düzada Cards Club" (Kemal, 31 Aralık 2026; sonunun kesilmesi sorun değil).** Bütünü sığmaz. Android'in yazı tipiyle ölçüldü: 12–14 boyunda 102–118 birim yer ister; 360 birimlik ekranda
dört sütunda bir simgeye en çok 90 birim düşer, telefon adı "Düzada Car…" diye keser. Önceki ad "Cards Club"dı (24 Aralık).
Gerçek telefonda bakılmadı.

**Reklamın yeri:** ipucu ya da geri al hakkı bitince açılan kutuda "Reklam izle"; yanında hep "Hayır, teşekkürler". Reklam hazır değilse kutuda "Şu an
reklam yok" yazar. Reklam kütüphanesi R8 (küçültme) ile DK Lite'ta açılış çökmesi yapmıştı; ordaki üç önlem burada da var: `gradle.properties`
(`strictFullModeForKeepRules=false`), `proguard-rules.pro`, paketin içini okuyan `aab-denetimi.mjs`.

## AdMob kimlikleri (bir kez; Kemal yapar)

Depo herkese açık: kimlikler koda, belgeye, PR'a yazılmaz. Yeri: GitHub → `kart-oyunu` → **Settings → Secrets and variables → Actions → Secrets →
New repository secret**, üç kez:

| Ad | Ne | Biçim |
|---|---|---|
| `ADMOB_UYGULAMA` | Uygulama kimliği (AdMob → Uygulamalar → Düzada Cards Club → Uygulama ayarları) | `ca-app-pub-…~…` (dalga işareti) |
| `ADMOB_GERI_AL` | "Ödüllü - Geri al" reklam birimi | `ca-app-pub-…/…` (bölü işareti) |
| `ADMOB_IPUCU` | "Ödüllü - İpucu" reklam birimi | `ca-app-pub-…/…` (bölü işareti) |

"Android paketi" üçü de eksiksiz ve doğru biçimde değilse baştan kırmızı durur; imzalı pakette test kimliği kalmaz (paketin içi de okunur). Dal ve
PR denemeleri Google'ın herkese açık test kimlikleriyle çalışır. Deneme işine yalnız bu üç sır geçer, yükleme anahtarı geçmez.

## Paketi üretmek

1. GitHub → **Actions** → **"Android paketi"** → **Run workflow** → `main`.
2. Önce **açılış denemesi** çalışır; hepsi yeşilse aynı paket imzalanır. **Summary** "İmzalı" yazar.
   **Artifacts → cards-club-play**: zip'in içinde `app-release.aab`. Yalnız bu yüklenir; `deneme-paketi` Play'e yüklenmez.

**Açılış denemesinden geçmeyen paket imzalanmaz** (Kemal, 24 Aralık 2026). Paket bir kez üretilir; içi denetlenir (adıyla kurulan sınıflar
yerinde mi; AdMob kimlikleri doğru mu) ve Android 13, 14, 15, 16 simülatöründe denenir:

- ilk açılış, ikinci açılış, uçak modunda açılış;
- Spider'dan ve klasikten birer el: desteden kart, bir kart parmakla sürüklenir, uygulama kapatılıp açılır, "Oyuna devam et" aynı eli açar;
- aynısı uçak modunda;
- telefonun geri tuşu her açılışta;
- klasikte ipucu yanarken gösterdiği hamle yapılır, geri alınır (24 Aralık'taki boş ekran hatası, #85);
- kart sesleri (çalar, başka uygulamanın sesini kesmez, telefon sessizken susar);
- ödüllü reklam: ipucu ve geri al hakkı bitmişken kutu, Google'ın test reklamı, ödül, süre reklamda durur; uçak modunda "reklam yok";
- ekran görüntüleri dört sürümde aynı mı.

Biri kırmızıysa imza işi hiç çalışmaz; bunu atlatan ayar yoktur. Dört sır girilmemişse deneme yine çalışır, imza işi "sırlar eksik" diye durur.
İmza sırlarını yalnız imza işi görür. Sonraki her sürümde `versionCode` bir artar. Dosyalar: `araclar/android/`, `acilis-denemesi.yml`,
`android-paketi.yml`; yöntem DK Lite'taki gibi.

## Yükleme anahtarı (bir kez; Kemal yapar)

Anahtar ve parola depoya, belgeye, sohbete yazılmaz; ajansa ve Kol'a verilmez. **DK Lite'tan ayrı anahtar** (Kemal, 24 Aralık 2026).
Yeri: KKM → Oyunlar → **Düzada Cards Club** → Yayın → **Anahtarı oluştur**. Anahtar orada üretilir,
yedeği güvenli yere konur, **bu deponun**
Settings → Secrets and variables → Actions sayfasına dört sır girilir: `UPLOAD_KEYSTORE_BASE64`, `UPLOAD_KEYSTORE_PASSWORD`,
`UPLOAD_KEY_ALIAS` (sayfada yazan ad), `UPLOAD_KEY_PASSWORD`. DK Lite'ın sırları bu depoya kendiliğinden geçmez.
Sırlar girilince imza kendiliğinden çalışır.

## Play'e yüklemeden önce

- Bütün sıra tek yerde: `kapali-test.md`.
- Reklam, reklam kimliği ve veri güvenliği beyanları reklamlı sürüme çevrilir (`play-console-beyanlari.md`).
- kems.company'deki gizlilik sayfası oyundaki metinle aynı olmalı (28 Aralık'ta değişti).

## Ne denendi (24 Aralık 2026, reklamsız 1.0.0, bilgisayarda)

| Bakılan | Sonuç |
|---|---|
| Derleme (iş akışındaki komutlar) | Hatasız; paket yaklaşık 3,9 MB |
| Paketin içi | Kimlik, sürüm, API 26 / 37 doğru; izinler internet, titreşim ve Android kitaplığının uygulamaya özel iç izni; reklam kodu, iç not, deneme girişi yok; 16 KB sayfa uyumlu |
| İmza | Tek kullanımlık deneme anahtarıyla doğrulandı, anahtar silindi |
| Android taklidi (`araclar/telefon-denetimi.cjs`) | Geri tuşu, çıkış, arka plan, internetsiz açılış, kapatılan oyunda yarım el, büyük yazı, kamera deliği payı; 360 × 640 ve 412 × 915, iki dil |
| Eski tarayıcı (gerçek eski Chromium'lar) | 79'da oyun açılmaz, "Tarayıcını güncelle" sayfası çıkar. 80, 84, 87, 88, 100, 107, 109'da açılır ve masa kurulur; 80–83'te düğme araları dar |
| Açılış denemesi (GitHub, Android 13–16 simülatörü) | Dört sürümde de çökme ve "yanıt vermiyor" yok; yukarıdaki adımların hepsi geçti (`docs/ekran-goruntuleri/acilis-android-13-16.jpg`) |

**1.0.1, 28 Aralık 2026 (GitHub, Android 13–16 simülatörü, Google'ın test reklamı):** dört sürümde de geçti: ipucu ve geri al kutusu, reklam, ödül, reklamda duran
süre, uçak modunda "reklam yok". İlk turda Android 16'da reklam hiç gelmedi: Google reklamı verdi, videosunun sunucusu o makineye cevap vermedi. Böyle bir
sonuç geçmiş sayılmaz, nedeni kayda yazılır, iş yeniden çalıştırılır. Gerçek AdMob birimleri ilk kez "Android paketi"nde denenir.

**Denemenin bulduğu iki oyun hatası (düzeldi):**

- **Kısa sürükleme boşa gidiyordu.** Telefon yavaşken parmak, ekran yeni konumu çizmeden kalkarsa oyun bunu dokunuş sanıyor, kart taşınmıyor,
  yalnız seçiliyordu. Bilgisayarda sayfa 300 ms meşgulken normal hızda sürükleme eski kodda 10'da 0, yeni kodda 10'da 10 sayıldı.
- **Geri tuşu bazı açılışlarda ölüydü.** Android 13'te 56 açılışın 20'sinde. Capacitor sayfa açılırken bütün dinleyicileri siler; oyun ondan
  önce kaydolunca geri tuşunun haberi gelmiyordu. Artık telefon haberi oyuna doğrudan verir (`MainActivity.java`).

**25 Aralık 2026'da eklenen:** paket üretilmeden önce kural testleri (`npm test`) koşar; kırmızıysa paket üretilmez, denenmez, imzalanmaz. Deneme
sayfadaki yakalanmamış betik hatalarını da toplar; biri bile varsa kırmızıdır. Toplayıcı her denemede bilerek çıkarılan bir hatayla sınanır.

**Eski Android'ler neden yok (25 Aralık 2026'da denendi):** simülatörün içindeki tarayıcı eski kalmış, güncellenmiyor. Android 8 (Chrome 69) ve 10
(Chrome 74): uygulama çökmedi, ama oyun açılmadı; tasarlandığı gibi "Update your browser" sayfası çıktı. Android 11 (Chrome 83): üç açılış
temiz, el denenemedi (deneme betiğinin yazımı o tarayıcıya yeni) ve düğme araları dar olduğu için öbür sürümlerle aynı görünmüyor. Tarayıcısı güncel
eski bir telefonda oyun denenmedi. Deneme gevşetilmedi; Android 13–16 zorunlu.

**Simülatörün çizim hatası:** ilk turda Android 15 ve 16'da ekranlar bozuk çizildi (logonun yarısı iki kez, oyun seçiminin üstü boş). Aynı paket
simülatörün başka bir ekran kartı ayarında düzgün; tarayıcının ekran kartıyla çizmesi kapatılınca da düzeliyor. Neden simülatörün o ayarı; oyunda
değişen yok. Deneme düzgün çizen ayara geçti ve görüntüleri artık kendisi karşılaştırıyor.

**Denenmedi:** paket hiçbir gerçek telefonda açılmadı (simge, kamera deliği, titreşim, telefonun yazı ayarı). İlk kurulumda Android 15 ve 16'lı
bir telefonda giriş ekranına ve oyun seçimine bakılsın. İmza işi 28 Aralık 2026'da 1.0.0 ile çalıştı.
