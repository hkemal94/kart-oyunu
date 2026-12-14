# Veri güvenliği formu ve gizlilik etiketi · cevap taslağı

> **TASLAK · Kemal gönderir.** Mağazaya girilmedi. Cevaplar oyunun **bugünkü** sürümüne göre (8 Aralık 2026,
> sürüm 1.0, web). Kaynak: `docs/cikis-hazirlik.json` → `veriler` ve kodun kendisi. Hukuki kontrol yapılmadı.
> Hazırlayan: Kems Ajans, Oyun Geliştiricisi.

## Önce bilinmesi gereken

- Bugünkü oyun **hiç veri toplamaz ve göndermez**: hesap yok, analitik yok, reklam hizmeti yok, satın alma yok,
  sunucu yok. Kayıtlar yalnız telefonun içinde, tarayıcının yerel kaydında (localStorage) durur.
- **Mağaza sürümü bugünkü hâliyle gitmeyecek.** Tasarım belgesine göre (5. bölüm) telefon uygulamasında **reklam**
  (el sonu ve ödüllü) ve **uygulama içi satın alma** (reklamsız paket, deste ve masa paketleri) gelecek. Reklam
  hizmeti ve satın alma eklenince bu cevapların çoğu **değişir** (reklam hizmetleri genelde cihaz kimliği, yaklaşık
  konum, uygulama etkileşimi gibi veriler toplar; hangisi olduğu seçilen hizmete bağlıdır). Hizmet seçilmediği için
  o cevaplar burada yazılmadı: **veri yok**. Hizmet seçilince bu belge yeniden doldurulur.
- Uygulamanın hangi teknikle paketleneceği (web sarmalayıcı vb.) henüz seçilmedi; paketleyicinin kendisi veri
  topluyorsa o da buraya girer.
- Gizlilik politikası adresi (iki mağaza da ister):
  `https://hkemal94.github.io/kart-oyunu/gizlilik.html` (ana dalda yayında; içeriği **TASLAK · hukuki kontrol
  bekliyor**, veri sorumlusu H. Kemal Gündoğdu (Kems Company) · contact@kems.company, Kemal 14 Aralık 2026).

## Oyunun gerçekten dokunduğu veriler (kanıtlı)

| Ne | Nerede durur | Dışarı gider mi | Kanıt |
|---|---|---|---|
| Ayarlar (dil, tema, ses, ses seviyesi, titreşim, yazı boyu, animasyon, seçili deste ve masa) | telefonda, `kartOyunu.ayarlar` | hayır | `src/oyun/oyuncuAyarlari.ts` |
| Yarım kalan el, puan ve seri, istatistik | telefonda, `kartOyunu.yarimEl`, `kartOyunu.puan.a`, `kartOyunu.istatistik` | hayır | `src/oyun/*.ts`, `src/kart/puan.ts` |
| Günlük mücadele, kulüp etkinliği, pul ilerlemesi, son oyun seçimi | telefonda, `kartOyunu.gunluk*`, `kartOyunu.etkinlik*`, `kartOyunu.pulAcilislari`, `kartOyunu.secim` | hayır | `src/oyun/*.ts` |
| Deneme modu işareti (gizli deneme anahtarı) | telefonda, `kartOyunu.denemeModu` | hayır | `src/oyun/deneme.ts` |
| Telefonun dili, koyu tema ve "hareketi azalt" ayarı | okunur, saklanmaz | hayır | `src/Uygulama.tsx`, `src/stil.css` |
| Titreşim | yalnız çağrılır (veri değil) | hayır | `src/ses/ses.ts` |

Kodda ağ isteği yok (`fetch`, `XMLHttpRequest`, dış adres yok); yazı tipi oyunun paketinden gelir. Ad, e-posta,
telefon, konum, kamera, mikrofon, kişiler, fotoğraf, dosya istenmez.

Web sürümüne özel not: GitHub Pages (barındırma) sayfa açılırken IP adresini ve tarayıcı bilgisini kendi sunucu
kaydına yazabilir. Bu oyunun değil barındırmanın kaydıdır; mağaza sürümünde barındırma değişeceği için mağaza
formuna girmez (paketleyici uzaktan sayfa açıyorsa yeniden bakılır).

## Google Play · Data safety (Veri güvenliği) taslağı

