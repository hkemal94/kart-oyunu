# Hukuki kontrol · hukukçuya sorulacaklar

Oyundaki gizlilik, koşullar ve KVKK metinleri **TASLAK**; hukukçu bakmadı. Bu sorular 22 Aralık 2026'ya kadar metnin içinde köşeli
not olarak duruyordu ve oyuncuya görünüyordu; buraya taşındı. Cevap gelince ilgili cümle bütün dillerde birlikte düzeltilir
(kaynak: `src/metinler/tr.json, en.json, pt.json`), soru buradan silinir. Metnin içine köşeli not yazılmaz; yazılırsa derleme durur.

| Nerede | Hangi cümle | Ne sorulacak |
|---|---|---|
| Gizlilik → Web sürümünde gönderilen veri yok | "Mağaza sürümünde de analitik ve hesap yoktur" | Mağaza sürümünde deste ve masa paketleri uygulama içi satın almayla satılabilir (karar Kemal'in); satın alma bölümü ödeme kodu oyuna girince yazılır, sonra hukukçuya gösterilir. |
| Gizlilik → AdMob'un aldığı bilgiler | "AdMob cihazından şunları alabilir: …" | Liste, kullanılacak AdMob kütüphanesinin sürümüne göre Google'ın mağaza veri beyanıyla karşılaştırılacak (ajans yapar, hukukçu görür). |
| Gizlilik → Kişiselleştirilmemiş reklam ve seçimin | "Oyun hiçbir ülkede kişiselleştirilmiş reklam istemez … ilk açılışta Google'ın onay formu çıkar." (DK Lite'ın cümlesi; Kemal, 24 Aralık 2026) | Kişiselleştirme hiç istenmediğine göre form hangi ülkelerde gerekli? Cümle 28 Aralık 2026'da kodla karşılaştırıldı, tutuyor. |
| Gizlilik → Yurt dışına aktarım; KVKK → Aktarım | "… KVKK'nın 9. maddesi kapsamında yurt dışına aktarımdır." | Boşluk 24 Aralık 2026'da DK Lite'taki yaygın cümleyle dolduruldu (Kemal'in 15 Aralık kararı). Hukukçu bakacak: m.9'daki dayanak hangisi (standart sözleşme, açık rıza, başka) ve ayrıca bildirim gerekir mi? |
| KVKK → Hukuki sebep | "… meşru menfaatimize dayanılarak işlenir (KVKK m.5/2-f). Oyun kişiselleştirilmiş reklam istemez." | Kişiselleştirilmemiş reklam ve ölçüm için meşru menfaat yeterli mi, yoksa bunlar için de açık rıza mı istenmeli? |
| Gizlilik → Yurt dışına aktarım; KVKK → Toplama yöntemi | "… reklamı açılışta önceden yükler; bu yüzden reklam izlemesen de … bilgi gidebilir." (DK Lite'ın cümlesi, 28 Aralık 2026) | Oyuncu reklam istemeden önce yükleme için bu bilgilendirme yeterli mi? |
| Kullanım koşulları | Yalnız web sürümünü anlatır | Mağaza sürümünün ödüllü reklam koşulu (ödül reklam sonuna kadar izlenince verilir; DK Lite'ta var) eklenmeli mi? |

Portekizce metinler (25 Aralık 2026) DK Lite'ın Portekizcesinden uyarlandı ve çevrildi; ana dili Portekizce olan biri ve hukukçu bakmadı.
DK Lite'ta olan "Brezilya'daki oyuncular" (LGPD) bölümü bu oyunun hiçbir dilinde yok: hukukçuya sorulacak, gerekli mi.

"Henüz belirlenmedi", "sonra yazılacak" gibi cümleler oyuncuya görünen metne girmez (`testler/hukuk.test.ts`).
