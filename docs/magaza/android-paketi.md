# Düzada Cards Club · Android paketi (Google Play)

**TASLAK · Kemal onaylayacak.** Hazırlayan: Kems Ajans, Oyun Geliştiricisi, 24 Aralık 2026 (`ajans/android-paketi`).
Yöntem ve kararlar DK Lite'taki gibi (Capacitor: oyun paketin içinde durur, internetsiz açılır). Play'e hiçbir şey yüklenmedi.

## Paketin özellikleri

| Alan | Değer | Nerede |
|---|---|---|
| Uygulama kimliği | `company.kems.cardsclub` **(kesin; Kemal, 24 Aralık 2026). Play'de kalıcıdır, değişmez** | `capacitor.config.json`, `android/app/build.gradle` |
| Sürüm | 1.0.0 (versionCode 1). Oyunda "1.0" yazar, buradan okunur | `android/app/build.gradle` |
| Telefondaki ad | **Cards Club** (mağaza adı "Düzada Cards Club"; aşağıda "Simgenin altındaki ad") | `android/app/src/main/res/values/strings.xml` |
| Ekran | Dikey, tam ekran; çubuklar kenardan kaydırınca görünür | `AndroidManifest.xml`, `MainActivity.java` |
| Simge | Kemal'in seçtiği simge; ön katman, lacivert zemin, tek renk katman (`simge/`'den) | `res/mipmap-*` |
| Açılış | Lacivert zemin, ortada simgedeki kartlar | `res/values/styles.xml` |
| En düşük / hedef Android | 8.0 (API 26) / API 37; DK Lite'la aynı | `android/variables.gradle` |
| Tür | Oyun (`appCategory="game"`) | `AndroidManifest.xml` |
| İzin | İnternet (Android'in içindeki tarayıcı için; oyun istek göndermez) ve titreşim. İkisi de sorulmadan verilir | `AndroidManifest.xml` |
| Yedekleme | Açık, DK Lite'taki gibi: telefonda Google yedeklemesi açıksa kayıt oyuncunun kendi yedeğine girebilir | `AndroidManifest.xml` |
| Reklam | **Yok** (Kemal, 6 Aralık: kapalı testte reklam yok). AdMob ve reklam kimliği izni pakette yok | |

**Simgenin altındaki ad:** "Düzada Cards Club" sığmaz. Android'in yazı tipiyle ölçüldü: 12–14 boyunda 102–118 birim yer ister; 360 birimlik ekranda
dört sütunda bir simgeye en çok 90 birim düşer, telefon adı "Düzada Car…" diye keser. "Cards Club" 58–68 birim, sığar. **Böyle kalır (Kemal, 24 Aralık 2026).**
Gerçek telefonda bakılmadı.

**Reklamın yeri:** geri al hakkı bitince kutuda "Dokununca bir hak gelir." ve "Bir hak al" çıkar, hak hemen gelir; ipucu serbest. Web'deki
davranışın aynısı, yalnız web'i anlatan cümle yok. Reklam gelince `src/reklam/` altındaki iki dosya değişir.

## Paketi üretmek

1. GitHub → **Actions** → **"Android paketi"** → **Run workflow** → `main`.
2. Bitince **Summary** boyutu ve "İMZASIZ" yazar. **Artifacts → cards-club-imzasiz**: zip'in içinde `app-release.aab`.

**Açılış denemesi kurulana kadar imzalı paket üretilmez** (Kemal, 24 Aralık 2026). İş akışı imza sırlarını okumaz; sırlar girilse de paket
**imzasız** çıkar ve Play'e yüklenemez. Android simülatöründe (13–16) açılış denemesi DK Lite'ta yeşil olunca buraya ayrı öneriyle gelir, imza o
zaman geri açılır. Sonraki her sürümde `versionCode` bir artar.

## Yükleme anahtarı (bir kez; Kemal yapar)

Anahtar ve parola depoya, belgeye, sohbete yazılmaz; ajansa ve Kol'a verilmez. **DK Lite'tan ayrı anahtar** (Kemal, 24 Aralık 2026).
Yeri: KKM → Oyunlar → **Düzada Cards Club** → Yayın → **Anahtarı oluştur**. Anahtar orada üretilir,
yedeği güvenli yere konur, **bu deponun**
Settings → Secrets and variables → Actions sayfasına dört sır girilir: `UPLOAD_KEYSTORE_BASE64`, `UPLOAD_KEYSTORE_PASSWORD`,
`UPLOAD_KEY_ALIAS` (sayfada yazan ad), `UPLOAD_KEY_PASSWORD`. DK Lite'ın sırları bu depoya kendiliğinden geçmez.
Anahtar şimdiden hazırlanabilir; imza geri açılana kadar kullanılmaz.

## Play'e yüklemeden önce

- Bütün sıra tek yerde: `kapali-test.md`.
- Beyanlar reklamsız pakete göre girilir (`play-console-beyanlari.md` → "Şimdi gir"); reklamlı sürümden önce değişir.
- Oyundaki gizlilik ve KVKK metni mağaza sürümünün ödüllü reklamını ve onay formunu anlatır; kapalı testin paketinde ikisi de yok. İki metnin
  başındaki cümle bunu söyler (Kemal, 24 Aralık 2026); reklamlı sürümle birlikte kalkar.

## Ne denendi (24 Aralık 2026, bilgisayarda)

| Bakılan | Sonuç |
|---|---|
| Derleme (iş akışındaki komutlar) | Hatasız; paket yaklaşık 3,9 MB |
| Paketin içi | Kimlik, sürüm, API 26 / 37 doğru; izinler internet, titreşim ve Android kitaplığının uygulamaya özel iç izni; reklam kodu, iç not, deneme girişi yok; 16 KB sayfa uyumlu |
| İmza | Tek kullanımlık deneme anahtarıyla doğrulandı, anahtar silindi |
| Android taklidi (`araclar/telefon-denetimi.cjs`) | Geri tuşu, çıkış, arka plan, internetsiz açılış, kapatılan oyunda yarım el, büyük yazı, kamera deliği payı; 360 × 640 ve 412 × 915, iki dil |
| Eski tarayıcı (gerçek eski Chromium'lar) | 79'da oyun açılmaz, "Tarayıcını güncelle" sayfası çıkar. 80, 84, 87, 88, 100, 107, 109'da açılır ve masa kurulur; 80–83'te düğme araları dar |

**Denenmedi:** paket hiçbir telefonda ya da sanal telefonda açılmadı (simge, açılış ekranı, tam ekran, kamera deliği, geri hareketi, titreşim,
telefonun yazı ayarı). GitHub'daki iş akışı ana dalda, henüz çalıştırılmadı.
