# Veri güvenliği formu ve uygulama beyanları · ödüllü reklamlı sürüm (AdMob) · cevap taslağı

> **TASLAK · Kemal onaylar ve gönderir.** Play Console'a ve App Store Connect'e hiçbir şey girilmedi. 22 Aralık 2026'da
> Kemal'in 9 Aralık kararına göre yeniden yazıldı: ücretsiz, yalnız isteğe bağlı **ödüllü reklam** (AdMob), hedef yaş **13 ve
> üstü**, mağaza hesabı DK Lite ile aynı Google Play hesabı. 8 Aralık'taki reklamsız hâli git geçmişinde.
> Hukuki kontrol yapılmadı. Hazırlayan: Kems Ajans, Oyun Geliştiricisi.
>
> `[Kol/Kemal]` yazan hücre bilinmiyor ya da karar bekliyor; tahminle doldurulmadı.

## Önce bilinmesi gereken

- **Kapalı testin paketi reklamsız (24 Aralık 2026).** 1.0.0 paketinde AdMob ve reklam kimliği izni yok; paket okundu, izinler
  internet ve titreşim. Aşağıdaki cevaplar **reklamlı** sürüm içindir. Kapalı test reklamsız paketle açılırsa: veri toplanıyor mu
  **Hayır**, Reklamlar **Hayır**, Reklam kimliği **Hayır**; reklamlı sürüm yüklenmeden önce hepsi aşağıdakine çevrilir.

- **Reklam kodu ve telefon paketi henüz yok.** Bugünkü oyun (web) hiçbir veri toplamaz ve göndermez; web'de reklam yok, ödül
  reklamsız verilir. Aşağıdaki cevaplar reklam kodu girmiş **mağaza sürümü** içindir. Paket hazır olunca içindeki izinlere ve
  kütüphanelere bakılır, form son kez karşılaştırılır.
- Oyunun kendisi mağaza sürümünde de bize veri göndermez: ilerleme ve ayarlar telefonda durur. Beyan edilen her şey AdMob'un
  aldığıdır; Google bunu beyan etmekten uygulama sahibini sorumlu tutar.
