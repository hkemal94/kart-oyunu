# Veri güvenliği formu ve uygulama beyanları · ödüllü reklamlı sürüm (AdMob)

> **1.0.1 (kod 2) için cevaplar. Kemal onaylar, Kol girer.** Yalnız isteğe bağlı **ödüllü reklam** (AdMob), hedef yaş **13 ve üstü**, Play hesabı DK
> Lite ile aynı. 28 Aralık 2026'da reklam kodu yazılınca kodla karşılaştırılıp dolduruldu; DK Lite'ta girilen cevaplarla aynı. Hukuki kontrol yapılmadı.
> Hazırlayan: Kems Ajans, Oyun Geliştiricisi.

## Önce bilinmesi gereken

- **Ne zaman girilir:** 1.0.1'in imzalı paketi hazır olunca, yüklemeden hemen önce.
- Oyunun kendisi bize veri göndermez: ilerleme, ayarlar, geri al ve ipucu hakları, reklam sayacı telefonda durur. Beyan edilen her şey AdMob'un
  aldığıdır; Google bunu beyan etmekten uygulama sahibini sorumlu tutar.
- **Zorunlu, çünkü:** reklam kütüphanesi oyun açılırken başlar ve reklamı önceden yükler (`src/reklam/reklam.ts`); oyuncu hiç reklam izlemese de
  veri gidebilir.
- Paketteki kütüphane Google'ın yenisi (GMA Next-Gen SDK, `ads-mobile-sdk` 1.2.1; DK Lite'takiyle aynı). Sayfası formu doldururken açık tutulur, fark
  varsa **sayfa geçerlidir**: https://developers.google.com/admob/android/next-gen/privacy/play-data-disclosure

## Google Play · Veri güvenliği · genel sorular

| Soru | Taslak cevap | Not |
|---|---|---|
| Uygulamanız gerekli kullanıcı verisi türlerinden herhangi birini topluyor ya da paylaşıyor mu? | **Evet** | AdMob toplar ve paylaşır (Google'ın sayfası). |
| Toplanan bütün veriler aktarım sırasında şifreleniyor mu? | **Evet** | Google'ın sayfası: aktarım TLS ile şifreli. |
| Kullanıcıların verilerinin silinmesini isteyebileceği bir yol sunuyor musunuz? | **Evet**; bağlantı: gizlilik sayfası | Sayfada silme isteğinin contact@kems.company adresine yazılacağı söylenir (DK Lite'ta da böyle girildi). Hukuki kontrolde. |
| Hesap oluşturma | **Hesap yok** | |
| Bağımsız güvenlik incelemesi | **Hayır** | |

## Google Play · veri türleri

| Veri türü | Toplanıyor | Paylaşılıyor | Amaç | Zorunlu mu, isteğe bağlı mı |
|---|---|---|---|---|
| **Konum → Yaklaşık konum** (IP adresinden tahmin) | Evet | Evet | Reklam veya pazarlama; Analiz; Dolandırıcılığı önleme, güvenlik ve uyumluluk | **Zorunlu** |
| **Uygulama etkinliği → Uygulama etkileşimleri** (açılış, dokunma, reklam videosu izleme) | Evet | Evet | Aynı üçü | **Zorunlu** |
| **Uygulama bilgisi ve performansı → Kilitlenme günlükleri** | Evet | Evet | Aynı üçü | **Zorunlu** |
| **Uygulama bilgisi ve performansı → Tanılama** (açılış süresi, takılma, pil) | Evet | Evet | Aynı üçü | **Zorunlu** |
| **Cihaz veya diğer kimlikler** (reklam kimliği, uygulama grubu kimliği) | Evet | Evet | Aynı üçü | **Zorunlu**; Google'ın sayfasına göre reklam kimliğinin toplanması isteğe bağlıdır, oyuncu kimliği sıfırlar ya da siler |
| Finansal bilgi → **Satın alma geçmişi** | **Hayır** | Hayır | | Oyunda satış yok |
| Ad, e-posta, telefon, kesin konum, kişiler, fotoğraf ve video, ses, dosyalar, takvim, sağlık, mesajlar, web'de gezinme | **Hayır** | Hayır | | Oyun istemez |

"Uygulama işlevi" amacı işaretlenmez: reklam olmasa da oyun çalışır. Konum, kamera, mikrofon, rehber, dosya, bildirim izni istenmez.

## Bu cevapları değiştirecek şeyler

- **Kozmetik paket satışı** gelirse (Kemal, 9 Aralık: "satılabilir"; 1.0.1'de yok) satın alma geçmişi satırı değişir.
- AdMob'a başka reklam ağı bağlanırsa (aracılık) her ağ ayrıca beyan edilir. Öneri: yalnız AdMob.
- Oyuna analitik, hesap ya da bulut kaydı eklenirse.
- Paketleme aracı kendi kütüphanesini eklerse.

## Google Play · "Uygulama içeriği"ndeki öbür beyanlar

`play-console-beyanlari.md`: tek tablo, 1.0.1'in cevapları (28 Aralık 2026).

Hesap düzeyindekiler (geliştirici hesabı, tacir beyanı, reklam ödeme profili, app-ads.txt) DK Lite ile ortak ve yapıldı
(`docs/cikis-hazirlik.json`). Bu oyunun AdMob uygulaması ve iki ödüllü birimi (geri al, ipucu) açıldı (Kemal, 28 Aralık 2026);
kimlikler depoya yazılmaz.

## Ödüllü reklam: Google'ın kuralına uygunluk

Kaynak: AdMob "Ödül sunan reklam birimleri politikası", https://support.google.com/admob/answer/7313578 (22 Aralık 2026'da okundu).
Ödül iki şey: ek ipucu ve ek geri al hakkı (Kemal, 28 Aralık).

| Kural | Bizde |
|---|---|
| Ödül para ya da para yerine geçen bir şey olamaz; yalnız oyunun içinde kullanılır, başkasına devredilmez | Uygun: ikisi de oyun içi ve devredilmez |
| Reklamdan önce ne yapılacağı ve ne kazanılacağı açıkça yazar | Var: kutuda yazar (denetim: `araclar/reklam-ekran-denetimi.cjs`) |
| Reklam yalnız oyuncu açıkça isteyince açılır, geçilebilir; istemeyen oyuna aynen devam eder | Var: yalnız düğmeyle; "Hayır, teşekkürler" hep görünür (`araclar/reklam-kurali-denetimi.mjs`) |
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
| Kalan geri al ve ipucu hakkı, ödüllü reklam sayacı (günlük sayı, son ödül zamanı) | `kartOyunu.geriAl`, `kartOyunu.ipucu`, `kartOyunu.reklam` |

AdMob dışında ağ isteği yok; yazı tipi ve sesler paketten gelir. Yalnız telefonda kalan bilgi Google'ın tanımında "toplama" sayılmaz. Web sürümünün
barındırıcısı (GitHub Pages) sayfa açılırken IP adresini kendi kaydına yazabilir; bu mağaza formuna girmez.

## Beklenen

1. Kol: cevaplar 1.0.1 yüklenmeden önce Play'e girilir.
2. Hukukçu: gizlilik metni ve silme sorusu (`docs/hukuki-kontrol.md`).

Denenmeyen: Play Console, App Store Connect ve AdMob'a ajans girmedi.
