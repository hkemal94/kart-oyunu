# Yaş derecelendirmesi · anket cevap taslağı

> **TASLAK · Kemal gönderir.** Mağazaya girilmedi. Cevaplar oyunun **bugünkü** sürümüne göre (8 Aralık 2026,
> sürüm 1.0). Sonuç derecesini mağaza verir; aşağıdaki "beklenen" yalnız tahmindir, kesin değildir.
> Hazırlayan: Kems Ajans, Oyun Geliştiricisi.

## Oyunun içeriği (doğrulandı)

- Tek kişilik kart dizme oyunu: Spider (1, 2, 4 renk) ve klasik solitaire (1 ya da 3 kart çekme). Kurallar
  standart; fal, şans oyunu, bahis yok.
- **Kumar ve bahis yok:** oyunda para, jeton, çip, bahis, ödül çarkı, kasa / sandık açma yok. Puan yalnız
  kazandıkça birikir ve aşama artırır (`src/kart/puan.ts`); hiçbir şeyle takas edilmez, satın alınmaz.
- **Gerçek para yok:** bugünkü sürümde satın alma yok; ödüller (kulüp etkinliği kart arkası, pul, masa dokusu)
  yalnız oynayarak açılır (`src/oyun/kozmetikler.json`).
- Şiddet, korku, kan, cinsellik, çıplaklık, küfür, uyuşturucu, alkol, tütün yok. Görseller: kodla çizilen kartlar
  ve masalar; pul koleksiyonunda manzara görselleri (zeytin ağacı, deniz, tekne, deniz feneri, taş ev).
- Oyuncular arası iletişim yok: sohbet, çok oyunculu, paylaşım, kullanıcı içeriği yok.
- Konum paylaşımı yok, hesap yok, internet tarayıcısı ya da dış bağlantı yok (Hakkında'daki "Web'de aç" hukuki
  sayfaları açar; bkz. aşağıdaki not).
- Reklam: bugünkü sürümde yok. Mağaza sürümünde planlı (tasarım belgesi 5. bölüm).

## IARC (Google Play ve öbür mağazalar) · taslak cevaplar

Play Console → Uygulama içeriği → İçerik derecelendirmesi. Kategori: **Oyun**.

| Soru başlığı | Taslak cevap |
|---|---|
| Şiddet (gerçekçi / fantastik / çizgi film) | Hayır |
| Korku, korkutucu öğeler | Hayır |
| Cinsellik, çıplaklık | Hayır |
| Küfür, kaba dil | Hayır |
| Uyuşturucu, alkol, tütün (gösterme ya da anma) | Hayır |
| Kumar: gerçek parayla kumar | Hayır |
| Kumar: simüle kumar (gerçek para olmadan bahis, casino oyunları) | **Hayır** · solitaire tek kişilik dizme oyunudur, bahis ya da kazanma şansına para / puan yatırma yok |
| Ayrımcılık, nefret | Hayır |
| Kullanıcılar birbirleriyle iletişim kurabiliyor mu / içerik paylaşabiliyor mu | Hayır |
| Kullanıcının konumunu başkalarıyla paylaşıyor mu | Hayır |
| Dijital mal satın alma | Bugün **Hayır**; mağaza sürümünde satın alma gelirse **Evet** |
| Rastgele ödül (loot box) satın alma | Hayır |
| Reklam | Bugün Hayır; mağaza sürümünde reklam gelirse "Reklam içerir" ayrıca işaretlenir |

Beklenen sonuç (tahmin): en düşük basamak (ör. PEGI 3, ESRB Everyone, USK 0). Satın alma eklenirse etiketin yanına
"Uygulama içi satın alma" notu gelir; derece değişmez.

## App Store · Age Rating · taslak cevaplar

App Store Connect → Uygulama Bilgileri → Yaş Derecelendirmesi. Apple 2025'te anketi yeniledi (yeni basamaklar ve
yeni sorular); Kemal doldururken ekrandaki güncel sorulara bakılır. Bugünkü sürüm için:

| Soru başlığı | Taslak cevap |
|---|---|
| Çizgi film / fantastik şiddet, gerçekçi şiddet, uzun süreli şiddet | Yok |
| Cinsel içerik, çıplaklık | Yok |
| Küfür, kaba mizah | Yok |
| Alkol, tütün, uyuşturucu kullanımı ya da anılması | Yok |
| Korku / dehşet temaları | Yok |
| Tıbbi / tedavi bilgisi | Yok |
| Simüle kumar | **Yok** |
| Gerçek parayla kumar / yarışma | Hayır |
| Kullanıcı içeriği, sohbet, mesajlaşma | Hayır |
| Sınırsız web erişimi | Hayır |
| Reklam | Bugün Hayır; mağaza sürümünde Evet olabilir |
| Ebeveyn denetimi, yaş doğrulama (yeni sorular) | Uygulamada yok |

Beklenen sonuç (tahmin): **4+**.

## Notlar

- **"Web'de aç" bağlantısı:** Hakkında sayfası hukuki metinleri GitHub Pages adresinde açabiliyor. Bu sınırsız web
  erişimi sayılmaz (tek adres), ama mağaza sürümünde uygulama içinde göstermek daha güvenli olabilir. Karar Kemal'in.
- **Gizli deneme anahtarı:** Ayarlar → Hakkında'da sürüm satırına 7 dokunuşla açılan kod penceresi var. Apple
  inceleme kuralları (2.3.1) gizli ya da belgelenmemiş özelliğe karşı; mağaza sürümünde kapatılması ya da inceleme
  notunda açıklanması gerekebilir. Karar Kemal'in (soru `docs/tasarim-belgesi.md` 7. bölümde).
- Reklam ve satın alma eklenince bu anket yeniden doldurulur.