- **Kaynak** (22 Aralık 2026'da açılıp okundu): Google'ın AdMob kütüphanesi için Play veri açıklaması,
  https://developers.google.com/admob/android/privacy/play-data-disclosure (kütüphane 25.6.0 için yazılmış) ve App Store açıklaması,
  https://developers.google.com/admob/ios/privacy/data-disclosure (13.12.0). Kütüphanenin sürümü değişince sayfa da değişir; formu
  doldururken yeniden bakılır, fark varsa **sayfa geçerlidir**.

## Google Play · Veri güvenliği · genel sorular

| Soru | Taslak cevap | Not |
|---|---|---|
| Uygulamanız gerekli kullanıcı verisi türlerinden herhangi birini topluyor ya da paylaşıyor mu? | **Evet** | AdMob toplar ve paylaşır (Google'ın sayfası). |
| Toplanan bütün veriler aktarım sırasında şifreleniyor mu? | **Evet** | Google'ın sayfası: aktarım TLS ile şifreli. |
| Kullanıcıların verilerinin silinmesini isteyebileceği bir yol sunuyor musunuz? | `[Kol/Kemal]` | Oyunun kendisi veri toplamaz. Oyuncu reklam kimliğini telefonun ayarından sıfırlar ya da siler; destek contact@kems.company. Bunun "Evet" sayılıp sayılmadığı hukuki kontrolde. |
| Hesap oluşturma | **Hesap yok** | |
| Bağımsız güvenlik incelemesi | **Hayır** | |

## Google Play · veri türleri

| Veri türü | Toplanıyor | Paylaşılıyor | Amaç | Zorunlu mu, isteğe bağlı mı |
|---|---|---|---|---|
| **Konum → Yaklaşık konum** (IP adresinden tahmin) | Evet | Evet | Reklam veya pazarlama; Analiz; Dolandırıcılığı önleme, güvenlik ve uyumluluk | `[Kol/Kemal]` (aşağıdaki not) |
| **Uygulama etkinliği → Uygulama etkileşimleri** (açılış, dokunma, reklam videosu izleme) | Evet | Evet | Aynı üçü | `[Kol/Kemal]` |
| **Uygulama bilgisi ve performansı → Kilitlenme günlükleri** | Evet | Evet | Aynı üçü | `[Kol/Kemal]` |
| **Uygulama bilgisi ve performansı → Tanılama** (açılış süresi, takılma, pil) | Evet | Evet | Aynı üçü | `[Kol/Kemal]` |
| **Cihaz veya diğer kimlikler** (reklam kimliği, uygulama grubu kimliği) | Evet | Evet | Aynı üçü | `[Kol/Kemal]`; Google'ın sayfasına göre reklam kimliğinin toplanması isteğe bağlıdır, oyuncu kimliği sıfırlar ya da siler |
| Finansal bilgi → **Satın alma geçmişi** | `[Kol/Kemal]` | `[Kol/Kemal]` | | Yalnız kozmetik deste ve masa paketleri ilk mağaza sürümünde satılırsa sorulur (aşağıda) |
| Ad, e-posta, telefon, kesin konum, kişiler, fotoğraf ve video, ses, dosyalar, takvim, sağlık, mesajlar, web'de gezinme | **Hayır** | Hayır | | Oyun istemez |

**"İsteğe bağlı" hücresi neden boş:** Google, isteğe bağlı demek için oyuncunun o veriyi vermeden oynayabilmesini ister. Reklam
kütüphanesi oyun açılırken mi, yoksa yalnız ödül düğmesine dokununca mı başlayacak, reklam kodu yazılınca belli olur; hücre o zaman
dolar. "Uygulama işlevi" amacı işaretlenmez: reklam olmasa da oyun çalışır.

## Bu cevapları değiştirecek şeyler

- **Kozmetik paket satışı** (Kemal, 9 Aralık: "kozmetik paketler satılabilir"): hangi paketin satılacağı ve fiyatı açık. İlk mağaza
  sürümünde satış olursa satın alma geçmişi satırı ve "Dijital satın alma" cevabı dolar. İlk sürümde satış var mı: `[Kol/Kemal]`.
- AdMob'a başka reklam ağı bağlanırsa (aracılık) her ağ ayrıca beyan edilir. Öneri: yalnız AdMob.
- Oyuna analitik, hesap ya da bulut kaydı eklenirse.
- Paketleme aracı kendi kütüphanesini eklerse.

## Google Play · "Uygulama içeriği"ndeki öbür beyanlar

Seçeneklerin tam adı Play Console'da görülür; ekran farklıysa oradaki soru geçerlidir.

| Beyan | Taslak cevap | Gerekçe |
|---|---|---|
| Gizlilik politikası | `https://hkemal94.github.io/kart-oyunu/gizlilik.html` | Metin ödüllü reklamı anlatır; hukuki kontrol bekliyor. DK Lite'ınki kems.company'ye taşındı; bu oyununki de taşınacak mı: `[Kol/Kemal]` |
| Uygulama erişimi | **Bütün işlevler özel erişim gerekmeden kullanılabilir** | Hesap ve giriş yok; gizli deneme girişi mağaza paketinde yok (`docs/deneme-girisi.md`) |
| Reklamlar | **Evet, uygulamam reklam içeriyor** | İsteğe bağlı ödüllü reklam da reklamdır; oyun sayfasında "Reklam içerir" yazar |
| Reklam kimliği | **Evet** · Reklam veya pazarlama, Analiz, Dolandırıcılığı önleme ve güvenlik | AdMob kullanır; paket reklam kimliği iznini taşır |
| İçerik derecelendirmesi | `yas-derecelendirmesi.md` | |
| Hedef kitle | **13–15, 16–17, 18 ve üstü** | Kemal, 9 Aralık: 13 ve üstü. 12 ve altı işaretlenmez |
| Mağaza girişi çocukların ilgisini istemeden çekebilir mi | Öneri: **Hayır** | Sade kart oyunu; çocuk karakteri, oyuncak dili yok |
| Haber, sağlık, devlet uygulaması | **Hayır** | |
| Finansal özellikler | **Yok** | Ödeme, kredi, kripto yok; oyunda para ya da jeton yok |

Hesap düzeyindekiler (geliştirici hesabı, tacir beyanı, reklam ödeme profili, app-ads.txt) DK Lite ile ortak ve yapıldı
(`docs/cikis-hazirlik.json`). Bu oyunun AdMob uygulaması ve ödüllü reklam birimleri açılmadı; kimlikler depoya yazılmaz.

## Ödüllü reklam: Google'ın kuralına uygunluk

Kaynak: AdMob "Ödül sunan reklam birimleri politikası", https://support.google.com/admob/answer/7313578 (22 Aralık 2026'da okundu).
Ödül üç şey (Kemal, 9 Aralık): ek ipucu, ek geri al hakkı, kilitli desteyi ya da masayı bir el deneme.

| Kural | Bizde |
|---|---|
| Ödül para ya da para yerine geçen bir şey olamaz; yalnız oyunun içinde kullanılır, başkasına devredilmez | Uygun: üçü de oyun içi ve devredilmez |
| Reklamdan önce ne yapılacağı ve ne kazanılacağı açıkça yazar | Tasarımda var (belge 5); reklam koduyla denetlenir |
| Reklam yalnız oyuncu açıkça isteyince açılır, geçilebilir; istemeyen oyuna aynen devam eder | Tasarımda var; reklam koduyla denetlenir |
| "Bizi desteklemek için izle" gibi yönlendiren yazı yok | Oyunda yok |
| Rastgele ödül varsa şansı önceden söylenir | Rastgele ödül yok |
| Puan ya da yorum karşılığı ödül | Oyunda yok: puan ya da yorum isteyen hiçbir ekran yok |

## App Store · App Privacy (Gizlilik etiketi)

App Store'a çıkış kararı ve sırası `[Kol/Kemal]`; tablo Google'ın iOS sayfasına göre hazırlıktır.

| Soru | Taslak cevap | Not |
|---|---|---|
| Uygulamadan veri topluyor musunuz (ortaklar dahil)? | **Evet** | AdMob |
| Veri türleri | Yaklaşık konum · Cihaz kimliği · Ürün etkileşimi · Reklam verisi · Kilitlenme verisi · Performans verisi | Kilitlenme kaydı kullanıcıya bağlı değil; performans verisi kullanıcıyla ilişkili sayılır (Google'ın sayfası) |
| İzleme (App Tracking Transparency) | `[Kol/Kemal]` | Reklam kimliği kullanılırsa Apple'ın izin penceresi gerekir; kullanılmazsa gerekmez. Reklam koduyla seçilir |
| Gizlilik bildirimi (`PrivacyInfo.xcprivacy`) | Paketleme adımında | AdMob kütüphanesi kendi bildirimini taşır; oyununki ayrıca yazılır |

## Oyunun telefonda tuttuğu bilgiler (dışarı gitmez)

| Ne | Nerede |
|---|---|
| Ayarlar (dil, tema, ses, ses seviyesi, titreşim, yazı boyu, animasyon, seçili deste ve masa) | `kartOyunu.ayarlar` |
| Yarım kalan el, puan ve seri, istatistik | `kartOyunu.yarimEl`, `kartOyunu.puan.a`, `kartOyunu.istatistik` |
| Günlük mücadele, kulüp etkinliği, pul açılışları, son oyun seçimi | `kartOyunu.gunluk*`, `kartOyunu.etkinlik*`, `kartOyunu.pulAcilislari`, `kartOyunu.secim` |

Kodda ağ isteği yok; yazı tipi paketten gelir. Yalnız telefonda kalan bilgi Google'ın tanımında "toplama" sayılmaz. Web sürümünün
barındırıcısı (GitHub Pages) sayfa açılırken IP adresini kendi kaydına yazabilir; bu mağaza formuna girmez.

## Kol ve Kemal'den beklenen

1. İlk mağaza sürümünde kozmetik paket satışı olacak mı.
2. Silme isteği sorusunun cevabı ve gizlilik metninin hukuki kontrolü.
3. Gizlilik sayfası kems.company'ye taşınsın mı (DK Lite gibi).
4. AdMob'da bu oyunun uygulaması ve ödüllü reklam birimleri (DK Lite'la aynı hesap).

Denenmeyen: Play Console, App Store Connect ve AdMob'a girilmedi; reklam kodu ve paket olmadığı için hiçbir cevap paketle
karşılaştırılmadı.