Play Console → Uygulama içeriği → Veri güvenliği. Bugünkü sürüm için:

| Soru | Taslak cevap | Not |
|---|---|---|
| Uygulamanız gerekli kullanıcı verisi türlerinden herhangi birini topluyor ya da paylaşıyor mu? | **Hayır** | Telefonda kalan ve dışarı gitmeyen veri Google'ın tanımında "toplama" sayılmaz. Reklam ve satın alma eklenince **Evet** olur. |
| Toplanan tüm kullanıcı verileri aktarım sırasında şifreleniyor mu? | Soru açılmaz (toplama yok) | Reklam eklenince: hizmetin belgesine göre. |
| Kullanıcılar verilerinin silinmesini isteyebilir mi? | Soru açılmaz (toplama yok) | Oyuncu, uygulamanın verisini silince her şey silinir. |
| Hesap oluşturma | Uygulamada hesap yok | |
| Veri türleri (konum, kişisel bilgi, finans, sağlık, mesaj, fotoğraf, ses, dosya, takvim, kişiler, uygulama etkinliği, web geçmişi, uygulama bilgisi ve performans, cihaz kimliği) | **Hiçbiri** | Reklam hizmeti eklenince en az "cihaz ya da diğer kimlikler" ve "uygulama etkileşimleri" yeniden değerlendirilir. |
| Bağımsız güvenlik incelemesi | Hayır | |
| Aile politikası / hedef kitle | Ayrı form (Hedef kitle ve içerik) | Hedef yaş grubu Kemal'in kararı; 13 yaş altı seçilirse reklam hizmeti "aile için onaylı" olmak zorunda. |

Uygulama içeriği bölümündeki öbür formlar için: **Reklam içerir mi?** bugün Hayır (web'de yalnız "burada reklam
olacak" yer tutucu kutusu var, gerçek reklam yok); mağaza sürümünde reklam gelince **Evet**.

## App Store · App Privacy (Gizlilik etiketi) taslağı

App Store Connect → Uygulama Gizliliği. Bugünkü sürüm için:

| Soru | Taslak cevap | Not |
|---|---|---|
| Siz ya da üçüncü taraf ortaklarınız bu uygulamadan veri topluyor musunuz? | **Hayır, bu uygulamadan veri toplamıyoruz** | Etiket "Data Not Collected" (Veri Toplanmaz) çıkar. Apple'ın tanımında da yalnız cihazda işlenen, dışarı gönderilmeyen veri "toplama" sayılmaz. |
| İzleme (App Tracking Transparency) | Yok | Reklam hizmeti cihaz kimliği kullanırsa ATT izin penceresi ve "Tracking" bölümü gerekir. |
| Gizlilik politikası adresi | `https://hkemal94.github.io/kart-oyunu/gizlilik.html` | Hukuki kontrol bekliyor. |
| Privacy manifest (`PrivacyInfo.xcprivacy`) | Paketleme adımında | Yerel kayıt için kullanılan sistem arayüzleri (ör. UserDefaults) "gerekçeli arayüz" listesine girer; paketleyici seçilince yazılır. |

Reklam ve satın alma eklenince beklenen değişiklik (hizmet seçilmeden kesinleşmez): "Data Used to Track You" ve
"Data Linked to You" bölümleri reklam hizmetinin topladıklarıyla, satın alma için "Purchases" (Apple'ın kendi ödeme
sistemi kullanılırsa çoğu durumda geliştirici toplamaz). Bunlar **veri yok**; hizmet seçilince doldurulur.

## Kemal'den beklenen

1. Veri sorumlusu (gizlilik politikasındaki `[Kemal: …]` yeri). Destek e-postası verildi: contact@kems.company, Kems Company'nin kurumsal adresi (10 Aralık 2026, Kemal; iki mağaza da iletişim ister).
2. Reklam hizmeti ve satın alma yolu seçilince bu formun yeniden doldurulması (ajans hazırlar).
3. Hedef yaş grubu (Play "Hedef kitle"; 13 yaş altı seçimi reklam hizmetini sınırlar).
4. Gizli deneme anahtarı mağaza sürümünde kalacak mı (Apple inceleme kuralları gizli özelliğe karşı; bkz.
   `yas-derecelendirmesi.md` sonundaki not).
5. Formları mağazaya girmek: geliştirici hesapları Kemal'in; ajans girmez.
