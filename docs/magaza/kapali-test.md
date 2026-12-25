# Düzada Cards Club · Kapalı test: baştan sona tek liste

## Teste gitmeden dört hazırlık (Kemal, 24 Aralık 2026; her oyunda aynı)

Dördü de hazır olmadan paket testçiye gitmez. Bugün dördü de yapılmadı.

1. **AdMob:** bu oyunun kaydı açılır, yüklenecek sürüm (1.0.0) test listesine eklenir. İlk paket reklamsız; kayıt yine önceden hazırlanır.
2. **Testçi listesi:** Google grubu Play'deki kanala bağlanır (10. adım). Adres buraya yazılmaz.
3. **Testers Community siparişi:** ücretli. Kol sayfayı açar, ödeme anında Kemal'e sorulur; ödemeyi yalnız Kemal yapar.
4. **Kemal'in telefonu:** aynı imzalı paket, 11. adımdan önce Play'in dahili uygulama paylaşımıyla açılır.

Test sürerken en az üç güncelleme çıkar; üretim başvurusu ondan sonra.

## Durum

**24 Aralık 2026: hazırlık. Play'e hiçbir şey girilmedi. Paket GitHub'da üretildi ve Android 13–16 simülatöründe denendi; imzalı paket yok.** Hazırlayan: Kems Ajans, Oyun
Geliştiricisi. Yol, DK Lite'ın aynı günlerde geçtiği yoldur; aynı Play hesabı kullanılır.

**Kesin (Kemal, 24 Aralık 2026):** uygulama kimliği `company.kems.cardsclub` · mağaza adı **Düzada Cards Club** · DK Lite'tan **ayrı**
yükleme anahtarı · kapalı test paketi **reklamsız** (6 Aralık).

Kim: **Kemal** = giriş, parola, onay kutuları · **Kol** = ekranları açar ve doldurur · **Ajans** = belge, paket düzeltmesi, öneri PR'ı.

## Sıra

