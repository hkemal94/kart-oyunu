# Hukuki kontrol · hukukçuya sorulacaklar

Oyundaki gizlilik, koşullar ve KVKK metinleri **TASLAK**; hukukçu bakmadı. Bu sorular 22 Aralık 2026'ya kadar metnin içinde köşeli
not olarak duruyordu ve oyuncuya görünüyordu; buraya taşındı. Cevap gelince ilgili cümle bütün dillerde birlikte düzeltilir
(kaynak: `src/metinler/tr.json, en.json, pt.json`), soru buradan silinir. Metnin içine köşeli not yazılmaz; yazılırsa derleme durur.

| Nerede | Hangi cümle | Ne sorulacak |
|---|---|---|
| Gizlilik → Web sürümünde gönderilen veri yok | "Mağaza sürümünde de analitik ve hesap yoktur" | Mağaza sürümünde deste ve masa paketleri uygulama içi satın almayla satılabilir (karar Kemal'in); satın alma bölümü ödeme kodu oyuna girince yazılır, sonra hukukçuya gösterilir. |
| Gizlilik → AdMob'un aldığı bilgiler | "AdMob cihazından şunları alabilir: …" | Liste, kullanılacak AdMob kütüphanesinin sürümüne göre Google'ın mağaza veri beyanıyla karşılaştırılacak (ajans yapar, hukukçu görür). |
| Gizlilik → Kişiselleştirilmiş reklam ve seçimin | "Avrupa … oyun ilk açılışta … onayını sorar." | Türkiye'de de onay mı sorulacak, yoksa yalnız kişiselleştirilmemiş reklam mı gösterilecek? (DK Lite'ta Kemal 15 ve 22 Aralık 2026'da seçti: Türkiye'de sorulur, izin sorulmayan ülkede kişiselleştirme yok. Bu oyunda reklam kodu yok; kod girince metin yeniden yazılır.) |
| Gizlilik → Yurt dışına aktarım; KVKK → Aktarım | "… KVKK'nın 9. maddesi kapsamında yurt dışına aktarımdır." | Boşluk 24 Aralık 2026'da DK Lite'taki yaygın cümleyle dolduruldu (Kemal'in 15 Aralık kararı). Hukukçu bakacak: m.9'daki dayanak hangisi (standart sözleşme, açık rıza, başka) ve ayrıca bildirim gerekir mi? |
| KVKK → Hukuki sebep | "… meşru menfaatimize dayanılarak işlenir (KVKK m.5/2-f). Kişiselleştirilmiş reklam yalnız onay verirsen, açık rızana dayanılarak gösterilir (KVKK m.5/1)." | Aynı gün yaygın cümleyle dolduruldu. Kişiselleştirilmemiş reklam ve ölçüm için meşru menfaat yeterli mi, yoksa bunlar için de açık rıza mı istenmeli? DK Lite hiçbir ülkede kişiselleştirilmiş reklam istemiyor; bu oyunda reklam kodu girince aynısı seçilirse ikinci cümle çıkar. |
| KVKK → Toplama yöntemi | "Reklam verileri, reklam yüklenirken ve … toplanır." | Reklam hazırlanırken, düğmeye dokunmadan önce de bağlantı kurulabilir; reklam kodu oyuna girince nasıl çalıştığı yazılır, cümle ona göre düzeltilir. |

Portekizce metinler (25 Aralık 2026) DK Lite'ın Portekizcesinden uyarlandı ve çevrildi; ana dili Portekizce olan biri ve hukukçu bakmadı.
DK Lite'ta olan "Brezilya'daki oyuncular" (LGPD) bölümü bu oyunun hiçbir dilinde yok: hukukçuya sorulacak, gerekli mi.

Kapalı test sürümünde reklam yoktur; metinler "bu sürümde reklam için veri işlenmez, aktarılmaz" der. Reklam kodu oyuna girince iki
bölüm yeniden okunur. "Henüz belirlenmedi", "sonra yazılacak" gibi cümleler oyuncuya görünen metne girmez (`testler/hukuk.test.ts`).
