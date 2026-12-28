# Yaş derecelendirmesi · ödüllü reklamlı sürüm · anket cevap taslağı

> **Google Play anketi gönderildi (28 Aralık 2026).** App Store bölümü taslak. 22 Aralık 2026'da Kemal'in 9 Aralık kararına göre yenilendi (yalnız
> isteğe bağlı ödüllü reklam, AdMob, hedef yaş 13 ve üstü). Dereceyi anket verir; aşağıdaki "beklenen" yalnız tahmindir.
> `[Kol/Kemal]` yazan hücre karar bekliyor. Hazırlayan: Kems Ajans, Oyun Geliştiricisi.

## Sonuç

**Anket gönderildi, en düşük sınıf çıktı (Kol, 28 Aralık 2026).** Ankette reklam sorusu çıkmadı; reklamlı 1.0.1 için yeniden doldurmak gerekmez.
Cevabı değiştiren bir güncelleme (ör. satın alma, yeni içerik) gelirse Google yenisini ister
([kaynak](https://support.google.com/googleplay/android-developer/answer/9859655)).

## Oyunun içeriği (doğrulandı)

- Tek kişilik kart dizme oyunu: Spider (1, 2, 4 renk) ve klasik solitaire (1 ya da 3 kart çekme). Standart kurallar.
- **Kumar ve bahis yok:** oyunda para, jeton, çip, bahis, çark, sandık yok. Puan yalnız kazandıkça birikir, hiçbir şeyle takas
  edilmez (`src/kart/puan.ts`).
- **Rastgele ödül yok:** pul, kart arkası ve masa dokusu belli bir işi bitirince açılır (`src/oyun/kozmetikler.json`). Ödüllü
  reklamın karşılığı da bellidir: ek ipucu ya da ek geri al hakkı.
- **Puan ya da yorum karşılığı ödül yok:** oyunda mağaza puanı ya da yorum isteyen ekran yok.
- Şiddet, korku, kan, cinsellik, küfür, uyuşturucu, alkol, tütün yok. Pullarda manzara görselleri (zeytin, deniz, tekne, fener).
- Sohbet, çok oyunculu, paylaşım, kullanıcı içeriği, hesap, konum paylaşımı yok.
- **Reklam:** yalnız oyuncunun ödül düğmesine dokunup izlediği ödüllü reklam; zorunlu reklam ve alt şerit yok. 1.0.1'den
  itibaren pakette.

## IARC (Google Play) · taslak cevaplar

Play Console → Uygulama içeriği → İçerik derecelendirmesi. Kategori: **Oyun**. Anket e-postası: contact@kems.company.

| Soru başlığı | Taslak cevap | Not |
|---|---|---|
| Şiddet, kan | Hayır | |
| Korku | Hayır | |
| Cinsellik, çıplaklık | Hayır | |
| Küfür, kaba dil, kaba mizah | Hayır | |
| Uyuşturucu, alkol, tütün | Hayır | Sade Meyhane masası oyunda yok; gelirse bu satıra yeniden bakılır |
| Gerçek parayla kumar | Hayır | |
| Kumar benzetimi (casino oyunları) | **Hayır** | Solitaire tek kişilik dizme oyunudur, bahis yok. İskambil kartı görünür; soru "kart oyunu" diye sorarsa yine bahissiz olduğu yazılır |
| Ayrımcılık, nefret | Hayır | |
| Kullanıcılar arası iletişim ya da içerik paylaşımı | Hayır | |
| Konumu başka kullanıcılarla paylaşma | Hayır | AdMob'un aldığı yaklaşık konum veri güvenliği formunda beyan edilir |
| Kişisel bilgiyi başka kullanıcılarla paylaşma | Hayır | |
| Dijital satın alma | **Hayır** | 1.0.1'de satış yok |
| Rastgele ödüllü satın alma | Hayır | |
| Reklam | Sorulmadı (Kol, 28 Aralık) | Sorulsaydı Evet: yalnız isteğe bağlı ödüllü reklam |
| Sınırsız internet erişimi | Hayır | Reklama dokununca reklam verenin sayfası açılabilir; oyun tarayıcı sunmaz |

Çıkan sonuç en düşük sınıf; beklenen de buydu (ör. PEGI 3, ESRB Everyone, USK 0). Oyun sayfasında ayrıca "Reklam içerir" yazar;
paket satılırsa "Uygulama içi satın alma" da.

**Derece ile hedef yaş ayrı şeylerdir:** anket sonucu düşük çıksa da hedef kitle beyanı **13 ve üstü** kalır
(`play-console-beyanlari.md`). Reklamların içerik sınıfı bu oyun için **PG**: hem AdMob'da bu
oyuna özel (Kol, 28 Aralık; hesap geneli MA) hem oyunun kodunda verilir (`src/reklam/reklam.ts`), derlemede denetlenir.

## App Store · Age Rating · taslak cevaplar

App Store'a çıkış `[Kol/Kemal]`. Apple anketi 2025'te yenilendi; doldururken ekrandaki güncel sorulara bakılır.

| Soru başlığı | Taslak cevap |
|---|---|
| Şiddet (çizgi film, gerçekçi, uzun süreli) | Yok |
| Cinsel içerik, çıplaklık | Yok |
| Küfür, kaba mizah | Yok |
| Alkol, tütün, uyuşturucu | Yok |
| Korku temaları | Yok |
| Tıbbi bilgi | Yok |
| Simüle kumar | **Yok** |
| Gerçek parayla kumar, yarışma | Hayır |
| Rastgele ödüllü satın alma | Hayır |
| Kullanıcı içeriği, sohbet, mesajlaşma | Hayır |
| Sınırsız web erişimi | Hayır |
| Reklam | **Evet** (isteğe bağlı ödüllü) |
| Ebeveyn denetimi, yaş doğrulama | Uygulamada yok |

Beklenen sonuç (tahmin): **4+**.

## Notlar

- **"Web'de aç" bağlantısı:** Hakkında sayfası hukuki metinleri web adresinde açabiliyor. Sınırsız web erişimi sayılmaz (tek adres).
- **Gizli deneme girişi** mağaza paketinde yok (14 Aralık; `docs/deneme-girisi.md`), inceleme notu gerekmez.
- Reklam kodu, satın alma ya da yeni içerik (ör. Sade Meyhane masası) gelince anket yeniden doldurulur.

App Store Connect'e girilmedi.