| # | Kim | Nereye basılır | Ne yazılır, ne seçilir | Kemal neye onay verir |
|---|---|---|---|---|
| 1 | Kemal | Yapıldı (24 Aralık 2026) | "Kemal'in kararları" (aşağıda) | Mağaza metni, öne çıkan görsel, gizlilik cümlesi, kategori: onaylı |
| 2 | Kemal | KKM → Oyunlar → **Düzada Cards Club** → Yayın → **Anahtarı oluştur** | Yeni parola (en az 12 karakter, Türkçe harf ve boşluk yok). DK Lite'ın dosyası ve parolası kullanılmaz. Yedek dosya indirilir, parola yöneticisine konur | Hiçbir yere onay yok; anahtar yalnız Kemal'de durur |
| 3 | Kemal | GitHub → `kart-oyunu` → Settings → Secrets and variables → Actions → **New repository secret** (dört kez) | `UPLOAD_KEYSTORE_BASE64`, `UPLOAD_KEYSTORE_PASSWORD`, `UPLOAD_KEY_ALIAS`, `UPLOAD_KEY_PASSWORD`; değerler sayfadan kopyalanır | Paketin bu anahtarla imzalanmasına |
| 4 | Kol | GitHub → `kart-oyunu` → Actions → **Android paketi** → Run workflow → `main` | Açılış denemesinin bütün işleri yeşil, özette **"İmzalı"** yazmalı. Artifacts → **cards-club-play** indirilir, zip'ten `app-release.aab` çıkar (`deneme-paketi` yüklenmez) | |
| 5 | Kol, Kemal | Play Console → Ana sayfa → **Uygulama oluştur** | `magaza-ayarlari.md` → 1. **Paket adı kalıcıdır:** `company.kems.cardsclub` harf harf bakılır | Üç kutu: Geliştirici Program Politikaları · ABD ihracat yasaları · Play App Signing Hizmet Şartları |
| 6 | Kol | İzle ve iyileştir → Politika ve programlar → **Uygulama içeriği** | `play-console-beyanlari.md`, **"Şimdi gir"** sütunu, oradaki sırayla. Gizlilik politikası adresi: `https://kems.company/cards-club/gizlilik/` | Beyanların doğruluğuna: reklam yok, veri toplanmıyor, 13 yaş ve üstü |
| 7 | Kol | Kullanıcı artır → Mağaza varlığı → **Mağaza ayarları** | `magaza-ayarlari.md` → 2 ve 3 | |
| 8 | Kol | Kullanıcı artır → Mağaza varlığı → **Mağaza girişi** | `magaza-girisi.md`: ad, iki açıklama, simge, öne çıkan görsel, ekran görüntüleri; önce Türkçe, sonra "Çeviri ekle → İngilizce" | Metin ve görsellere (1. adımda verilmiş olur) |
| 9 | Kol | Test ve sürüm → Test → **Kapalı test** → hazır gelen Alpha kanalı → Ülkeler | DK Lite'taki ülkelerin aynısı (öneri) | |
| 10 | Kol, Kemal | Aynı kanal → **Test kullanıcıları** → Google Grupları | Grup adresi (depoya yazılmaz). Geri bildirim: contact@kems.company | Testçi hizmetinin ödemesine (yukarıda, 3. hazırlık) |
| 11 | Kol | Aynı kanal → **Yeni sürüm oluştur** → `app-release.aab`'ı yükle | İmza sorulursa **Google'ın oluşturduğu anahtar** (önerilen). Ekranda `1.0.0`, kod `1`. Sürüm notu aşağıda | Google'ın bu uygulamanın imza anahtarını saklamasına |
| 12 | Kol, Kemal | İleri → hata yoksa Kaydet → Yayınlama genel bakışı → **İncelemeye gönder** | Uyarı çıkarsa metni not edilir; hata çıkarsa durulur, ajansa yazılır | Google'ın incelemesine |
| 13 | Kol | Test kullanıcıları → **katılım bağlantısını kopyala** (inceleme geçince) | Gruba "Davet yazısı" ile gider | Davetin gönderilmesine |
| 14 | Testçiler | Bağlantı → **Test kullanıcısı ol** → Play'den indir | En az **12 kişi** katılınca 14 gün başlar | |
| 15 | Kol, Ajans | Play Console → kanal; Test geri bildirimi | 14 gün boyunca hatalar düzeltilir, yeni paket aynı kanala yüklenir | Her düzeltme PR'ına |
| 16 | Kemal, Kol | Play Console → Kontrol paneli → **Üretim erişimi için başvur** | Üç bölüm: kapalı test, oyun, hazır olma. Cevap taslağını ajans test bitince gerçek geri bildirimle yazar | Başvuruya |
| 17 | Ajans | | Reklamlı sürüm ayrı iştir: önce reklam birimleri ve kod, sonra beyanlar değişir ("Reklam eklenince") | |

**4. ve 11. adımın koşulu (Kemal, 24 Aralık 2026):** paket Android simülatöründe (13–16) açılış denemesinden geçmeden imzalanmaz, Play'e
yüklenmez: iki açılış, internetsiz açılış, varsa reklam/ödül akışı, ekran görüntüsü (DK Lite'ın 24 Aralık'taki açılış çökmesinden ders). Bunu "Android
paketi" iş akışı kendisi yapar; biri kırmızıysa imzalı paket çıkmaz. Her yüklemeden sonra Play'in **lansman öncesi raporuna**
bakılır.

Menü adları Google'ın İngilizce yardım sayfalarından (24 Aralık 2026) çevrildi; Türkçe Play Console'da biraz farklı görünebilir.

## Kanal açıldıktan sonra

