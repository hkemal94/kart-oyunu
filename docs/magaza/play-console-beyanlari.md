# Google Play · Uygulama içeriği beyanları

**TASLAK · Kemal onaylar, Kol girer. Play'e hiçbir şey girilmedi (24 Aralık 2026).** Hazırlayan: Kems Ajans, Oyun Geliştiricisi.

**Şimdi yalnız "Şimdi gir" sütunu girilir.** Yüklenen paket (1.0.0) reklamsızdır; içi okundu: reklam kodu ve reklam kimliği izni yok, izinler
internet ve titreşim. "Reklamlı sürüm" sütununa, reklamlı ilk paket **yüklenmeden hemen önce** geçilir. Reklam beyanını yanlış vermek uygulamanın
askıya alınmasına yol açabilir ([Google](https://support.google.com/googleplay/android-developer/answer/9859455)).

Yer: Play Console → oyun → **İzle ve iyileştir → Politika ve programlar → Uygulama içeriği**. Sıra önemli: Google, hedef kitleden önce gizlilik,
reklam ve giriş bilgilerini ister ([kaynak](https://support.google.com/googleplay/android-developer/answer/9867159)).

| # | Beyan | **Şimdi gir: kapalı test (reklamsız)** | Reklamlı sürüm (sonra) |
|---|---|---|---|
| 1 | Gizlilik politikası | `https://hkemal94.github.io/kart-oyunu/gizlilik.html` (açılıyor; Türkçe ve İngilizce) | Aynı ya da kems.company'deki sayfa (Kemal'in kararı, `kapali-test.md`) |
| 2 | Giriş bilgileri (uygulama erişimi) | **Bütün işlevler özel erişim olmadan kullanılabilir** | Aynı |
| 3 | Reklamlar | **Hayır, uygulamam reklam içermiyor** | **Evet**; isteğe bağlı ödüllü reklam da reklamdır, sayfada "Reklam içerir" yazar |
| 4 | Reklam kimliği | **Hayır** | **Evet** · Reklam veya pazarlama · Analiz · Dolandırıcılığı önleme, güvenlik ve uyumluluk |
| 5 | İçerik derecelendirmesi | `yas-derecelendirmesi.md` → "Şimdi gir" | Aynı anket yeniden; değişen: reklam ve varsa satın alma |
| 6 | Veri güvenliği | Aşağıdaki tablo: **veri toplanmıyor** | Aşağıdaki tablo ve `veri-guvenligi.md` |
| 7 | Haber uygulaması | **Hayır** | Aynı |
| 8 | Sağlık | **Sağlık özelliği yok** | Aynı |
| 9 | Devlet uygulaması | **Hayır** | Aynı |
| 10 | Finansal özellikler | **Finansal özellik yok** (oyunda para, bahis, ödeme yok) | Aynı |
| 11 | Hedef kitle | **13–15 · 16–17 · 18 ve üstü** (Kemal, 9 Aralık: 13 ve üstü). 12 ve altı işaretlenmez | Aynı |
| 12 | Mağaza sayfası çocukların ilgisini istemeden çekebilir mi (sorulursa) | Öneri: **Hayır** (sade kart oyunu) | Aynı |

Hesap düzeyindekiler (kimlik, tacir beyanı) DK Lite'la ortak ve tamam. Play Console burada olmayan bir beyan sorarsa boş geçilmez, ajansa yazılır.

## Veri güvenliği: soru soru

| Soru | **Şimdi gir: kapalı test (reklamsız)** | Reklamlı sürüm (sonra) |
|---|---|---|
| Uygulama, gerekli veri türlerinden birini topluyor ya da paylaşıyor mu? | **Hayır** | **Evet** (AdMob) |
| Aktarımda şifreleme | Sorulmaz | Evet |
| Kullanıcı verilerinin silinmesini isteyebilir mi? | Sorulmaz | `[Kol/Kemal]` (hukuki kontrol) |
| Hesap oluşturma | **Hesap yok** (sorulursa) | Aynı |
| Veri türleri | Sorulmaz | Yaklaşık konum · Uygulama etkileşimleri · Kilitlenme günlükleri · Tanılama · Cihaz veya diğer kimlikler: toplanıyor ve paylaşılıyor (`veri-guvenligi.md`) |
| Satın alma geçmişi | Yok (satış yok) | İlk açık sürümde paket satışı olursa: `[Kol/Kemal]` |

**"Hayır" neden doğru:** paket internete istek göndermez (kod ve Android taklidiyle bakıldı); ayarlar ve ilerleme telefonda durur. Google, yalnız
telefonda işlenen veriyi beyan ettirmez ([kaynak](https://support.google.com/googleplay/android-developer/answer/10787469)).

**Ne zaman değişir:** form, Play'de o an dağıtılan **bütün sürümlerin toplamını** anlatır (aynı sayfa). Reklamlı paket teste bile girse cevap o anda
"Evet" olur.

## Doğrulanmadı

- Google yedeklemesi: telefonda açıksa Android ilerlemeyi oyuncunun kendi yedeğine alabilir. Google'ın form sayfası, kullanıcının kendi
  buluta yüklediği dosyalar için bir açıklama veriyor, Android'in otomatik yedeği için açık bir cümle bulunamadı. DK Lite'ın reklamsız
  taslağındaki gibi "toplama" sayılmadı.
- Seçeneklerin Türkçe adları ve 7–10. beyanların tam sorusu; Play Console'a girilmedi.
