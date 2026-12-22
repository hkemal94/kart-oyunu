# Hukuki kontrol · hukukçuya sorulacaklar

Oyundaki gizlilik, koşullar ve KVKK metinleri **TASLAK**; hukukçu bakmadı. Bu sorular 22 Aralık 2026'ya kadar metnin içinde köşeli
not olarak duruyordu ve oyuncuya görünüyordu; buraya taşındı. Cevap gelince ilgili cümle bütün dillerde birlikte düzeltilir
(kaynak: `src/metinler/tr.json, en.json`), soru buradan silinir. Metnin içine köşeli not yazılmaz; yazılırsa derleme durur.

| Nerede | Hangi cümle | Ne sorulacak |
|---|---|---|
| Gizlilik → Web sürümünde gönderilen veri yok | "Mağaza sürümünde de analitik ve hesap yoktur" | Mağaza sürümünde deste ve masa paketleri uygulama içi satın almayla satılabilir (karar Kemal'in); satın alma bölümü ödeme kodu oyuna girince yazılır, sonra hukukçuya gösterilir. |
| Gizlilik → AdMob'un aldığı bilgiler | "AdMob cihazından şunları alabilir: …" | Liste, kullanılacak AdMob kütüphanesinin sürümüne göre Google'ın mağaza veri beyanıyla karşılaştırılacak (ajans yapar, hukukçu görür). |
| Gizlilik → Kişiselleştirilmiş reklam ve seçimin | "Avrupa … oyun ilk açılışta … onayını sorar." | Türkiye'de de onay mı sorulacak, yoksa yalnız kişiselleştirilmemiş reklam mı gösterilecek? (DK Lite'ta Kemal 15 ve 22 Aralık 2026'da seçti: Türkiye'de sorulur, izin sorulmayan ülkede kişiselleştirme yok. Bu oyunda reklam kodu yok; kod girince metin yeniden yazılır.) |
| Gizlilik → Yurt dışına aktarım; KVKK → Aktarım | "Bu aktarımın hukuki dayanağı henüz belirlenmedi" | KVKK m.9 kapsamında yurt dışına aktarımın dayanağı ve paragrafın son hâli. |
| KVKK → Hukuki sebep | "Reklam için işlenen verilerin hukuki sebebi henüz belirlenmedi" | Açık rıza, sözleşmenin ifası, meşru menfaat ya da bunların birlikte kullanımı mı? Kişiselleştirilmiş reklam açık rızaya mı bağlanacak? |
| KVKK → Toplama yöntemi | "Reklam verileri, reklam yüklenirken ve … toplanır." | Reklam hazırlanırken, düğmeye dokunmadan önce de bağlantı kurulabilir; reklam kodu oyuna girince nasıl çalıştığı yazılır, cümle ona göre düzeltilir. |