- **Kanalı duraklatma, testçi listesini silme.** 14 gün kesintisiz sayılır; çıkıp dönen kişinin 14 günü baştan başlar.
- Yeni paket yüklemek günü sıfırlamaz, kişiler yeniden katılmaz (DK Lite'ta böyle yürüyor).
- Her yeni pakette `versionCode` bir artar; aynı kod ikinci kez yüklenemez.

## Google'ın kuralı (24 Aralık 2026'da okundu)

- 13 Kasım 2023'ten sonra açılan kişisel hesapta herkese açık yayından önce kapalı test zorunlu: başvuru anında **en az 12 kişi, son 14 gün
  kesintisiz** kayıtlı. ([kaynak](https://support.google.com/googleplay/android-developer/answer/14151465)) Sayfa "must run a closed test
  for their app" (uygulaması için kapalı test yapmalı) diyor; hesaptaki her uygulama için ayrı sayılıp sayılmadığını açıkça yazmıyor. **Ayrı
  sayılacağını varsayıyoruz:** DK Lite'ın testçileri bu oyuna sayılmaz, bu oyunun bağlantısından ayrıca katılırlar.
- Başvuru incelemesi genelde en çok 7 gün sürer, uzayabilir. Testçi az oynarsa test uzatılabilir (aynı sayfa).
- Kapalı testteki uygulama da veri güvenliği formunu doldurur ([kaynak](https://support.google.com/googleplay/android-developer/answer/10787469)).
- Gizlilik politikası, uygulama veri toplamasa da hem Play'de hem oyunun içinde bulunur
  ([kaynak](https://support.google.com/googleplay/android-developer/answer/9859455)). Oyunda var: Ayarlar → Hakkında.

## Testçiler

Testçi hizmeti (Testers Community) ücretlidir; ödeme anı gelince Kemal'e sorulur, ajans ve Kol ödeme yapmaz. Ücret buraya yazılmadı
(veri yok). Sipariş 10. adımdan önce gerekir; 1–9 beklemeden yürür.

## Sürüm notu (taslak; en çok 500 harf)

```
<tr-TR>
Düzada Cards Club, ilk kapalı test sürümü. Gördüğün hata ve önerileri contact@kems.company adresine yazabilirsin.
</tr-TR>
<en-US>
Düzada Cards Club, first closed test build. Please send bugs and suggestions to contact@kems.company.
</en-US>
```

Sürüm adı kutusu: `1.0.0 (1)` (yalnız Play Console'da görünür).

## Davet yazısı (taslak; Kemal düzenler)

> Merhaba. Düzada Cards Club'ı (Spider ve klasik solitaire) Google Play'de yayınlamadan önce deniyoruz. Android telefon ve Google hesabı yeterli.
>
> 1. Gruba katıl: `[grup bağlantısı]`
> 2. Bağlantıyı aç, "Test kullanıcısı ol"a bas, oyunu Play'den indir: `[katılım bağlantısı]`
> 3. 14 gün testten çıkma, ara sıra oyna. Hata ve önerini contact@kems.company adresine yaz ya da Play'deki oyun sayfasından gönder.

## Telefonda bakılacaklar (gerçek telefonda hiçbiri denenmedi)

1. Simge ve altındaki ad; lacivert açılış; tam ekran, dikey.
2. Uçak modunda açılır, oynanır.
3. Kart taşıma, çift dokunuş, titreşim; dört renk Spider'da kartlar okunur.
4. Geri al hakkı bitince "Bir hak al": reklam çıkmaz, hak hemen gelir.
5. Geri tuşu: masadan ana ekrana döner, el saklanır; açılışta çıkış sorusu gelir.
6. Oyunu kapatıp aç: "Oyuna devam et" aynı eli açar.
7. Kamera deliği olan telefonda üst yazılar deliğin altında kalmaz.

## Reklam eklenince (kapalı testten sonra, ayrı iş)

Reklamlı paket **yüklenmeden önce** beyanlar "Reklamlı sürüm" sütununa çevrilir: Google, veri güvenliği formunun o an dağıtılan bütün sürümlerin
toplamını anlatmasını ister. Mağaza metninde reklam cümlesi de değişir (`magaza-girisi.md` → "Reklam cümlesi").

## Kemal'in kararları

| Konu | Karar | Tarih |
|---|---|---|
| Gizlilik ve KVKK metninin başına cümle | **Onaylı:** "Kapalı test sürümünde reklam yoktur; reklam bölümleri reklamlı sürümle geçerli olur." Reklamlı sürümle birlikte kalkar | 24 Aralık 2026 |
| Öne çıkan görsel | **Lacivert** (`gorseller/play-one-cikan-1024x500.png`) | 24 Aralık 2026 |
| Mağaza metni (`magaza-girisi.md`) | **Onaylı** | 24 Aralık 2026 |
| Kategori | **Kart** | 24 Aralık 2026 |
| Simgenin altındaki ad | **Cards Club** | 24 Aralık 2026 |
| Play'e girilecek gizlilik adresi | **kems.company:** `https://kems.company/cards-club/gizlilik/` (İngilizcesi `https://kems.company/en/cards-club/privacy/`); ikisi de yayında | 25 Aralık 2026 |

Açık:

| Konu | Seçenekler (ilk sıradaki öneri) | Ne zamana kadar |
|---|---|---|
| Testçi yolu | Ödeme anında sorulacak | 10. adım |
