# Yaş derecelendirmesi · ödüllü reklamlı sürüm · anket cevap taslağı

> **TASLAK · Kemal onaylar ve gönderir.** Mağazaya girilmedi. 22 Aralık 2026'da Kemal'in 9 Aralık kararına göre yenilendi (yalnız
> isteğe bağlı ödüllü reklam, AdMob, hedef yaş 13 ve üstü). Dereceyi anket verir; aşağıdaki "beklenen" yalnız tahmindir.
> `[Kol/Kemal]` yazan hücre karar bekliyor. Hazırlayan: Kems Ajans, Oyun Geliştiricisi.

## Şimdi gir: kapalı test (reklamsız, 1.0.0)

Aşağıdaki IARC tablosu aynen girilir, **iki satır farklı**: Dijital satın alma **Hayır** · Reklam (sorulursa) **Hayır**. Reklamlı sürüm yüklenmeden önce anket yeniden doldurulur: Google, cevabı değiştiren her güncellemede yenisini ister
([kaynak](https://support.google.com/googleplay/android-developer/answer/9859655), 24 Aralık 2026).

## Oyunun içeriği (doğrulandı)

- Tek kişilik kart dizme oyunu: Spider (1, 2, 4 renk) ve klasik solitaire (1 ya da 3 kart çekme). Standart kurallar.
- **Kumar ve bahis yok:** oyunda para, jeton, çip, bahis, çark, sandık yok. Puan yalnız kazandıkça birikir, hiçbir şeyle takas
  edilmez (`src/kart/puan.ts`).
- **Rastgele ödül yok:** pul, kart arkası ve masa dokusu belli bir işi bitirince açılır (`src/oyun/kozmetikler.json`). Ödüllü
  reklamın karşılığı da bellidir: ek ipucu, ek geri al hakkı, kilitli desteyi ya da masayı bir el deneme.
- **Puan ya da yorum karşılığı ödül yok:** oyunda mağaza puanı ya da yorum isteyen ekran yok.
- Şiddet, korku, kan, cinsellik, küfür, uyuşturucu, alkol, tütün yok. Pullarda manzara görselleri (zeytin, deniz, tekne, fener).
- Sohbet, çok oyunculu, paylaşım, kullanıcı içeriği, hesap, konum paylaşımı yok.
- **Reklam:** yalnız oyuncunun ödül düğmesine dokunup izlediği ödüllü reklam; zorunlu reklam ve alt şerit yok. Kod henüz yazılmadı; kapalı
  testin paketinde reklam yok.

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
| Dijital satın alma | `[Kol/Kemal]` | İlk mağaza sürümünde kozmetik paket satılırsa Evet, satılmazsa Hayır |
| Rastgele ödüllü satın alma | Hayır | |
| Reklam (sorulursa) | **Evet** | Yalnız isteğe bağlı ödüllü reklam |
| Sınırsız internet erişimi | Hayır | Reklama dokununca reklam verenin sayfası açılabilir; oyun tarayıcı sunmaz |

Beklenen sonuç (tahmin): en düşük basamak (ör. PEGI 3, ESRB Everyone, USK 0). Oyun sayfasında ayrıca "Reklam içerir" yazar;
paket satılırsa "Uygulama içi satın alma" da.

**Derece ile hedef yaş ayrı şeylerdir:** anket sonucu düşük çıksa da hedef kitle beyanı **13 ve üstü** kalır
(`play-console-beyanlari.md`). Reklamların yaşa uygunluğu ankette değil AdMob panelinde ayarlanır:
en yüksek içerik sınıfı bu oyun için `[Kol/Kemal]` (DK Lite'ta PG, Kemal 14 Aralık).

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

Denenmeyen: Play Console ve App Store Connect'e girilmedi.
