# Google Play · Uygulama içeriği beyanları

**Reklamlı ilk paket (1.0.1, kod 2) için. Kemal onaylar, Kol girer.** Hazırlayan: Kems Ajans, Oyun Geliştiricisi; 28 Aralık 2026'da reklamlı
pakete çevrildi (Kemal: ilk paket reklamlı). Reklamsız 1.0.0 Play'e hiç yüklenmedi, onun cevapları kalktı.

Reklam, reklam kimliği ve veri güvenliği cevapları 1.0.1'in **imzalı paketi hazır olunca, yüklemeden hemen önce** girilir. Reklam beyanını
yanlış vermek uygulamanın askıya alınmasına yol açabilir ([Google](https://support.google.com/googleplay/android-developer/answer/9859455)).

Yer: Play Console → oyun → **İzle ve iyileştir → Politika ve programlar → Uygulama içeriği**. Sıra önemli: Google, hedef kitleden önce gizlilik,
reklam ve giriş bilgilerini ister ([kaynak](https://support.google.com/googleplay/android-developer/answer/9867159)).

| # | Beyan | Cevap |
|---|---|---|
| 1 | Gizlilik politikası | `https://kems.company/cards-club/gizlilik/` (Kemal, 25 Aralık 2026; açılıyor, İngilizcesi `https://kems.company/en/cards-club/privacy/`) |
| 2 | Giriş bilgileri (uygulama erişimi) | **Bütün işlevler özel erişim olmadan kullanılabilir** |
| 3 | Reklamlar | **Evet**; isteğe bağlı ödüllü reklam da reklamdır, sayfada "Reklam içerir" yazar |
| 4 | Reklam kimliği | **Evet** · Reklam veya pazarlama · Analiz · Dolandırıcılığı önleme, güvenlik ve uyumluluk |
| 5 | İçerik derecelendirmesi | `yas-derecelendirmesi.md`. **Gönderildi, en düşük sınıf çıktı** (Kol, 28 Aralık 2026); ankette reklam sorusu yoktu, yenilemek gerekmez |
| 6 | Veri güvenliği | Aşağıdaki tablo ve `veri-guvenligi.md`: **veri toplanıyor** (AdMob) |
| 7 | Haber uygulaması | **Hayır** |
| 8 | Sağlık | **Sağlık özelliği yok** |
| 9 | Devlet uygulaması | **Hayır** |
| 10 | Finansal özellikler | **Finansal özellik yok** (oyunda para, bahis, ödeme yok) |
| 11 | Hedef kitle | **13–15 · 16–17 · 18 ve üstü** (Kemal, 9 Aralık: 13 ve üstü). 12 ve altı işaretlenmez |
| 12 | Mağaza sayfası çocukların ilgisini istemeden çekebilir mi (sorulursa) | Öneri: **Hayır** (sade kart oyunu) |

Hesap düzeyindekiler (kimlik, tacir beyanı) DK Lite'la ortak ve tamam. Play Console burada olmayan bir beyan sorarsa boş geçilmez, ajansa yazılır.

## Veri güvenliği: soru soru

| Soru | Cevap |
|---|---|
| Uygulama, gerekli veri türlerinden birini topluyor ya da paylaşıyor mu? | **Evet** (AdMob) |
| Aktarımda şifreleme | **Evet** |
| Kullanıcı verilerinin silinmesini isteyebilir mi? | **Evet**; veri silme bağlantısı: gizlilik sayfası (contact@kems.company yazıyor; DK Lite'ta da böyle girildi) |
| Hesap oluşturma | **Hesap yok** |
| Veri türleri | Yaklaşık konum · Uygulama etkileşimleri · Kilitlenme günlükleri · Tanılama · Cihaz veya diğer kimlikler: toplanıyor ve paylaşılıyor, **zorunlu** (`veri-guvenligi.md`) |
| Satın alma geçmişi | **Yok** (satış yok) |

Oyunun kendisi veri göndermez: ayarlar, ilerleme, haklar ve reklam sayacı telefonda durur. Beyan edilen her şey AdMob'un aldığıdır.
Form, Play'de o an dağıtılan **bütün sürümlerin toplamını** anlatır ([kaynak](https://support.google.com/googleplay/android-developer/answer/10787469)).

## Doğrulanmadı

- Google yedeklemesi: telefonda açıksa Android ilerlemeyi oyuncunun kendi yedeğine alabilir. Google'ın form sayfası, kullanıcının kendi
  buluta yüklediği dosyalar için bir açıklama veriyor, Android'in otomatik yedeği için açık bir cümle bulunamadı. DK Lite'taki gibi "toplama" sayılmadı.
- Seçeneklerin Türkçe adları ve 7–10. beyanların tam sorusu. Kol 11 beyanın hepsini doldurdu (28 Aralık 2026); reklam, reklam kimliği ve
  veri güvenliği reklamsız hâliyle duruyor, yukarıdaki cevaplara çevrilecek.
