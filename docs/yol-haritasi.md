# Kart oyunu · Yol haritası

**Kısaca:** Spider ve klasik solitaire web'de oynanıyor; Kemal'in onayladığı 12 yeni ekranın hepsi öneride; gerçek telefonda henüz açılmadı.  
**Sırada:** Kemal 12 yeni ekranı deneyip onaylar (ilk sürüme girer); kapalı test ondan sonra.

> **TASLAK · Kemal onaylamadı.** Paketler Kems Ajans'taki yapım planı taslağından
> (`oneriler/kart-oyunu-yapim-plani-16-11-2026.md`); sıra Kemal'in 15 Kasım kararıyla değişti:
> Spider 2. pakette, klasik solitaire ondan sonra. 15 Kasım (örnek oyun): Kemal'in gösterdiği
> örnek Spider oyunundan dört paket ve bir görsel paketi eklendi (6–10).

Yazan: Oyun Geliştiricisi (Kems Ajans), 15 Kasım 2026. Onay Kemal'in. Kararların ayrıntısı:
`docs/tasarim-belgesi.md`. Tarih ve süre yazılmadı (veri yok). Her paket küçük, tek PR'la gelir;
her paketin sonunda Kemal'in telefonda açıp deneyebileceği bir şey olur. Önce "oynanış oturdu mu",
sonra "güzel mi". Kemal "şimdi" derse bir paket öne geçer.

**Kural (Kemal, 24 Aralık 2026):** hiçbir paket Android simülatöründe (13–16) açılış denemesinden geçmeden imzalanmaz ve testçilere gitmez: iki açılış, internetsiz açılış, varsa reklam/ödül akışı, ekran görüntüsü. Her Play yüklemesinden sonra lansman öncesi rapora bakılır. "Android paketi" iş akışı bunu kendisi yapar; deneme yeşil değilse paket imzalanmaz.

## Neredeyiz

- 1 Ocak 2027 (`ajans/1-0-5-duzeltmeler`; Kemal'in seçtiği üç düzeltme): **sürüm 1.0.5 (6).** (1) Deste'de seçili kutunun kiremit çerçevesi dört sekmede de tam
  görünür; klavye odağı da kesilmez. (2) Kulüp etkinliği ekranı öbür sayfalarla aynı dilde: krem geri düğmesi, solda iri başlık, sağda bilgi, altta hep
  görünen büyük düğme; "Nasıl çalışır" krem kâğıtta. Kurallar, kareler, süre aynı. (3) Hazır olmayan görünmez: kart arkası çizilmemiş dokuz etkinlik
  oyuncunun sırasından, Deste'den ve Albüm'den çıktı (Albüm'de toplam 10), ekrandaki numaralar 1'den 10'a atlamadan gider; Müzik satırı ve "Düzada özel"
  kutusu da gizli. Taş dokusu yine 3. etkinlikle açılır. Eski kayıtta çizilmemiş etkinlikte açılmış kareler ve arkalar yerine gelen etkinliğe taşınır.
  Bilgisayarda üç telefon boyunda denendi; **Android simülatöründe ve gerçek telefonda denenmedi**, paket imzalanmadı, Play'e yüklenmedi.
- 1 Ocak 2027 (`ajans/hak-bitti-penceresi`; Kemal'in telefon yorumları): **sürüm 1.0.4 (5): beyaz kart, yeni "Tıknaz" kart önü, yumuşak açılış.** Uygulama simgesindeki ve
  telefonun açılışındaki kartın zemini krem yerine beyaz; kart arkalarının kenarı da beyaz. Deste → Ön'e dördüncü seçenek geldi: Tıknaz
  (İri ve sade gibi, sayı ve işaretler aynı boyda daha geniş); eski üç kart önü aynı, başlangıçta yine İri ve sade seçili. Kart açılışı: dağıtımda bütün kartlar kapalı gelir, dağıtım bitince öndekiler soldan sağa birer birer döner; oyunda alttaki
  kart, üstündeki uzaklaşınca kısa bir an sonra hafifçe kalkarak açılır (0,42 saniye, önce 0,3). Açılış ekranında kartlar ortadan yelpazeye açılır,
  logo ve düğme yumuşakça belirir. "Animasyonları azalt" açıkken hareket yok. Bilgisayarda ve Android 13–16 simülatöründe denendi (dördü de yeşil, paket imzalandı); gerçek telefonda denenmedi, Play'e yüklenmedi.
- 31 Aralık 2026 (`ajans/hak-bitti-penceresi`; Kemal): **hak bitti penceresi.** İpucu ya da Geri al hakkı bitince çıkan pencere açıkken süre durur, kapanınca
  kaldığı yerden sürer (reklam izlenirken zaten duruyordu). Bekleme sürerken, günün hakkı dolunca ya da reklam yokken ne kazanılacağı yazmaz; yalnız durum
  cümlesi kalır (web ve telefon). Bilgisayarda web ve taklit telefonla denendi; Android simülatöründe ve gerçek telefonda denenmedi. Kemal'in öbür
  yorumlarıyla tek pakette toplanacak; sürüm numarası değişmedi. **Simgenin altındaki ad:** "Düzada Cards Club" (Kemal, 31 Aralık; sonu
  kesilebilir, Play'deki ad aynı); web'de ana ekrana eklenince de.
- 30 Aralık 2026 (öneri, `ajans/1-0-2-paket`): **sürüm 1.0.3 (4): reklamlar teker teker yüklenir.** Önlem: DK Lite'ın denemesinde hazır görünen reklam bir kez açılmadı; nedeni kanıtlanmadı, en güçlü aday iki reklam aynı anda yüklenirken reklam eklentisinin birini kaybetmesi. Bu oyunda da iki reklam aynı anda yükleniyordu; artık sırayla yüklenir. Kutunun davranışı aynı: reklam açılamazsa "Şu an reklam yok" yazar, düğme yeni reklam gelince döner. Deneme araçları iki reklam yerinin ikisinde de ödülün bir kez geldiğini, yarıda kapanınca ve reddedilince gelmediğini sınar. 1.0.2 (3) imzalanmıştı; yerine bu sürüm geçer. Gerçek telefonda denenmedi.
- 30 Aralık 2026 (öneri, `ajans/yeni-ekranlar-1`; Kemal): **yeni ekran düzeni, 2. bölüm: beş ekran; on iki ekran tamam.** Günlük (koyu sayfa: takvim,
  seçili günün oyunu, kulüp etkinliği kutusu, altta hep görünen büyük düğme; 1 Ocak 2027'den önce soluk "Yakında"), Deste (eski Özelleştirme; sekmeler
  Arka, Ön, Masa, Kutlama; geri, gelinen yere döner), Albüm (eski Ben; sekmeler Pullar, Kart arkaları, İstatistik; sağ üstte sayı), Kazandın (sahne:
  oyunun kendi kartlarıyla diziliş, büyük süre, altında yalnız doğruysa "En iyi süren"; puan, aşama, yıldız, pul, etkinlik ve ödül satırları yerinde;
  Yeni el, Yeni oyun, Ana sayfa, Günlük), Açılış (sahne: kart dizilişi, logo, Başla; yükleme çubuğu yok çünkü bekleme yok) ve krem kâğıtta "Çıkmak
  istiyor musun?". Tanıtım yerlerindeki kartlar masadaki kartın aynısı, hep kırmızı ve siyah. Eski Ben'deki Yardım yazısı Ayarlar → Nasıl oynanır'ın
  altında. Satılan, ödül, kayıt ve kurallar değişmedi. Bilgisayarda üç telefon boyunda ve üç dilde denendi (`docs/ekran-goruntuleri/yeni-ekranlar-2.jpg`);
  Android simülatöründe ve gerçek telefonda denenmedi. **Kenar payı (Kemal, aynı gün):** içerik kenara yapışmaz; yanlarda en az 16 (masada 12),
  üstte ve altta çubuk payına ek 12 piksel; dar telefonda içerik küçülür, pay daralmaz. Tarayıcı denetimi dört boyda ve üç dilde ölçer.
  Emülatör denemesi Google'ın Avrupa izni penceresini tanır (deneme makinesi Avrupa'dan bağlanınca girişi örtüyordu): yalnız ilk açılışta
  "Consent"e basar ve özete yazar; pencere sonraki açılışta yeniden çıkarsa hata sayılır.
- 30 Aralık 2026 (öneri, `ajans/yeni-ekranlar-1`; Kemal): **yeni ekran düzeni, 1. bölüm: yedi ekran.** Ana ekran (kart dizilişi, logo, "Devam et"
  büyük düğmesi, altında Yeni oyun, Günlük, Deste; sağ üstte Albüm ve Ayarlar; alt sekme çubuğu yok), Yeni oyun sayfası, Oyun (üstte yalnız Süre ve
  Hamle, sağda Mola; altta Geri al ve İpucu), Mola, Ayarlar, "Yeni el mi?" ve "Hamle kalmadı" kâğıtları. Kâğıtlar krem, sayfalar koyu; kiremit üstünde
  yazı beyaz. Kurallar, puan, haklar, reklam kuralları ve kayıt değişmedi; eski kayıttaki yarım el ve ayarlar aynen açılır. Günlük, Deste, Albüm,
  Kazandın ve Açılış bugünkü hâlleriyle çalışır, 2. bölümde yenilenir. Bilgisayarda dört telefon boyunda ve üç dilde denendi
  (`docs/ekran-goruntuleri/yeni-ekranlar-1.jpg`); Android simülatöründe ve gerçek telefonda denenmedi. Kapalı test bekliyor: önce 12 ekran biter.
- 28 Aralık 2026 (öneri, `ajans/odullu-reklam`; Kemal): **isteğe bağlı ödüllü reklam, toplam haklar ve mücadele ödülleri; sürüm 1.0.1.** Geri al ve ipucu
  başta toplam 3'er; elde yenilenmez, düğmede kalan sayı yazar. Bitince kutu çıkar: "Reklam izle" (bir hak) ya da "Hayır, teşekkürler"; reklam yoksa kutu
  bunu söyler. Günün mücadelesi 1 + 1, ayın pulu 3 + 3, kulüp etkinliği 3 + 3 hak getirir, oyun sonunda tek satırla yazar. Web'de reklam yok, hak reklamsız
  gelir. Reklam açıkken süre ve sesler durur. Gizlilik ve KVKK üç dilde buna göre; mağaza metni ve Play cevapları reklamlı sürüme döndü. Kart sesleri ve
  Portekizce de bu pakette. Bilgisayarda AdMob taklidiyle ve Android simülatöründe Google'ın test reklamıyla denenir (`docs/ekran-goruntuleri/odullu-reklam.jpg`);
  gerçek telefonda ve gerçek reklamla denenmedi. Denetimler: `araclar/reklam-*.mjs`, `araclar/reklam-ekran-denetimi.cjs`.
- 25 Aralık 2026 (öneri, `ajans/portekizce`; **1.0.0 kapalı test paketinden sonra birleşir**): **oyun Brezilya Portekizcesi de konuşuyor.** Ayarlar →
  Dil'de üçüncü seçenek Português; telefonu Portekizce olan ilk açılışta Portekizce görür. Tarih ("10 de março de 2027"), sayı ("1.240") ve tekil / çoğul
  ("1 carta", "3 cartas") Brezilya'daki gibi. Ortak sözcükler DK Lite'takiyle aynı; oyun ve yer adları çevrilmedi. Eksik çeviri derlemeyi durdurur.
  360'tan dar telefonda Mücadeleler'deki etkinlik kartının adı iki satıra iner. Çeviri ekibin taslağı; ana dili Portekizce olan biri ve hukukçu bakmadı. Web'deki hukuk sayfaları
  Türkçe ve İngilizce kaldı. Portekizce gizlilik ve KVKK da aynısını söyler: hiçbir ülkede kişiselleştirilmiş
  reklam istenmez (hukukçu bakmadı). Bilgisayarda 320 × 568 ve 412 × 915'te denendi (`docs/ekran-goruntuleri/portekizce-*.jpg`); gerçek telefonda denenmedi.
- 25 Aralık 2026 (öneri, `ajans/gizlilik-baglantisi`): **Hakkında'daki "Web adresinde aç" gizlilik ve KVKK için kems.company'yi açar** (Kemal: gizlilik adresi
  kems.company). Türkçede Türkçe, öbür dilde İngilizce sayfa; KVKK aynı sayfanın kendi bölümüne iner. Kullanım koşullarının sitede sayfası yok, bağlantısı
  eskisi gibi. Metinler değişmedi. Bilgisayarda telefon boyunda denendi (`docs/ekran-goruntuleri/gizlilik-baglantisi.jpg`); gerçek telefonda denenmedi.
- 25 Aralık 2026 (öneri, `ajans/hukuk-kisisellestirme`): **gizlilik ve KVKK: oyun hiçbir ülkede kişiselleştirilmiş reklam istemez** (oyunda ve web sayfalarında,
  Türkçe ve İngilizce; Kemal'in 24 Aralık DK Lite kararı). Cümleler DK Lite'ın yayındaki metninden; hukukçu bakmadı (`docs/hukuki-kontrol.md`). Test paketinde
  reklam yok. Bilgisayarda telefon boyunda denendi (`docs/ekran-goruntuleri/hukuk-kisisellestirme.jpg`); gerçek telefonda denenmedi.
- 25 Aralık 2026 (öneri, `ajans/test-oncesi-duzeltme`): **kapalı test öncesi küçük düzeltmeler.** Telefonun saati geri alınınca kulüp etkinliği artık
  "113 gün" gibi şişmiş süre yazmaz, en çok 14 gün der. Gizlilik ve KVKK'nın başındaki cümleden sürüm numarası çıktı; "Gizlilik seçenekleri"
  yolunun reklamlı sürümde olduğu yazıyor. İmza kapısı sıkılaştı: kural testleri kırmızıysa paket üretilmez; açılış denemesi sayfadaki betik
  hatalarını da görür. Eski Android (8, 10, 11) simülatörde denendi, eklenemedi: içindeki tarayıcı oyuna göre eski
  (`docs/magaza/android-paketi.md`). Bilgisayarda telefon boyunda ve Android 13–16 simülatöründe denendi
  (`docs/ekran-goruntuleri/test-oncesi-duzeltme.jpg`); gerçek telefonda denenmedi.
- 25 Aralık 2026 (öneri, `ajans/deneme-dokunus`; yalnız deneme aracı): **açılış denemesi boşa giden dokunuşu ayırt eder.** Simülatör takılıp dokunuş "uzun
  basma" sayılırsa yeniden dokunur; oyun kısa dokunuşa cevap vermezse kırmızı kalır. Eski ölçü uzun basmayı hiç tanımıyordu. Oyunda değişen yok.
- 25 Aralık 2026 (öneri, `ajans/kart-sesleri`; **1.0.0 kapalı test paketinden sonra birleşir, ilk test güncellemesi**): **kart sesleri** (Kemal seçti: A yönü,
  gerçek kart kaydı). Sekiz an: kartı kaldırma, bırakma, geçersiz hamle, desteden kart, dağıtma, Spider'da dizi, kazanma, düğme. Ayarlar → Ses → Efektler ve Ses
  seviyesi artık duyulur. Telefon sessizde ya da titreşimdeyse oyun susar; oyuncunun dinlediği müziği kesmez; ses dosyası inmezse oyun sessiz sürer.
  Müzik yok ("Müzik yakında"). Titreşim aynı. Denetim `araclar/ses-denetimi.cjs` ve açılış denemesinin "Sesler" adımı; **kulakla dinlenmedi**, gerçek telefonda denenmedi.
- 24 Aralık 2026 (öneri, `ajans/test-oncesi-dort-hazirlik`; yalnız belge): **teste gitmeden dört hazırlık** (Kemal; her oyunda aynı) yayın
  listesine ve `docs/magaza/kapali-test.md`'nin başına girdi: AdMob kaydı ve test modu, testçi listesi, Testers Community siparişi, paketin
  Kemal'in telefonunda açılması. Bu oyunda dördü de yapılmadı. Oyunda değişen yok.
- 25 Aralık 2026 (öneri, `ajans/gizlilik-adresi`; yalnız belge): **Play'e girilecek gizlilik adresi kems.company** (Kemal). Sayfa Türkçe ve İngilizce yayında. Oyunda değişen yok.
- 24 Aralık 2026 (öneri, `ajans/acilis-denemesi`): **paket ilk kez Android'de denendi; iki oyun hatası bulundu ve düzeldi. İmza artık bu denemeye bağlı.**
  (1) Yavaş telefonda kısa sürükleme boşa gidiyordu: oyun dokunuş sanıyor, kart yalnız seçiliyordu. (2) Android 13'te bazı açılışlarda geri tuşu
  hiç çalışmıyordu. "Android paketi" önce Android 13–16 simülatöründe dener: iki açılış, uçak modu, Spider ve klasikten birer el, kapatıp açınca
  aynı el, geri tuşu, ipucu yanarken hamle. Yeşil değilse imzalamaz. Pakette reklam kodu ve reklam kimliği izni yok. Gerçek telefonda denenmedi
  (`docs/magaza/android-paketi.md`).
- 24 Aralık 2026 (öneri, `ajans/ipucu-cokmesi`; hata avı): **ipucundan sonra gelen boş ekran düzeldi.** Klasik solitaire'de ipucu yanarken masa
  değişince (ipucunun dediği hamle, Geri al, Yeni el, Otomatik çöz, elin son kartı) oyun boş lacivert ekrana düşüyordu. İpucu artık yalnız ait
  olduğu masada yanar. Emniyet: masada beklenmeyen bir hata olursa "Bir sorun oldu" kutusu gelir, "Oyuna devam et" kayıtlı eli açar. Günlük
  mücadelede yarım el varken başka oyun ya da zorluk seçilebilir ("Oyna" deyince eli bırakma sorusu çıkar). İki parmakla dokununca yanlış kart
  oynamaz. Telefonun saati geri alınmışsa yazılmayan yıldız için "Günün yıldızı" denmez. Gizlilik ve KVKK'daki "henüz belirlenmedi" cümleleri
  yaygın standart metinle doldu (TASLAK durur; hukukçuya sorulacaklar `docs/hukuki-kontrol.md`). Hepsi önce eski sürümde tekrarlandı:
  `araclar/ipucu-denetimi.cjs`, `testler/ipucu.test.ts`. Bilgisayarda telefon boyunda denendi (`docs/ekran-goruntuleri/ipucu-cokmesi.jpg`); gerçek
  telefonda ve simülatörde denenmedi.
- 24 Aralık 2026 (öneri, `ajans/yayin-listesi-24-aralik`): **yayın listesi güncellendi, imzalı paket kilitlendi.** Üç reklam maddesi "gerekmiyor" (kapalı test reklamsız), dört madde "yapıldı"; kalan işlerde sıranın kimde olduğu yazıyor. Oyunda değişen yok.
- 24 Aralık 2026 (öneri, `ajans/kapali-test-gizlilik`; Kemal onayladı): **gizlilik ve KVKK metninin başında yeni cümle:** kapalı test sürümünde
  reklam yok (oyunda ve web sayfalarında, iki dilde). Mağaza metni, lacivert öne çıkan görsel, Kart kategorisi onaylı yazıldı; krem görsel silindi.
- 24 Aralık 2026 (birleşti #82): **kapalı test hazırlığı.** Uygulama kimliği `company.kems.cardsclub` ve mağaza adı "Düzada
  Cards Club" kesin (Kemal). Anahtardan üretim başvurusuna tek sıralı liste (`docs/magaza/kapali-test.md`), Play beyanları reklamsız paket ve
  reklamlı sürüm diye iki sütun, mağaza ayarları ve girişi (taslak). Play ekran görüntüleri bugünkü oyundan yeniden çekildi (yedi ekran, iki
  dil), öne çıkan görsel için iki taslak. Oyunda değişen bir şey yok. Play'e hiçbir şey girilmedi.
- 24 Aralık 2026 (öneri, `ajans/android-paketi`): **Android paketinin ilk hâli (1.0.0, reklamsız).** Telefonda yeni simge, lacivert açılış, dikey ve
  tam ekran. Geri tuşu uygulamada çalışır, "Evet" uygulamayı kapatır; arka planda süre ve titreşim durur; internetsiz açılır; Ayarlar kamera
  deliğinin altına girmez. Web'i anlatan yazılar, iç notlar ve deneme girişi pakette yok. Eski telefonlar için iki hata düzeldi (web'de de):
  Chrome 108'den eskisinde ekranlar yarım boydaydı, 84'ten eskisinde masa boş kalıyordu. Paket yerelde derlendi ve içi okundu; gerçek telefonda
  denenmedi (`docs/magaza/android-paketi.md`, `docs/ekran-goruntuleri/android-paketi-*.jpg`; denetim `araclar/telefon-denetimi.cjs`).
- 23 Aralık 2026 (öneri, `ajans/hamle-kalmadi`; Kemal onayladı): **klasik solitaire'de "Hamle kalmadı" uyarısı, ayarlar açıkken duran süre.**
  Deste bir tur hamlesiz dönünce ve el gerçekten kilitliyse pencere çıkar (Geri al, Yeni el, Masaya bak); kapatınca oyun sürer. İpucu artık sonsuza
  kadar "kart çek" demez. Ayarlar, Hakkında ya da Özelleştirme açıkken süre durur. Kartın arkasında altı deste üç sütunda, boş yer yok. Uyarının
  doğruluğu 1 ve 3 kart çekmede 5000'er elde sınandı (`testler/klondikeKilit.test.ts`): uyarı verilen hiçbir elde sonradan hamle çıkmadı. Bilgisayarda
  telefon boyunda denendi (`docs/ekran-goruntuleri/hamle-kalmadi.jpg`); gerçek telefonda denenmedi.
- 23 Aralık 2026 (öneri, `ajans/hata-avi-23-12`): **hata avı; dokuz hata düzeldi.** Oyun kuralı, puan ve süre sayıları aynı. (1) Spider kazanılınca
  oyun sonu kutusu görünüp kayboluyor, sonra yeniden geliyordu; artık bir kez gelir. (2) Oyun arka plandayken süre durur; önceden bir saat sonra dönen
  oyuncunun puanı en aza iniyordu. (3) Gece açık kalan oyun sabah yeni günü gösterir. (4) Tarayıcı saklamayı yasaklamışsa beyaz ekran yerine oyun açılır
  (kayıt kalmaz). (5) Bozuk puan kaydı masada "NaN" göstermez. (6) Dağıtıma dokunup geçince titreşim de biter. (7) 360 genişlikte Mücadeleler'deki
  etkinlik kartında "Oyna" taşmaz. (8) Büyük yazıda Hakkında baştan açılır, e-posta adresi ortasından bölünmez. (9) "Nasıl oynanır"daki eski dağıtma
  kuralı 13 Aralık kararına uydu (boş sütuna da kart gelir). Hepsi önce eski sürümde tekrarlandı: `araclar/tarayici-denetimi.cjs`, `testler/sure.test.ts`,
  `depo.test.ts`, `puan.test.ts`. Kural botu 4200 el oynadı, kural hatası çıkmadı. Bilgisayarda telefon boyunda denendi
  (`docs/ekran-goruntuleri/hata-avi-once-sonra.jpg`); gerçek telefonda denenmedi.
- 22 Aralık 2026 (öneri, `ajans/dugme-yazisi-lacivert`; Kemal onayladı): **kiremit düğme ve etiketlerde yazı lacivert.** Başla, Yeni oyun, Oyna, Tamam,
  takvimde bugün, etkinliğin zor kareleri, Yakında ve TASLAK etiketleri, kiremit üstündeki simgeler; iki temada da (karşıtlık 2,6'dan 5,5'e).
  Basılamayan soluk düğme aynı. `testler/karsitlik.test.ts` denetler. Bilgisayarda 390 × 844'te denendi
  (`docs/ekran-goruntuleri/dugme-yazisi-acik.jpg`, `-koyu.jpg`); gerçek telefonda denenmedi.
- 22 Aralık 2026 (öneri, `ajans/yeni-simge-ve-logo`; Kemal: "açık ve kapalı kartlı simge olsun"): **yeni uygulama simgesi ve yazı logosu.** Sekmede ve
  "Ana ekrana ekle"de yeni simge; açılışta, ana ekranda ve Hakkında'da düz yazı yerine yazı logosu. Açılıştaki kart yelpazesi aynı. Yayından önce:
  marka taraması (Türk Patent'e bakılamadı; `docs/cikis-hazirlik.json`), mağaza ekran görüntülerinin yenilenmesi. Bilgisayarda telefon boyunda
  denendi (`docs/ekran-goruntuleri/yazi-logosu-*.jpg`, `uygulama-simgesi-once-sonra.png`); gerçek telefonda denenmedi.
- 22 Aralık 2026 (öneri, `ajans/uc-arka-daha`; Kemal şimdilik onayladı): **üç kart arkası daha.** Kulüp etkinliği 1 (İskele) feribotlu, 2 (Liman)
  fenerli, 18 (Renk 1) lacivert desenli arkayı açar. 3–7 ve 14–17. etkinlikler numaralı yer tutucuda. Kemal ikinci tura çıkışa yakın
  bakacak. Bilgisayarda telefon boyunda denendi (`docs/ekran-goruntuleri/uc-arka-*.png`); gerçek telefonda denenmedi.
- 22 Aralık 2026 (öneri, `ajans/koyu-tema-basliklar`): **koyu temada okunmayan yazılar düzeldi.** Sayfa başlıkları, notlar ve Hakkında'nın künyesi
  lacivert üstünde lacivertti; artık krem. Kiremit üstündeki küçük etiketler koyu temada lacivert yazılı. Açık tema aynı. `npm test` artık koyu
  temadaki menü yazılarının karşıtlığını denetler (`testler/karsitlik.test.ts`, en az 4,5:1). Bilgisayarda 390 × 844'te 38 ekran ölçüldü
  (`docs/ekran-goruntuleri/koyu-tema-basliklar-1.jpg`, `-2.jpg`); gerçek telefonda denenmedi. Ana düğmelerin yazı rengi sorusu kapandı (Kemal: lacivert; yukarıda).
- 22 Aralık 2026 (öneri, `ajans/kart-arka-secimleri`; Kemal arkaları tek tek eledi): **kart arkaları.** Bal · kafes ve Gri-lacivert · halka oyundan
  kalktı; onları seçmiş telefon laciverte döner. Kemal'in tuttuğu yedi çizim kulüp etkinliklerinin arkası oldu: 8, 9 (Liman), 10, 11 (İskele),
  12, 13 (Çiftlik), 19 (Renk 2). 1–7 ve 14–18. etkinlikler yeni çizim bekliyor, numaralı yer tutucuda. Etkinliklerin sırası ve kilidi aynı.
  Bilgisayarda telefon boyunda denendi (`docs/ekran-goruntuleri/arka-secim-*.png`); gerçek telefonda denenmedi.
- 22 Aralık 2026 (öneri, `ajans/hukuki-ic-notlar`): **hukuki metinlerdeki iç notlar kalktı.** Hakkında'daki gizlilik ve KVKK metinlerinde ve herkese
  açık sayfalarda köşeli hukukçu notları görünüyordu; çıktı, sorular `docs/hukuki-kontrol.md`'de. Belli olmayan yerde metin "henüz belirlenmedi"
  der; TASLAK işareti durur. Köşeli not yeniden girerse derleme durur. Oyunda başka değişen yok.
- 22 Aralık 2026 (öneri, `ajans/yeni-ikon`; Kemal: "Tamam"): **yeni uygulama ikonu.** Tarayıcı sekmesinde ve telefonda "Ana ekrana
  ekle"de lacivert zeminde krem maça, içinde kiremit güneş, ada ve deniz çizgileri görünür; yeşil çuha ikonu kalktı. Android'in
  yuvarlak kesimi için ayrı dosya eklendi (`ikon-maskable-512.png`). Onaylanan görselle yan yana: `docs/eski/uygulama-ikonu-maca-2026-12-22/karsilastirma.png`.
  Bilgisayarda denendi; gerçek telefonda denenmedi.
- 22 Aralık 2026 (öneri, `ajans/varsayilan-arka-karari`; Kemal): varsayılan kart arkası lacivert, bal sarısı arka kalır; belgedeki iki açık
  soru kapandı. Oyunda değişen yok.
- 22 Aralık 2026 (öneri, `ajans/toplu-22-aralik`): **mağaza formları ödüllü reklama göre; pul koleksiyonu denetlendi.** `docs/magaza/veri-guvenligi.md`
  ve `yas-derecelendirmesi.md` yeniden yazıldı (AdMob'un aldığı veriler Google'ın kendi sayfasından; Play'e girilmedi). **Oyunda:** pul
  koleksiyonunda süren ayın satırındaki büyük pul artık öbür satırlardaki gibi üstten hizalı. **Pul denetimi:** Ocak 2027–Aralık 2028'in 24 aylık
  ve 8 büyük pulunun hepsi çizili ve onaylı kayıtla aynı sayıda; boş çerçeve yalnız henüz kazanılmamış pulda. Üç ay tamamlanınca büyük pul
  geliyor. Tarayıcıda telefon boyunda dört tarihle denendi (22 Aralık 2026, 15 Ocak, 10 Mart, 2 Nisan 2027); gerçek telefonda denenmedi.
  Görüntüler `docs/ekran-goruntuleri/pul-denetimi-2026-12-22/`. Kol ve Kemal'den: veri güvenliği belgesinin sonundaki dört madde.
- 16 Aralık 2026 (öneri, `ajans/yayin-listesi-play-hesabi`; Kemal, 15 Aralık: Cards Club DK Lite ile aynı Google Play geliştirici hesabından çıkar, app-ads.txt kems.company'den gelir): yayın listesinde hesap düzeyindeki dört madde **yapıldı** oldu: Play geliştirici hesabı, tacir beyanı, app-ads.txt, reklam ödeme profili (aynı AdMob hesabı). KKM → Oyunlar → Yayın: 1/25 → 5/25 (5 yapıldı, 9 taslak, 11 yapılmadı). Oyunda değişen yok.
- 15 Aralık: tanıtım dokümanı için telefon ekran görüntüleri (kod değişikliği yok); `docs/ekran-goruntuleri/tanitim-2026-12-15/` (`ajans/tanitim-ekranlari-2026-12-15`).
- 22 Aralık 2026 (öneri, `ajans/duzada-games-imzasi`; Kemal, 22 Aralık: "muhakkak olmalı"): **açılışın altında "Düzada Games"
  imzası.** Marka kitindeki yatay logonun açık renkli hâli, küçük; "Kems Company" yazısının üstünde. Başla düğmesinin yeri
  değişmedi. Görüntü: `docs/ekran-goruntuleri/duzada-games-imzasi-*.png`. Gerçek telefonda denenmedi.
- 15 Aralık 2026 (öneri, `ajans/yayin-hazirligi-listesi`; KKM'nin ortak yayın listesi): `docs/cikis-hazirlik.json`'a `yayin.maddeler` geldi: 25 maddenin durumu, kanıtı ve notu (1 yapıldı, 9 taslak, 13 yapılmadı, 2 bilinmiyor). KKM → Oyunlar → Yayın bunu okur. Oyunda değişen yok.
- 14 Aralık 2026 (öneri, `ajans/reklam-hukuki`; DK Lite #109'daki reklamlı metin, para modeli belge 5. bölüm): **gizlilik ve
  KVKK metinlerinde ödüllü reklam.** Ayarlar → Hakkında → Gizlilik politikası ve KVKK aydınlatma metni (oyunda ve herkese açık
  sayfalarda, Türkçe ve İngilizce) artık web sürümünü ve mağaza sürümünü birlikte anlatır: web'de reklam ve satın alma yok;
  mağaza sürümünde yalnız oyuncu isterse ödüllü reklam (AdMob; karşılığı ek ipucu, ek geri al, kilitli deste ya da masayı bir
  el deneme), AdMob'un aldığı bilgiler, AB'de onay formu, yurt dışına aktarım, 13 yaş ve üstü. KVKK'ya Hukuki sebep, Toplama
  yöntemi ve Seçimleriniz bölümleri geldi. Gizlilik 13, KVKK 9 bölüm; son güncelleme 14 Aralık. Hukuki boşluklar köşeli
  parantezle açık (hukuki sebep, Türkiye'de onay, yurt dışı aktarım dayanağı, satın alma bölümü, `[Gizlilik seçenekleri]`
  düğmesi henüz oyunda yok). Uzun adresler artık kutunun dışına taşmıyor. Kullanım koşulları ve `docs/magaza/` değişmedi.
  Oyunun kendisinde reklam yok (kod gelmedi). Denendi: `npm test` ve `npm run build` temiz; bot tarayıcıda 390 × 844
  (`docs/ekran-goruntuleri/reklam-gizlilik-*-390x844.png`, `reklam-kvkk-*-390x844.png`). Gerçek telefonda denenmedi.
- 14 Aralık 2026 (öneri, `ajans/magaza-paketi`; DK Lite #108 ve #110, Minigolf'teki yöntem): **mağaza paketinde deneme girişi
  yok.** Yeni derleme komutu `npm run build:magaza` (ayarı `.env.magaza`). O pakette Ayarlar → Hakkında → Sürüm satırı düz
  yazıdır, açılmaz; Deneme kodu düğmesi, kod alanı ve kodun kendisi pakete hiç girmez; telefonda eskiden kalmış "deneme açık"
  kaydı olsa da deneme modu açılmaz. Derlemenin sonunda `araclar/deneme-denetimi.mjs` paketi tarar, giriş kalmışsa derleme
  hata verir. Web deneme sürümü (`npm run build`, GitHub Pages) değişmedi: giriş yerinde. Ayrıntı `docs/deneme-girisi.md`.
  Denendi: `npm test`, `npm run build` ve `npm run build:magaza` temiz; denetim web paketinde girişi bulup hata veriyor (doğru),
  mağaza paketinde temiz. Bot tarayıcıda 390 × 844'te iki paketin Hakkında'sı, Sürüm satırına dokunduktan sonra
  (`docs/ekran-goruntuleri/magaza-paketi-hakkinda-surum-390x844.png`, `web-surumu-hakkinda-surum-390x844.png`). Gerçek
  telefonda ve mağaza uygulaması olarak denenmedi (telefon uygulaması paketi henüz yok).
- 14 Aralık 2026 (öneri, `ajans/veri-sorumlusu`; Kemal, 14 Aralık): **veri sorumlusu yazıldı: H. Kemal Gündoğdu (Kems
  Company) · contact@kems.company** (Kems Company kayıtlı şirket değil; Kemal bireysel geliştirici) (destek e-postası da aynı adres). Önce `[Kemal: veri sorumlusu]` yer tutucusu vardı. Ayarlar →
  Hakkında → Gizlilik politikası (Kapsam) ve KVKK aydınlatma metni (Veri sorumlusu); herkese açık `gizlilik.html` ve
  `kvkk.html` Türkçe ve İngilizce aynı. Test artık yer tutucuyu değil bu satırı arar. Belge 7. bölümdeki soru, çıkış
  tablosu ve `docs/magaza/veri-guvenligi.md` güncellendi. Metinler yine **TASLAK · hukuki kontrol bekliyor**. Denendi:
  `npm test` ve `npm run build` temiz; bot tarayıcıda 390 × 844'te Hakkında → Gizlilik politikası
  (`docs/ekran-goruntuleri/veri-sorumlusu-gizlilik-390x844.png`). Gerçek telefonda ve İngilizce görünüşte denenmedi.
  Kemal'den: hukuki kontrol.
- 14 Aralık 2026 (öneri, `ajans/deneme-kodu-iki-asama`; Kemal'in 13 Aralık soru turu, DK Lite #108'deki yöntem): **gizli
  deneme girişi iki aşamalı.** 7 dokunuş ve kod penceresi kalktı. Ayarlar → Hakkında → **Sürüm 1.0** satırı (yanında ok)
  açılır, içinde **Deneme kodu** düğmesi; basınca kod alanı ve **Aç**. Kod `komuta` (DK Lite'la aynı, büyük-küçük harf
  önemsiz; DENEME, Kemal başka kod seçebilir: `src/oyun/deneme.ts` → `DENEME_KODU`). Doğru kodda Hakkında'da "Deneme modu
  açık · Kapat"; yanlış kodda alan sessizce kapanır. Kod yazı olduğu için ayar dosyasından çıktı (KKM'nin Ayarlar
  sekmesinde "Gizli deneme anahtarı" bölümü artık yok). Gerçek kilit değil: kod web sürümünün dosyalarında okunabilir.
  Deneme modunun açtıkları aynı (belge, Kararların geçmişi 13 Aralık). Denendi: `npm test` ve `npm run build` temiz;
  bot tarayıcıda 390 × 844'te Hakkında, açık Sürüm satırı, kod alanı, yanlış kod, doğru kod ve Kapat
  (`docs/ekran-goruntuleri/deneme-kodu-*-390x844.png`). Gerçek telefonda denenmedi.
- 13 Aralık 2026 (öneri, `ajans/dagitma-ve-cift-dokunus`; Kemal'in 13 Aralık soru turunda haftanın ilk işi): **Spider'da iki
  düzeltme.** (1) **Boş sütun varken de dağıtılır:** "Dağıt"a dokununca boş sütun olsa da her sütuna (boşlara da) birer açık
  kart düşer; "Boş sütun varken dağıtılmaz" uyarısı kalktı. Standart kuraldan farklı; Kemal'in kararı (belge 1.2). (2)
  **Çift dokunuşta diziyi tamamlayan sütun önce:** karta ya da diziye iki kez dokununca, konunca papazdan asa diziyi
  tamamlayan bir sütun varsa kart oraya gider ve dizi kalkar (önceden soldaki aynı takımdan kartın altına gidebiliyordu).
  Tamamlayan yer yoksa sıra eskisi gibi. Klasik solitaire'de değişen yok: yığını bitiren temel zaten ilk sırada (belge 1.3).
  Deneme eli `?deneme=tamamla` (yalnız geliştirmede). Denendi: `npm test` (yeni testler: `testler/spider.test.ts`,
  `testler/oynanabilir.test.ts`) ve `npm run build` temiz; bot tarayıcıda 390 × 844'te önce ve sonra
  (`docs/ekran-goruntuleri/bos-sutun-dagit-*-390x844.png`, `cift-dokunus-tamamla-*-390x844.png`). Gerçek telefonda denenmedi.
- 10 Aralık 2026 (öneri, `ajans/duzada-yazim`; Kemal: tescil yerine önceki kullanım kanıtı için tek tip yazım): **imza satırı.**
  Hakkında'da "Kems Company" satırının altında küçük satır "Düzada, bir Kems Company markasıdır." (İngilizcede "Düzada is a Kems
  Company brand."). Herkese açık gizlilik, koşullar ve KVKK sayfalarında her dilin sonunda ve mağaza uzun açıklamasının sonunda
  (TR ve EN) aynı satır. İmza yalnız Düzada adının geçtiği yerde. Taramada kapsam içinde yanlış yazım çıkmadı. Görüntü
  `docs/ekran-goruntuleri/duzada-imza-hakkinda.png`. Denenmedi: gerçek telefon.
- 10 Aralık 2026 (öneri, `ajans/destek-eposta-kurumsal`; Kemal: Kems Company'nin kurumsal postası açıldı): **destek e-postası
  kurumsal adrese geçti.** Hakkında → Destek e-postası satırında artık contact@kems.company; dokununca telefonun e-posta uygulaması
  açılır. Gizlilik, kullanım koşulları ve KVKK metinlerinde (oyunda ve herkese açık sayfalarda, Türkçe ve İngilizce) aynı adres;
  mağaza veri güvenliği formunun notu da. Kemal'in kişisel adresi oyunda ve belgelerde kalmadı. Veri sorumlusu yine `[Kemal: …]`.
  Oynanış değişmedi. Denendi: `npm test` ve `npm run build` temiz; bot tarayıcıda 390 × 844
  (`docs/ekran-goruntuleri/destek-eposta-kurumsal-hakkinda.png`). Gerçek telefonda ve adrese posta göndermek denenmedi.
- 9 Aralık 2026, ikinci (öneri, `ajans/kemal-9-aralik-kararlar`; Kemal'in Onay bekleyenler'deki cevapları): **para
  modelinin iki açık sorusu kapandı.** Deste ve masa paketleri kozmetik olarak satılır (fiyat [Kemal]); ödüllü reklamın
  karşılığı ek ipucu, ek geri al ve kilitli paketi bir el deneme (günlük ödülü ikiye katlama ve ikinci şans bu oyunda
  yok). Oyunda ve kodda değişen yok; yalnız belge (5. bölüm, 7).
- 9 Aralık 2026 (öneri, `ajans/reklam-karari`; Kemal'in 8 Aralık soru turu ve 9 Aralık'ta onayladığı ödüllü reklam
  araştırması): **para modeli belgede güncellendi.** Üç oyunda da ücretsiz + yalnız isteğe bağlı ödüllü reklam (AdMob;
  ek ipucu, ek geri al, kilitli masa ya da deste denemesi); el sonu reklamı ve reklamsız paket yok; hedef yaş 13 ve üstü;
  web'de ödül reklamsız. Eski kararlar belgede üstü çizili. Oyunda ve kodda değişen yok; yalnız belge (5. bölüm, 7).
  Açık kalan iki soru 7. bölümde: ödüllü reklamın bu oyundaki karşılığı (günlük ödül ve ikinci şans), deste ve masa
  paketlerinin satışı.
- 8 Aralık 2026 (öneri, `ajans/spider-son-kart`; Kemal: en alttaki kart da üstü kapanmış gibi sıkışık): **sütunun en
  alttaki kartı tam boy.** Spider'da ve klasik solitaire'de her sütunun en alttaki (açık, son) kartının gövdesi artık
  şeridin altına itilmez; 9 ve 10'daki simgeler kartın bütün boyuna yayılır. Üstü örtülen kartlar eskisi gibi yalnız
  köşeyi gösterir; aralık hesabı (uzun sütunun sıkışması) değişmedi. Klasik solitaire'de temel yığınların ve açılan
  kartların üstteki kartı da tam boy. Kart açılma hareketi, arka yüzler ve oyun sonu ödül akışı değişmedi. Denendi:
  `npm test` ve `npm run build` temiz; bot tarayıcıda 390 × 844'te Klasik resimli önle Spider (10 sütun, iki uzun sütun)
  ve klasik solitaire, önce ve sonra (`docs/ekran-goruntuleri/spider-son-kart-*.png`, `klondike-son-kart-*.png`).
  Gerçek telefonda denenmedi.
- 8 Aralık 2026 (öneri, `ajans/destek-eposta`; Kemal'in soru turundaki isteği: "Şimdilik benim şahsi mailimi kullan"):
  **destek e-postası yazıldı.** Hakkında → Destek satırında Kemal'in kişisel adresi (10 Aralık'ta kurumsal adrese geçti); dokununca telefonun e-posta uygulaması
  açılır. Gizlilik, kullanım koşulları ve KVKK metinlerinde (oyunda ve herkese açık sayfalarda, Türkçe ve İngilizce) aynı adres.
  Veri sorumlusu yine `[Kemal: …]`. Oynanış değişmedi.
- 8 Aralık 2026 (öneri, `ajans/kart-yuzleri-kennard`; Kemal: Kennard'lı yüzler de beğenilmedi, dört tarz kararı):
  **kartın önünde dört tarz.** Özelleştirme → Kartın önü: **İri ve sade** (varsayılan; köşede kocaman değer ve simge,
  ortada tek büyük simge, J, Q, K'de de resim yok), **Klasik resimli** (J, Q, K'de Kennard CC0 resimleri), **Düz çizim**
  (J, Q, K ajansın kendi çizdiği düz renkli kral, kız, vale) ve kilitli **Düzada özel** ("Yakında"; Kol'un çizimi
  gelince açılır). Hepsi parlak beyaz zeminde, köşede iri değer ve hemen yanında takım simgesi; kırmızı canlı, beyazda
  5,1:1. Dört renkli her tarza açılan bir anahtar oldu. Oyuncunun eski seçimi yeni tarza geçer (Sade ve İri köşeli → İri
  ve sade; dört renkli çeşitlerde dört renk açık kalır). Arka yüzler, kart açılma hareketi ve oyun sonu ödül akışı
  değişmedi. Belge 4.2, 2. madde; `docs/lisanslar.md`; oyun içi Lisanslar satırı (TR ve EN). Denendi: `npm test` ve
  `npm run build` temiz; bot tarayıcıda 390 × 844'te Özelleştirme → Kartın önü, her tarzla klasik solitaire, dört renkli,
  İri ve sade ile Spider (10 sütun) (`docs/ekran-goruntuleri/kart-yuzu-*.png`). Gerçek telefonda denenmedi. Sona kalan:
  Düzada özel tarzın J, Q, K çizimi (Kol, beyaz tahta).
- 8 Aralık 2026 (öneri, `ajans/onayli-pullar`; Kemal'in Pul Onay Panosu'ndaki onayı): **onaylı 20 pul daha oyunda.**
  Ben → Ödüller → Pul koleksiyonu'nda kazanılan pul artık kendi resmiyle görünür: 2027 Nisan–Eylül ile 2. ve 3. çeyreğin
  büyük pulu; 2028 Nisan–Aralık ile 2., 3. ve 4. çeyreğin büyük pulu. Böylece 2027 ve 2028'in 32 pulunun hepsi resimli;
  2029 ve sonrası yer tutucu. Pulların kazanılma kuralı, açılış hareketi, ödül akışı ve kart açılışları değişmedi.
  Görseller öncekilerle aynı biçimde (dışı saydam webp; aylık 250 × 300, büyük 330 × 400; tanesi 13–38 KB).
  Denendi: `npm test` ve `npm run build` temiz; bot tarayıcıda 390 × 844'te, saat 15 Ocak 2029'a alınıp
  `?deneme=pullar-onayli` ile koleksiyon sayfası (`docs/ekran-goruntuleri/onayli-pullar-1-2028-390x844.png`,
  `onayli-pullar-2-2027-390x844.png`). Gerçek telefonda denenmedi; açılış hareketi bu pullarla ayrıca izlenmedi.
- 8 Aralık 2026 (öneri, `ajans/kulup-etkinligi-onay`; Kemal'in 7 Aralık onayı): **Kulüp etkinliği değerleri onaylı.**
  Izgarada 10 kolay, 6 orta, 4 zor kare ve ilk etkinliğin oyunun ilk açılışında başlaması; değerler aynı kaldı. Koddaki ve
  belgedeki işaretler 1.0'da (#43) kalkmıştı; 9. paketin özetinde kalan son "DENEME" işareti de kalktı (12 destenin sırası
  DENEME kalır). Ekranda değişiklik yok, belge işi. Denendi: `npm test` ve `npm run build` temiz.
- 8 Aralık 2026 (öneri, `ajans/geri-tusu-cikis`; Kemal, Ajan Kolu iletti): **Geri tuşu oyunu kapatmaz.** (1) Açılışta geri
  tuşu küçük bir "Çıkmak istiyor musun?" sorusu açar (Evet / Hayır; TR ve EN); yalnız "Evet" oyundan çıkar (oyundan önceki
  sayfaya döner). Hayır ya da bir geri daha soruyu kapatır. Ana ekrandan açılışa adımı aynı. (2) Hakkında'da açık metin ve
  takvimde açık oyun seçimi geri ile kapanır (öbür pencereler zaten kapanıyordu). (3) El kazanılınca (kazanma hareketi ve
  oyun sonu kutusu) geri tuşu etkisiz: ödül akışı bölünmez; eskiden masadan ana ekrana çıkıp oyun sonu kutusunu
  atlıyordu. Kart açılış hareketi ve ödül akışının kendisi değişmedi. (4) Sayfa yenilenince geri tuşu oyunu baştan
  yüklemez; "Evet" yine doğru sayfaya döner. Belge 2 ("Geri tuşu"). Denendi: `npm test` ve `npm run build` temiz; bot
  tarayıcıda 390 × 844'te açılış, ana ekran, Mücadeleler, kulüp etkinliği, oyun seçimi, Ben'in altı alt sayfası, Hakkında
  ve açık metin, Ayarlar ve Ayarlar → Hakkında, Özelleştirme, Spider ve klasik masa, iki oyunda kazanma ve oyun sonu; art
  arda hızlı geri (açılışta 7, derinden 6), iki yenilemeden sonra "Evet", ileri tuşuyla dönüş
  (`docs/ekran-goruntuleri/geri-cikis-sorusu.png`, `geri-oyun-sonu.png`). Gerçek telefonda (Android geri tuşu) denenmedi.
- 8 Aralık 2026 (öneri, `ajans/magaza-hazirligi`; Mesai Modu, çıkışa hazırlık): **mağaza taslakları.** Oyunda görünen
  değişiklik yalnız İngilizce yazılarda: "1 suit" → "1-suit" (oyun seçimi, masa başlığı, ana ekran), "Table color" →
  "Table colour", Ayarlar'daki "Klondike" → "classic solitaire"; Lisanslar'da "React, React DOM ve Scheduler". Yeni
  `docs/magaza/` (oyuna girmez): veri güvenliği formu ve gizlilik etiketi taslağı (bugünkü sürüm veri toplamaz), yaş
  anketi taslağı (kumar, bahis, gerçek para yok), açıklama taslağı TR+EN ("TASLAK · Kemal onaylayacak"), gerçek oyun
  ekranlarından mağaza boyutunda 36 görüntü (Play 1080 × 1920, App Store 1290 × 2796 ve 1242 × 2688; TR ve EN, her
  boyutta 6 ekran). `manifest.webmanifest`'e Hakkında'daki nesnel cümle açıklama olarak girdi. `docs/lisanslar.md`'ye
  kütüphane tablosu. Herkese açık hukuki sayfalar dış yazı tipi istemiyor; telefonun kendi yazı tipiyle düzgün göründüğü
  denendi (`docs/ekran-goruntuleri/magaza-web-gizlilik-sistem-yazi.png`). Mağazaya hiçbir şey girilmedi; Kemal gönderir.
  Denendi: `npm test` ve `npm run build` temiz; ekran görüntüleri bot tarayıcıda. Gerçek telefonda denenmedi.
- 8 Aralık 2026 (öneri, `ajans/titresim-dagitma`; Kemal'in titreşim kararı, Ajan Kolu iletti): **dağıtma ve kazanma
  titreşimi.** (1) Kart dağıtılırken her kart masaya düştüğü an çok hafif bir tık (7 ms): Spider'ın açılışında 54,
  "Dağıt"ta 10, klasiğin açılışında 28 tık. (2) El kazanılınca belirgin ama abartısız kutlama (üç vuruş, sonuncusu biraz
  uzun; eskisinden biraz daha belirgin). İkisi Kemal onaylı; Ayarlar → Titreşim'e bağlı, varsayılan açık; Animasyonları
  azalt açıkken de çalışır. Kart taşıma ve dizi / temel tamamlama titreşimleri olduğu gibi duruyor (DENEME; Kemal'e
  soru). Kart dağıtma hareketi, açılış ve oyun sonu ödül akışı aynı. Denendi: `npm test` ve `npm run build` temiz; bot
  tarayıcıda sahte titreşimle Spider ve klasikte tık sayısı ve kazanma kutlaması; kart hareketleri ana dalla birebir aynı
  (süre, gecikme, sıra; animasyonları azalt açık ve kapalı). Gerçek telefonda denenmedi. Web'de iPhone titreşimi
  desteklemez; Android'de ve ileride telefon uygulamasında çalışır.
- 8 Aralık 2026 (öneri, `ajans/cikis-hazirligi`; Kemal: çıkışa hazırlık, Ajan Kolu iletti): **Ayarlar, Hakkında, ses ve
  titreşim altyapısı, hukuki taslaklar.** (1) **Ayarlar** gruplu: Ses (Müzik, Efektler, Ses seviyesi; altında "Sesler
  yakında") · Titreşim (altında küçük "Web'de iPhone Safari titreşimi desteklemez") · Görünüm (Tema, **Yazı boyu**: Normal /
  Büyük, **Animasyonları azalt**: Sistem / Açık / Kapalı) · Masa · Dil · Hakkında. 1.0'da gizlenen ses ve titreşim
  anahtarları geri geldi ve çalışır: titreşim telefonda kart taşınınca, dizi ya da temel tamamlanınca, el kazanılınca
  titrer (Android; iPhone Safari desteklemez); ses dosyası olmadığı için oyun **sessiz** (12. paket bekliyor). "Mahalle
  sesi" anahtarı "Müzik" adını aldı (aynı kayıt). (2) **Hakkında** tek alt sayfa (Ayarlar'dan ve Ben'den): oyunun adı,
  Kems Company, sürüm (7 dokunuşla gizli deneme anahtarı buraya taşındı), destek e-postası, Gizlilik politikası, Kullanım
  koşulları, KVKK aydınlatma metni, Lisanslar ve emeği geçenler (sayfanın içinde açılır kapanır; ikinci seviye yok).
  Ben'deki "Oyun hakkında" ve "Gizlilik" satırları tek "Hakkında" oldu. (3) Hukuki metinler **TASLAK · hukuki kontrol
  bekliyor** işaretli; içerik oyunun gerçekten yaptığından (veri yalnız telefonda; analitik, reklam, hesap, ağ isteği yok;
  GitHub Pages sunucu kaydı notu); veri sorumlusu ve destek e-postası `[Kemal: …]` yer tutucusu. Herkese açık adresler:
  `gizlilik.html`, `kosullar.html`, `kvkk.html` (Türkçe ve İngilizce, birleşince yayında). (4) Tarayıcı yakınlaştırması
  açıldı (menülerde iki parmakla; masada yok). (5) `docs/cikis-hazirlik.json` güncel durum. Kart açılışları, oyun sonu ödül
  akışı ve kozmetik kataloğu aynı; "Animasyonları azalt" Sistem'deyken davranış eskisi gibi. Duraklat ekranı eklenmedi
  (masadaki ayar düğmesi duraklatma yerine geçiyor; ayrı karar). Denendi: `npm test` ve `npm run build` temiz; bot
  tarayıcıda 390 × 844'te Ayarlar, Hakkında, Gizlilik politikası (açık ve koyu), herkese açık gizlilik sayfası, Büyük yazı
  (`docs/ekran-goruntuleri/cikis-*.png`); bot tarayıcıda Spider'da kart taşınınca titreşim çağrısı ve Animasyonları azalt
  seçimi denendi. Gerçek telefonda (titreşim, yakınlaştırma) denenmedi.
- 8 Aralık 2026 (öneri, `ajans/kozmetik-katalogu`; Kemal: "bütün kart kozmetikleri KKM'de dursun", "ödül ve tema
  içerikleri KKM'den düzenlenebilsin"): **kozmetik kataloğu.** Oyundaki bütün kozmetikler (5 masa rengi, 5 doku, 4 kartın
  önü, 7 renk geçişli arka ve sade deste, 19 kulüp etkinliği arkası, 4 kazanma hareketi) ve açılma yolları koddan çıkıp tek
  dosyaya geçti: `src/oyun/kozmetikler.json` (belge 4.4). "oyunda: false" olan öğe oyunda görünmez; varsayılan ve açılma
  yolu (baştan, kulüp etkinliği, büyük pul) dosyadan değişir. Bozuk dosyayla oyun derlenmez. Ekranda değişiklik yok;
  varsayılanlar ve açılma koşulları aynı, kart açılış hareketi ve oyun sonu ödül akışı aynı. Denendi: `npm test` (178 test)
  ve `npm run build` temiz; bot tarayıcıda 390 × 844'te Özelleştirme'nin dört sekmesi ana dalla piksel piksel aynı; bozuk
  dosyayla derlemenin durduğu denendi. Gerçek telefonda denenmedi. KKM'deki düzenleme ekranı ayrı iş (KKM).
- 8 Aralık 2026 (öneri, `ajans/kart-yuzleri-arkalari`; Kemal'in telefon turu notları 6 ve 7): **kartın önü yeni çizim,
  Sürek destesi kalktı, renk geçişli arkalar.** (6) Ön yüz: köşede kalın değer ve dolgun, kodla çizilen takım simgesi;
  sayı kartlarında klasik simge dizilimi (simgeler dik, birbirine değmez; ters çevrilmiş simge küçük boyda karıştırıyordu);
  asta tek büyük simge; J, Q, K'de takım renginde dolu pano ve iri harf; zemin
  marka kitinin kâğıdı. Masada üst üste binen kartlarda yalnız köşe görünür (yarım simge yok). Dört seçenek (Sade, Dört
  renkli, İri köşeli, ikisi birden) aynen, yeni çizimle. (7) Sürek Kulübü destesi oyundan kalktı (74 görsel, desen ve renk
  seçimi); yerine kodla çizilen 7 renk geçişli arka (Lacivert · çizgi varsayılan, Çam yeşili · nokta, Lacivert-yeşil ·
  dalga, Kiremit · elmas, Bal · kafes, Bej · ince şerit, Gri-lacivert · halka); sade deste kalır. Sürek seçili telefon
  açılışta lacivert arkaya döner, öbür ayarlar kalır. Kulüp etkinliği arkaları ve ödül akışı değişmedi (Sürek'e bağlı
  değildi). Kart açılış hareketi değişmedi. Belge 4, 4.1, 4.2 ve 7. bölüm (iki yeni soru: varsayılan arka, bal sarısı).
  Denendi: `npm test` ve `npm run build` temiz; bot tarayıcıda 390 × 844'te Spider, klasik, kartın önünün dört seçeneği,
  Kartın arkası ve yakın plan kartlar (`docs/ekran-goruntuleri/kart-yuz-arka-*.png`). Gerçek telefonda denenmedi.
- 8 Aralık 2026 (öneri, `ajans/tur-notlari-ana-sayfa`; Kemal'in telefon turu notları, PR A): (1) **Geri tuşu** artık oyunun
  içinde bir önceki yere döner (pencere kapanır, masadan ana ekrana döner ve yarım el durur, ana ekrandan açılışa; açılışta
  oyundan çıkar); eskiden oyundan çıkıyordu. (2) **Açılış** yazısı her iki yönde ortalı. (3) **Ana ekran** daha canlı: açık
  zeminli renk şeritli kartlar, ortada lacivert sahne, gölgeli düğme. (4) **Koyu tema**: Ayarlar → Görünüm → Tema (Açık,
  Koyu, Sistem; varsayılan Sistem); masa kendi renginde. (5) **Günlük mücadele Ocak 2027 ile başlar**: bugün takvim Ocak
  2027'yi "Yakında" gösterir, 2026 yıldızları yok sayılır; deneme anahtarıyla 2027 günleri oynanır. (6) **Varsayılan doku
  hafif Çuha**, en baştan açık (etkinlik 1 kilidi kalktı); başka doku seçmiş oyuncunun seçimi kalır. (7) **Beşinci masa
  rengi koyu bordo** `#5A2328` (DENEME). Belge 2, 4.3, 8.1. Denendi: `npm test` (171 test) ve `npm run build` temiz; bot
  tarayıcıda 390 × 844'te açık ve koyu tema (açılış, ana ekran, takvim, Ayarlar), çuha + lacivert, çuha + bordo, bordo beş
  dokuyla, Özelleştirme → Masa (`docs/ekran-goruntuleri/tur-notlari-*.png`); geri tuşu bot tarayıcıda adım adım denendi.
  Gerçek telefonda (Android geri tuşu) denenmedi.
- 7 Aralık 2026 (öneri, `ajans/surum-1-0`; Kemal'in 7 Aralık onayları): **1.0 (web sürümü).** (1) Açılışta "Deneme sürümü"
  yerine "Sürüm 1.0", Ayarlar'ın altında "Sürüm · 1.0" (7 dokunuşla gizli deneme anahtarı yerinde). (2) Oyun seçiminde ve
  Özelleştirme'de "Paketler · Yakında" kalktı. (3) Ayarlar'da çalışmayan Ses, Mahalle sesi ve Titreşim anahtarları görünmez
  (kodu duruyor). (4) Geri al kutusu, Oyun hakkında ve Gizlilik'teki "deneme" cümleleri "web sürümü" oldu (TR ve EN). (5) 26
  onaysız değer ve kulüp etkinliğinin 10/6/4 karesi ile ilk açılış kuralı onaylı: değerler değişmedi, "DENEME" işaretleri
  kalktı. (6) **Pullar Ocak 2027 ile başlar:** onaylı 12 pulun görseli aynı, yıl bir ileri (2026 → 2027, 2027 → 2028);
  koleksiyon 2027'den; 2026 ayları pul getirmez (takvim yine Ocak 2026'ya kadar). Belge 7. bölümde 1.0 için açık 12 konu
  kapandı. Denendi: `npm test` (167 test) ve `npm run build` temiz; bot tarayıcıda 390 × 844'te açılış, oyun seçimi,
  Ayarlar, pul koleksiyonu (bugün ve saat 2 Nisan 2028'e alınmış hâli), Aralık 2026 takvimi
  (`docs/ekran-goruntuleri/surum-1-0-*.png`). Gerçek telefonda denenmedi. **Kalan: Kemal'in telefon turu** (envanterdeki
  12 madde, 15–20 dakika); 7 etkinlik kart arkası ve eksik pullar İllüstratör'de, ayrı iş.
- 5 Aralık 2026 (öneri, `ajans/kozmetik`; Kemal: kozmetik sırası "hepsi"): **kozmetikler.** (1) Özelleştirme → Kartın önü'nde
  dört seçenek: Sade, Dört renkli, İri köşeli, Dört renkli ve iri köşeli (hepsi açık). (2) Masa sekmesinde rengin altında
  **Doku**: Düz, Çuha, Ahşap, Taş, Keten; kodla çizilir. (3) Yeni sekme **Kazanınca**: el kazanılınca oyun sonundan önce kısa
  hareket; Yelpaze (varsayılan), Akış, Damga, Hareket yok; dokununca geçer, "hareketi azalt" açıksa oynamaz. Açılma (DENEME):
  çuha etkinlik 1, akış etkinlik 2, taş etkinlik 3; ahşap ve damga 1. büyük pul, keten 2. büyük pul; deneme anahtarıyla hepsi
  açık. (4) Onaylı kart arkaları (Kemal: "Canva masasındaki seçtiklerim"): Kartın arkası'nda Sürek seçiliyken **desen**
  (15: V3, D2, D3, D6, D7, E1–E10) ve **renk** (5) seçimi; 74 görsel, hepsi açık; Spider'ın 2. seti aynı desen, eş renk
  (DENEME). Belge 4.1, 4.2, 4.3. Denendi: `npm test` (166 test) ve `npm run build` temiz; bot tarayıcıda 390 × 844'te ekranlar, üç hareket ve "hareketi
  azalt" (`docs/ekran-goruntuleri/kozm-*.png`). Gerçek telefonda denenmedi.
- 5 Aralık 2026 (öneri, `ajans/deneme-anahtari`; Kemal, telefon haftası): **gizli deneme anahtarı.** Ayarlar'ın altında
  yeni "Sürüm · Deneme sürümü" satırı; 7 kez art arda dokununca küçük "Deneme kodu" penceresi (Vazgeç · Aç; yanlışta "Kod
  yanlış."). Doğru kodla telefon deneme olur ve hatırlanır; Ayarlar'da "Deneme modu açık · Kapat". Bugün kilitli oyun ya da
  masa olmadığı için oyunda açılan bir şey yok; ileride kilitli masa (Sade Meyhane) gelince deneme telefonunda açık olur. Kod
  `src/oyun/ayarlar.json` → `deneme` → `kod` (DENEME). Testler `testler/deneme.test.ts`. Denendi: `npm test` (143 test) ve
  `npm run build` temiz; bot tarayıcıda 390 × 844'te 7 dokunuş, yanlış ve doğru kod, Kapat. Gerçek telefonda denenmedi.
- 15 Kasım 2026 (ana dalda, PR #1): 0. ve 1. paket. Dikey açılış ekranı, oyun seçimi
  (Spider açık, klasik solitaire "yakında"), düz lacivert masa, kodla çizilen kartlar. Spider
  eli dağıtılıyor (1, 2, 4 renk); kart dokunarak ya da sürükleyerek taşınıyor; desteye dokununca
  her sütuna birer kart geliyor. Kural kontrolü yok. Yazılar yer tutucu; oyunun adı [Kemal].
  Ekran görüntüleri: `docs/ekran-goruntuleri/`. Bilgisayarda telefon boyutunda denendi; gerçek
  telefonda denenmedi.
- 15 Kasım 2026 (birleşti #2; `ajans/ornek-oyun-kararlari`): yalnız belge. Kemal'in gösterdiği örnek
  Spider oyunundan gelen kararlar belgeye (8. bölüm) ve buraya işlendi; oyunda bir şey değişmedi.
- 15 Kasım 2026 (ana dalda, PR #3): 2. paket, Spider kuralları. Kurala uymayan
  taşıma reddedilir, kart yerine döner; tamamlanan dizi kalkar; boş sütun varken dağıtma uyarısı (13 Aralık'ta kalktı: boş sütun varken de dağıtılır);
  üstte süre ve hamle; 8 dizide oyun sonu ekranı. Bilgisayarda telefon boyutunda denendi; gerçek
  telefonda denenmedi.
- 15 Kasım 2026 (birleşti #5; `ajans/geri-al-ipucu`): 4. paketin ilk iki maddesi, geri al ve ipucu
  (Kemal: "Geri al ve ipucunu yap"). Masanın altında tek satır: Geri al, İpucu, Yeni el, Oyun
  seçimi. Bilgisayarda telefon boyutunda denendi; gerçek telefonda denenmedi.
- 15 Kasım 2026 (aynı dal `ajans/geri-al-ipucu`, soru turu sonrası): Kemal'in 15 Kasım soru turu işlendi (kayıt
  `docs/soru-cevap/kart-oyunu-1.md`). Geri al artık her elde sınırlı hakla; haklar bitince
  "reklam yerine" kutusu bir hak verir. İpucunda diziyi tamamlayan hamle önce gelir. Belge 1.3, 5,
  7, 8.1–8.3 güncellendi.
- 15 Kasım 2026 (birleşti #6; `ajans/klasik-solitaire`, `ajans/geri-al-ipucu`'nun üstünde): 3. paket,
  klasik solitaire (Kemal: "klasik solitaire'e başla"). Oyun seçiminde ikinci kart açıldı (1 ya da
  3 kart çekme). Masada üstte dört temel yığın, açılan kartlar ve deste; altında yedi sütun; en
  altta aynı düğmeler (geri al hakla, ipucu, yeni el, oyun seçimi). Belgeye Kemal'in soru turu 2.
  set kararları da işlendi (kartpostal yerleri, yazısız kartpostal, aylık ödül adayları).
  Bilgisayarda telefon boyutunda denendi; gerçek telefonda denenmedi.
- 15 Kasım 2026 (birleşti #7; `ajans/puan`): 6. paket, puan ve en iyi puan (Kemal: "Puanla devam et").
  Masanın üst satırında puan ve aşama; oyun sonunda bu elin puanı, seri puanı, yeni aşama ve "Yeni
  en iyi"; oyun seçiminde her kartın altında en iyi puan; el yarımken "Yeni el" ya da "Oyun
  seçimi"ne basınca eli bırakma sorusu. Formül için üç aday (a, b, c; `?puan=b`); Kemal seçecek.
  Bilgisayarda telefon boyutunda denendi; gerçek telefonda denenmedi.
- 15 Kasım 2026 (birleşti #8; `ajans/spider-duzen`): Spider düzeni (Kemal 15 Kasım). Spider'da kartlar
  biraz uzadı, kartlar arası aralık ekranın yüksekliğine göre açıldı; elin başında masa daha dolu.
  Sütun uzadıkça aralık kendiliğinden sıkışır (önce kapalı kartlar), alt şeritle çakışmaz. Alt
  şeritte tamamlanan diziler ve deste dar yelpaze (kartlar birbirinin üstüne yarı biner); boş dizi
  yuvası yok, yalnız "2/8" sayacı. Klasik solitaire'de aralık da ekrana göre; düzeni aynı.
  Bilgisayarda 320x640, 390x844 ve 430x932 boyutlarında denendi (taşma yok); gerçek telefonda
  denenmedi. Ekran görüntüleri: `docs/ekran-goruntuleri/duzen-*.png`.
- 15 Kasım 2026 (birleşti #9; `ajans/ayarlar-dil`, `ajans/spider-duzen`'in üstünde): 5. paket, ayarlar
  ve iki dil. Oyun seçimindeki "Ayarlar" açıldı, masada küçük ayar düğmesi; ses, mahalle sesi ve
  titreşim anahtarları (ses paketi gelince), sol el düzeni, sayaçları gizle, her hamlede puanı
  göster, dil (Türkçe / English), deste (sade). Dil anında değişir, ayarlar saklanır. KKM için
  `docs/ekran-goruntuleri/liste.json` ve `src/oyun/ayarlar.json` (geri al hakkı, puan adayı ve
  adayların sayıları; oyun bu dosyadan okur). Bilgisayarda telefon boyutunda denendi; gerçek
  telefonda denenmedi.
- 15 Kasım 2026 (birleşti #10; `ajans/ana-ekran`): 7. paket, ana ekran ve Ben sekmesi (Kemal: "Ana
  ekran ve Ben sekmesiyle devam et"); 4. paketten kaldığı yerden devam ve basit istatistik de geldi.
  Altta üç sekme (Ana ekran · Mücadeleler · Ben); masada sekmeler gizli. Ana ekranda "Yakında"
  kartları (günlük mücadele, kartpostal etkinliği), oyunun adı [Kemal], en iyi puan, "Oyuna devam
  et" ve "Yeni oyun". Yarım el sayfa kapansa da saklanıyor. Ben sekmesinde ödüller (boş), istatistik,
  ayarlar, nasıl oynanır (taslak), yardım, oyun hakkında, gizlilik (yer tutucu). Masadaki dördüncü
  düğme "Ana ekran" oldu. Bilgisayarda telefon boyutunda denendi; gerçek telefonda denenmedi.
  Ekran görüntüleri: `docs/ekran-goruntuleri/ana-*.png`.
- 15 Kasım 2026 (aynı dal, `ajans/ana-ekran`; Kemal: "Çerçeve + içerik ortada toplansın"): bütün
  ekranlarda ortak kenar payı; menü ekranlarında içerik ortada; masa ince çerçeveli tek blok, dikeyde
  ortada, sütunlar uzayınca büyür. Kart boyu değişmedi. 320x640, 390x844 ve 430x932'de denendi
  (taşma yok); gerçek telefonda denenmedi. Ekran görüntüleri: `ana-8-spider-dagitim.png`,
  `ana-9-klasik-dagitim.png`.
- 15 Kasım 2026 (birleşti #12; `ajans/gunluk-mucadele`): 8. paket, günlük mücadele (Kemal: "Günlük
  mücadeleye başla"). Mücadeleler sekmesinde takvim (Pazartesi'den başlar, kazanılan günde yıldız,
  bugün vurgulu, gelecek günler soluk ve kilitli, önceki aylara ok), altta seçili günün oyunu,
  zorluğu ve "Oyna". Ana ekrandaki "Günlük mücadele" kartı açıldı (bugünün tarihi ve "Oyna";
  kazanıldıysa yıldız). Masada üst satırda günün tarihi işareti; kazanınca oyun sonunda "Günün
  yıldızı". Ayın bütün günleri yıldızlanınca Ben → Ödüller → Aylık ödüller'de yer tutucu rozet
  (görsel Kemal'de). Bilgisayarda telefon boyutunda denendi; gerçek telefonda denenmedi. Ekran
  görüntüleri: `docs/ekran-goruntuleri/gunluk-*.png`. Bundan sonraki iş: 4. paketten kalan
  kendiliğinden bitirme, sonra 9. paket (kartpostal etkinliği).
- 15 Kasım 2026 (aynı dal, `ajans/ana-ekran`; Kemal: "İnce kenar, masa ekranı doldursun", örnek
  ekran için "Bu uygun işte"): çerçeve kalktı, kenar payı inceldi (8-12 piksel); masa ekranın tamamını
  kaplar, kartlar ekran enini doldurur, kapalı kartlar sık; bilgi satırı iki satır ve büyük yazı;
  düğmeler başparmak boyunda. 320x640, 390x844 ve 430x932'de denendi (taşma yok); gerçek telefonda
  denenmedi. Ekran görüntüleri: `ana-*.png` yenilendi.
- 15 Kasım 2026 (birleşti #11; `ajans/ust-alt-pay`; Kemal: "Altlı üstlü birer kart boyu kadar artırır mısın
  sayfa kenarını"): iki masada bilgi satırının üstüne ve düğmelerin altına birer kart boyu boşluk
  (Spider ve klasikte kendi kart boyu). Kart eni ve boyu, yan paylar değişmedi; kartların alanı bu pay
  kadar kısaldı, uzun Spider sütunu yine alt şeride değmez. Menü ekranları değişmedi. 320x640,
  390x844 ve 430x932'de denendi (taşma yok); gerçek telefonda denenmedi. Ekran görüntüleri:
  `pay-*.png`.
- 15 Kasım 2026 (birleşti #13; `ajans/telefon-yorumlari-1`; Kemal telefonda denedi, beş yorum): (1) karta
  çift dokununca gidebileceği yere kısa bir kaymayla gider (klasikte önce temel, yoksa uygun sütun;
  Spider'da önce aynı takımın bir büyüğü, sonra başka takımın bir büyüğü, en son boş sütun); yer
  yoksa kart sallanır; hamle sayılır, geri alınır. (2) Yeni elde kartlar desteden teker teker uçarak
  dağılır, Spider'da "Dağıt"taki on kart da; dağıtım sürerken masaya dokununca hemen biter; kaldığı
  yerden açılan elde hareket yok. (3) O an hiçbir yere oynanamayan açık kartlar biraz koyu; Ayarlar'da
  "Oynanamayan kartları koyulaştır" (varsayılan açık). (4) Spider'da tamamlanan sıra astan papaza teker
  teker "Tamamlanan diziler"e akar. (5) Takvim en çok Ocak 2026'ya kadar geri gider. Süreler ayar
  dosyasında (`src/oyun/ayarlar.json` → hareket; öneri, Kemal ayarlar). Telefonda "hareketi azalt"
  açıksa hareketler atlanır. Bilgisayarda telefon boyutunda (390x844) denendi; gerçek telefonda
  denenmedi. Ekran görüntüleri: `docs/ekran-goruntuleri/yorum-*.png`.
- 15 Kasım 2026 (birleşti #14; `ajans/kendiliginden-bitirme`; Kemal: sıradaki adım kendiliğinden bitirme):
  4. paketten kalan kendiliğinden bitirme. Klasik solitaire'de bütün kartlar açık, deste ve açılan
  kartlar boşken masanın altında "Bitir" düğmesi çıkar; basınca kartlar en küçükten birer birer
  temellere kayar, el kazanılır (puan, istatistik, günlük yıldız normal). Bitirme tek geri al adımı;
  sürerken masaya dokununca hemen biter. Spider'a konmadı (sonra Kemal: Spider'da "Bitir" olmasın).
  Günlük elde "Yeni el" günün elini baştan dağıtır: Kemal "şu anki kalsın" dedi, belgeye karar
  olarak yazıldı. Bilgisayarda telefon boyutunda (390x844) denendi; gerçek telefonda denenmedi.
  Ekran görüntüleri: `docs/ekran-goruntuleri/bitir-*.png`.
- 15 Kasım 2026 (birleşti #15; `ajans/spider-bitir-karari`): yalnız belge. Kemal: Spider'da "Bitir"
  olmasın, önerilen hâl kalıcı (belge 7, soru 15 kapandı). Oyunda değişen bir şey yok.
- 15 Kasım 2026 (birleşti #16; `ajans/kilitli-deste-kararlari`): yalnız belge. Kemal'in deste kararları:
  12 paket deste (beş mahallenin her biri için ikişer, 2 renk destesi; ikişerli seriler), bir süre
  yalnız arka yüzler (günlük görsel işine de girer), masa ve deste ayrı paketler, web denemesinde
  hepsi açık. Oyunda değişen bir şey yok.
- 15 Kasım 2026 (birleşti #17; `ajans/pul-koleksiyonu-karari`): yalnız belge. Kemal: aylık rozet yerine
  pul koleksiyonu. Her ay bir pul; çeyreğin üç pulu toplanınca büyük bir 4. pul ("3+1"). Her pul
  ayrı tasarlanır, yazısız; Ben → Ödüller'de kart ve ayrı sayfa. Oyunda değişen bir şey yok; kodu
  sonraki pakette (pullar tasarlanınca görseller girer, o zamana kadar yer tutucu).
- 15 Kasım 2026 (birleşti #18; `ajans/pul-koleksiyonu`; Kemal: "başla"): pul koleksiyonu paketi. Ben →
  Ödüller'de "Aylık ödüller" yerine "Pul koleksiyonu" kartı (son üç pul ve kaç pul toplandığı);
  dokununca ayrı sayfa: yıl başına bir bölüm, her çeyrekte üç aylık pul ve yanında büyük 4. pul,
  altında çeyrek ve yıl ("Ocak–Mart 2026"). Pullar kodla çizilmiş yer tutucu: tırtıklı kenar, krem
  zemin, lacivert ince çizgi, yazısız; büyük pul çift çerçeveli. Kazanılmamış pul soluk, gelecek
  aylar kilitli. Takvimde ve oyun sonunda "Bu ayın pulu kazanıldı", çeyrek de tamamsa "Çeyreğin büyük
  pulu kazanıldı". Ayrı kayıt yok: pullar yıldızlı günlerden hesaplanır, eski rozetler kaybolmaz.
  Pul bütün oyunların ortak ödül sistemi olduğu için (Kemal, 15 Kasım) pul kodu oyundan bağımsız
  `src/pul/` klasöründe; görseller `src/pul/pullar.ts`'e tek tek eklenir. Bilgisayarda telefon
  boyutunda (390x844) denendi; gerçek telefonda denenmedi. Ekran görüntüleri:
  `docs/ekran-goruntuleri/pul-*.png`.
- 15 Kasım 2026 gece (birleşti #19, 16 Kasım 2026; `ajans/kemal-notlari-15-11`; Kemal'in gece notları): (1) Oyunun adı
  geldi (Kemal seçti): **Düzada Cards Club**, altındaki tanıtıcı satır "Solitaire · Spider" (İngilizcede
  de aynen). Açılışta, ana ekranda, oyun seçiminde, Ben → Oyun hakkında'da ve tarayıcı sekmesinin
  başlığında bu ad. Açılış ekranı ortada derli toplu; uzun telefonda kart yelpazesi biraz büyür. Depo
  adı `kart-oyunu` çalışma adı olarak kalır. (2) Koyulaştırmada düzeltme (Kemal: "Bir kart en öndeyse
  koyu olmaz"): sütunun en önündeki kart oynanamasa da koyu olmaz; yalnız arkada kalan, oynanamayan
  açık kartlar koyulaşır (Spider ve klasik; klasikte açılanların ve temellerin en üstteki kartı da
  koyu olmaz). Bilgisayarda telefon boyutunda (390x844) denendi; gerçek telefonda denenmedi. Ekran
  görüntüleri: `docs/ekran-goruntuleri/ad-*.png`.
- 16 Kasım 2026 (birleşti #20; `ajans/ben-ust-bosluk`; Kemal: "Yap"): Ben sekmesinde ve bütün alt
  sayfalarında (Pul koleksiyonu, İstatistik, Nasıl oynanır, Yardım, Oyun hakkında, Gizlilik) içerik
  artık ekranın ortasına inmiyor; başlığın hemen altından başlıyor, üstte boşluk kalmıyor. Ayarlar
  zaten ekranın üstüne açılan kutu, değişmedi. Ana ekran, Mücadeleler, oyun seçimi ve masa
  değişmedi. Bilgisayarda iPhone 13 boyutunda denendi; gerçek telefonda denenmedi. Ekran
  görüntüleri: `docs/ekran/ben-ust-bosluk/` (önce-sonra). Bu iş bitti.
- 16 Kasım 2026 (birleşti #21; `ajans/mucadeleler-ust-bosluk`; Kemal onayladı): aynı düzeltme Mücadeleler
  sekmesine ve oyun seçimine. İçerik artık ekranın ortasına inmiyor; başlığın hemen altından
  başlıyor, kalan boşluk altta. Kural genelleşti: menü ekranları arasında yalnız Ana ekran ortalı
  kalıyor. Ana ekran ve masa değişmedi. Fark içeriğin ekrandan kısa kaldığı uzun ekranlarda görünür
  (bilgisayarda iPad Mini boyutunda denendi); iPhone 13 boyutunda içerik ekrandan uzun olduğu için
  görüntü önce ve sonra aynı. Gerçek telefonda denenmedi. Ekran görüntüleri:
  `docs/ekran/mucadeleler-ust-bosluk/` (önce-sonra).
- 16 Kasım 2026 (birleşti #22; `ajans/puan-a`; Kemal kararı): puan formülü kesinleşti, **a · çarpanlı
  taban (aşama çarpanlı)**. b ve c adayları ve adresle aday denemesi kalktı; adres sonundaki
  `?puan=` artık bir şey yapmaz. Ekranda değişen yok: puan zaten a ile hesaplanıyordu. Deneme
  günlerinde a ile toplanan seri ve en iyi puan korunur; b ve c ile toplananlar okunmaz. Sayılar
  (2000 taban, hamle başı 2, dakikada 30, en az 200) deneme varsayılanı, Kemal onaylamadı; KKM →
  Oyunlar → Ayarlar'da "Puan · a · çarpanlı taban" bölümünde. Bilgisayarda iPhone 13 boyutunda
  denendi; gerçek telefonda denenmedi. Ekran görüntüsü: `docs/ekran/puan-a/` (sonra).
- 24 Kasım 2026 (birleşti #23; `ajans/surek-deste-arkalari`; Kemal: "iki desteyi otomatik ata, farklı
  renklerde aynı desende olsun"): 14. paketin ilk adımı, Sürek Kulübü destesinin arka yüzü. Desen
  ince dikey şerit, ortada krem oval içinde siyah Kangal; iki set iki renkte (klasik iskambildeki iki
  deste gibi): 1. set lacivert-kiremit, 2. set ege-kırmızı. Spider iki desteyle oynandığı için kapalı
  kartlar iki setten karışık gelir (ilk dört dizi 1. set, son dört dizi 2. set); klasik solitaire tek
  deste, hep 1. set. Ayarlar → Deste'de "Sürek Kulübü destesi" (varsayılan) ve "Sade deste" (eski düz
  kiremit arka yüz) seçilir. Ön yüzler iki destede de şimdilik sade. Daha önce saklanan "sade"
  seçimi seçim sayılmadı (tek seçenekti); herkes Sürek destesiyle açar. Bilgisayarda iPhone 13
  boyutunda denendi; gerçek telefonda denenmedi. Ekran görüntüleri: `docs/ekran-goruntuleri/surek-*.png`.
- 26 Kasım 2026 (birleşti #24; `ajans/spider-gri-kural`; Kemal: "Sıralı dizideyse gri olmasın"): Spider'da
  gri kural değişti. Aynı takımdan, birer birer küçülerek giden dizinin her kartı açık renkte kalır,
  o an gidecek yeri olmasa da (ör. K-Q-J-10♠'nin dördü de açık). Yalnız sırayı bozan bir kartın
  altında kalıp taşınamayan açık kartlar gri (ör. 7♠ üstünde 6♥ varsa 7♠ gri). En öndeki kart yine
  hiç griye dönmez; klasik solitaire değişmedi. Bilgisayarda 390x844 boyutunda denendi; gerçek
  telefonda denenmedi. Ekran görüntüsü: `docs/ekran-goruntuleri/gri-1-spider-sirali-dizi.png`.
  Aynı dalda (Kemal, 26 Kasım) Ayarlar'daki açıklama: "Sırası bozulan dizinin altında kalan kartlar
  biraz koyu görünür" (İngilizcesi de).
- 26 Kasım 2026 (birleşti #26; `ajans/ayar-aciklamasi`; Kemal: "Klasik eski kurala dönsün"): yalnız
  Ayarlar'daki açıklama yazısı değişti, iki oyunu da anlatıyor: "Spider'da sırası bozulan dizinin
  altındaki, klasik solitaire'de hiçbir yere gidemeyen kartlar koyu" (İngilizcesi de; telefon
  boyutunda iki satıra sığsın diye kısaldı). Klasikte koyulaştırma eski kuralda kalır; oyunda başka bir şey değişmedi. Ekran görüntüsü:
  `docs/ekran-goruntuleri/aciklama-1-ayarlar.png`.
- 1 Aralık 2026 (birleşti #27, 30 Kasım 2026; `ajans/uygulama-ikonu`; Kemal 30 Kasım: "uygun görünüyor, kullanabiliriz"): uygulama
  ikonu. Tarayıcı sekmesinde ve telefonda "Ana ekrana ekle"de Kemal'in onayladığı yeşil çuha ikonu görünür
  (`public/ikon/`, `public/manifest.webmanifest`). Görsele dokunulmadı, yalnız boyutlandırıldı; iPhone
  boyunda köşeler kenar rengiyle dolu. Oyunda başka bir şey değişmedi.
- 30 Kasım 2026 (birleşti #28; `ajans/deneme-kupa-papazi`; Kemal onayladı): 16 Kasım'da `?deneme=klasik-kazan`
  elinde kupa papazının yerinde maça göründüğü şüphesi denetlendi. Hata yok: ne deneme elinin verisinde
  ne kart çiziminde. Temel yığınlar soldan maça, kupa, karo, sinek; kupa yığını kızda (Q♥) durur, kupa
  papazı (K♥) 1. sütundadır; soldaki ilk yığının K♠ olması doğru. Bütün deneme ellerindeki (klasik ve
  Spider) her açık kartın köşe ve orta simgesi, rengi tek tek denetlendi, yanlış yok. Ekranda bir şey
  değişmedi; bu eşleme ve deneme eli bozulmasın diye test eklendi (`testler/kart.test.ts`). Bilgisayarda
  390x844 boyutunda denendi; gerçek telefonda denenmedi. Ekran görüntüleri:
  `docs/ekran-goruntuleri/deneme-papaz-*.png`.
- Sırada: 9. paket (kartpostal etkinliği); pul görselleri tasarlandıkça tek tek.
- 1 Aralık 2026 (birleşti #35; `ajans/pul-gorunum-animasyon`; Kemal: "pul deseni gidiyor pullarda"):
  kazanılmamış pulda tırtıklı kenar ve kâğıt artık her durumda tam ve net; soluk olan yalnız resim:
  neredeyse tek renk, çok düşük kontrastlı, hafif bulanık bir siluet (ne olduğu anlaşılmaz). Görseli
  olmayan kazanılmamış pul da aynı kâğıtla, içi düz siluet renginde. Pul kazanılınca onu ilk gösteren
  ekranda (Mücadeleler'deki ayın pulu ya da Pul koleksiyonu) bir kez, yaklaşık 1 saniyelik sakin açılış:
  soluktan renkliye geçer, hafifçe büyüyüp yerine oturur; ses yok; telefonda "hareketi azalt" açıksa
  yalnız yumuşak geçiş. Tekrar açılışta oynamaz; güncellemeden önce kazanılmış pullarda oynamaz.
  Aynı görünüm ve açılış DK Lite ve Dondurmacı Kızlar'da da. Bilgisayarda 390x844 ve 360x640
  boyutunda denendi; gerçek telefonda denenmedi. Ekran görüntüleri: `docs/ekran-goruntuleri/pa-*.png`.
- 1 Aralık 2026 (birleşti #32; `ajans/ana-ekran-ust-bosluk`; Kemal: ana ekranın üstünde boşluk var): Ana
  ekranın üstündeki boşluk kalktı. Ekran dikeyde ortalandığı için içerik kısa kalınca üstte (390x844'te
  yaklaşık 85 piksel) boşluk açılıyordu; artık kartlar üstten, telefonun çentik payının hemen altından
  başlıyor, kalan boşluk altta (Mücadeleler ve Ben gibi). Açılışa Sürek Kulübü izi konmayacak (Kemal);
  belgedeki soru kapandı. Bilgisayarda 390x844 ve 360x640 boyutunda denendi; gerçek telefonda
  denenmedi. Ekran görüntüleri: `docs/ekran-goruntuleri/bosluk-*.png`.
- 1 Aralık 2026 (birleşti #33; `ajans/takvim-ana-ekran`; Kemal, referans karşılaştırmasında soru 1–7 önerilen):
  Mücadeleler'de takvimin başında ayın pulu (ay tamamlanmadıysa soluk), yuvarlak günler (kazanılan gün
  krem daire içinde kiremit yıldız, bugün kiremit dolu daire), altta oyun ve zorluk tek satır ve tam
  genişlik "Oyna". Ana ekranda kartlara küçük simge, en iyi puan kutusuz, düğmeler başparmak hizasında;
  yarım el yoksa yalnız kiremit "Yeni oyun", varsa kiremit "Oyuna devam et" ve çerçeveli "Yeni oyun".
  Pul koleksiyonunda pulların altında ay adı, süren ayda ilerleme çizgisi. Kartpostal etkinliği ekranı
  (8. soru) bu işte yok. Bilgisayarda 390x844 ve 360x640 boyutunda denendi; gerçek telefonda
  denenmedi. Ekran görüntüleri: `docs/ekran-goruntuleri/ta-*.png`.
- 1 Aralık 2026 (birleşti #31; `ajans/gunluk-mucadele-takvim`; Kemal): ana ekrandaki "Günlük mücadele"
  kartına ya da üstündeki "Oyna"ya dokununca oyun doğrudan açılmıyor; Mücadeleler sekmesindeki
  takvim bugün seçili açılıyor, el oradan "Oyna" ile başlıyor (DK Lite'taki "Günlük Bölüm" gibi).
  Takvim ekranının kendisi değişmedi. Kemal'in daha önce gönderdiği takvim referans görüntüleri
  depoda bulunamadı (belge 8: örnek oyunun görseli depoya girmez). Bilgisayarda 390x844 boyutunda
  denendi; gerçek telefonda denenmedi. Ekran görüntüleri: `docs/ekran-goruntuleri/takvim-*.png`.
- 1 Aralık 2026 (birleşti #34; `ajans/masa-puan-ozellestirme`; Kemal, referans karşılaştırmasında soru 9 ve 10
  önerilen): masanın üstünde puan ortada büyük, altında süre, hamle ve aşama, sağda küçük "En iyi".
  Yeni Özelleştirme sayfası (Masa · Kartın önü · Kartın arkası; önizlemeli ızgara, seçilene işaret):
  masadaki küçük düğmeden, Ben'den ve Ayarlar'daki "Deste" satırından açılır. Deste seçimi Ayarlar'dan
  buraya taşındı. Yalnız oyunda olan seçenekler; seçenekler ileride kilitli olabilecek biçimde (bugün
  hepsi açık). Paketler bu sayfada "Yakında". Bilgisayarda 390x844 ve 360x640 boyutunda denendi; gerçek
  telefonda denenmedi. Ekran görüntüleri: `docs/ekran-goruntuleri/oz-*.png`.
- 1 Aralık 2026 (birleşti #29; `ajans/onayli-pullar`; Kemal: "pulları oyunlara taşıma hemen başlasın"):
  Kemal'in onayladığı 12 pul oyuna girdi (2026 Ocak–Mart ve büyük pulu; 2026 Ekim–Aralık ve büyük
  pulu; 2027 Ocak–Mart ve büyük pulu). Kazanılmış pul kendi resmiyle, dişli kenarı resmin içinde;
  kazanılmamış pul soluk yer tutucu, gelecek ay kilitli (kural değişmedi). Henüz çizilmemiş ya da
  onaylanmamış ayların pulu kazanılınca yer tutucu çerçeve görünür. Bilgisayarda telefon boyutunda
  denendi; gerçek telefonda denenmedi. Ekran görüntüleri: `docs/ekran-goruntuleri/pul-3-*.png`.
- 1 Aralık 2026 (birleşti #30; `ajans/yer-tutucular`; Kemal: ekrana "[YER TUTUCU: …]" yazıları çıkıyor):
  ekranlardaki yer tutucu yazılar kalktı. Düz metin olanlar yazıldı (Türkçe ve İngilizce): oyun
  seçimindeki iki oyunun kısa anlatımı (standart kurallar), eli bırakma sorusu, geri alma hakları
  bitince çıkan kutudaki satır ("deneme sürümünde reklam yok"), Kartpostal koleksiyonunun "Henüz boş"u,
  Ben → Yardım, Oyun hakkında (yalnız olgu), Gizlilik (yalnız gerçek olan). Açılıştaki "Sürek
  Kulübü izi" bir işaret olduğu için yazılmadı; karar gelene kadar ekrandan kalktı (adaylar Kemal'de).
  Kullanılmayan "kartpostal etkinliği" yer tutucusu silindi (etkinliğin adı ana ekranda zaten var).
  Derleme artık iki dil dosyasında yer tutucu kalırsa uyarı yazar (durdurmaz); testi de var.
  Bilgisayarda 390x844 boyutunda denendi; gerçek telefonda denenmedi. Ekran görüntüleri:
  `docs/ekran-goruntuleri/yt-*.png`.
- 1 Aralık 2026 (birleşti #36; `ajans/kulup-etkinligi`; Kemal'in 8 cevabı ve süre kuralı): 9. paket, **Kulüp
  etkinliği** (kartpostal etkinliğinin yerine; belge 8.2). Ana ekrandaki ve Mücadeleler'deki "Yakında"
  kartı Kulüp etkinliği kartı oldu (kalan gün, açılan kare x/20, "Oyna"); dokununca etkinlik ekranı:
  yana kaydırılan kartlar (bitmiş etkinlik "Kullan", süren etkinlik 4×5 kilitli renkli kare, süresi
  bitmiş etkinlik iki kat bedelle, sıradaki kilitli), kare seçilince zorluk, oyun ve "Oyna", (i) "Nasıl
  çalışır". Kazanılan el kare açar; ızgara bitince kart arkası Özelleştirme'de açılır, Ben → Ödüller →
  "Kart arkaları"nda görünür, sıradaki etkinlik hemen başlar. Süresi biten etkinlik süresiz oynanır,
  kalan her kare iki el (kare ikiye bölünür). Kart arkaları yer tutucu kod çizimi
  (görseller İllüstratör ve Kemal'de). DENEME: ilk etkinlik oyunun ilk açılışında başlar; kare dağılımı;
  destelerin sırası. Bilgisayarda 390x844 ve 360x640
  boyutunda denendi; gerçek telefonda denenmedi. Ekran görüntüleri: `docs/ekran-goruntuleri/etk-*.png`.
- 1 Aralık 2026 (birleşti #37; `ajans/etkinlik-duzeltme`; Kemal'in iki düzeltmesi ve A seçimi): kare dağılımı
  ızgaraya uydu: 10 kolay, 6 orta, 4 zor = 20 (DENEME; eskiden 8 + 4 + 12 = 24 yazıyordu); toplam 20
  değilse test düşer. Zorluk Kemal'in seçtiği gibi: klasik 3 kart ortadan zora geçti (orta yalnız
  Spider 2 renk); kare seçiminde ve (i) "Nasıl çalışır"daki renk listesinde oyun karşılığı yazar. İki
  kat gösterimi A kesinleşti. Gerçek telefonda denenmedi.
- 5 Aralık 2026 (birleşti #39; `ajans/kart-acilisi-otomatik-coz`; Kemal'in dört isteği): (1) **Kart açılışı:** kapalı
  kart açılırken artık pat diye değil, kendi ekseninde dönerek açılır (önce arka yüz yana döner, sonra ön yüz
  gelir; 0,3 saniye, DENEME). Spider'da ve klasikte üstteki kart kalkınca, klasikte desteden çekilince de.
  Telefonda "hareketi azalt" açıksa dönmez, yumuşakça belirir. (2) **Otomatik çöz:** klasik solitaire'deki
  "Bitir" düğmesi "Otomatik çöz" oldu; bütün kartlar açık, deste ve açılanlar boşken çıkar (bu durumda el her
  zaman kazanılır; düğme yalnız çözüm gerçekten bitiyorsa görünür). Basınca kartlar biraz daha ağır, izlenir
  hızda (iki kart arası 0,09 saniye, DENEME) temellere gider; puan, istatistik, günlük yıldız normal kazanç
  gibi. Spider'a konmadı (orada çözüm kesin değil; Kemal'e soru, belge 7 soru 16). (3) **Masa rengi:** daha
  önce seçim yoktu. Ayarlar → Masa'da renk örnekleri ve Özelleştirme → Masa'da dört renk: lacivert
  (varsayılan), ikonun çuha yeşili, Derin Çam Yeşili, Şehir Grisi (marka kiti); ad yok, telefonda saklanır.
  (4) **Puan şeridi:** süre, hamle, aşama puanın altında kendi satırında, aralarında geniş boşluk; "En iyi"
  puan hizasında sağda, artık sayaçlara sıkışmıyor. Bilgisayarda 390x844 ve 360x640 boyutunda denendi;
  gerçek telefonda denenmedi. Ekran görüntüleri: `docs/ekran-goruntuleri/kac-*`, `coz-*`, `masarenk-*`,
  `skor-*`.
- 5 Aralık 2026 (öneri; `ajans/otomatik-coz-spider`; Kemal'in iki cevabı): (1) **Spider'da Otomatik çöz**
  (soru 16, Kemal: "Hayır, çözüm kesine yakınsa konsun"): deste bitmiş ve bütün kartlar açıkken oyun o masada
  kazanan bir hamle dizisi arar; bulursa masanın altında "Otomatik çöz" düğmesi çıkar, basınca bulunan dizi
  izlenir hızda oynanır (iki hamle arası 0,09 saniye; tamamlanan sıra akarken bekler) ve el kazanılır.
  Bulamazsa ya da arama sınırı dolarsa düğme çıkmaz. Arama sınırlı, telefon donmasın diye: en çok 5000 masa
  durumu ve en çok 0,15 saniye (ikisi de DENEME, ayar dosyası `otomatikCoz`). Bilgisayarda 2-4 dizi kalmış
  masaların çoğunda bulur; 6 dizi kalmış karışık masalarda çoğu zaman bulamaz (düğme çıkmaz). 15 Kasım'daki
  "Spider'da Bitir olmasın" kararı bununla değişti. (2) **Klasik 1 kart çekmede erken çıkar** (soru 17, Kemal:
  "Evet, erken çıksın"): sütunlardaki bütün kartlar açık olduğu anda, deste ve açılan kartlar dolu olsa da
  düğme çıkar; basınca desteyi de kendisi çeker, kartlar birer birer temele gider (ekranda kart başına bir
  adım; çekmeler de hamle sayılır). 3 kart çekmede eski koşul kalır (deste ve açılanlar bitince). Testler:
  bulunan Spider çözümü oynanınca el kazanılır (elle kurulmuş masa ve 100'ü aşkın rastgele masa), çözümü
  olmayan kilitli masada ve arama sınırı dolunca düğme çıkmaz; 1 kart çekmede deste doluyken rastgele
  masalarda el kazanılır. Deneme yolları (yalnız geliştirmede): `?deneme=coz`, `?deneme=klasik-coz1`.
  Bilgisayarda 390x844 boyutunda denendi; gerçek telefonda denenmedi. Ekran görüntüleri:
  `docs/ekran-goruntuleri/cozs-*`.
- Sırada: 10. paket (kart arkası görselleri; Kemal'in onayıyla tek tek).

## Paketler

### 0. Depo ve iskelet · bitti (PR #1)

- Depo açıldı (Kemal, 15 Kasım; `kart-oyunu` geçici çalışma adı). İskelet: Vite + React +
  TypeScript, 2B, dikey. `CLAUDE.md`, tasarım belgesi (taslak), bu yol haritası,
  `docs/lisanslar.md`, `src/metinler/tr.json` ve `en.json`. Deneme bağlantısı GitHub Pages'te
  (https://hkemal94.github.io/kart-oyunu/; ilk sefer için Kemal'in Pages ayarı gerekiyor).
- Ekranda: açılış ekranı, oyun seçimi (Spider açık, klasik solitaire "yakında"; ayarlar,
  istatistik, paketler "yakında"). Yazılar yer tutucu.

### 1. Kart ve masa (yer tutucu deste) · bitti (PR #1)

- Kartlar kodla çizilir: köşede büyük değer ve takım simgesi, kırmızı ve siyah; arka yüz düz
  kiremit (yer tutucu). Dikey ekrana göre düz lacivert masa (kulüp evi görseli 11. pakette).
- Spider dağıtımı (on sütun, ilk dördüne altışar, kalanlara beşer; 50 kart destede). Karta
  dokun, sonra sütuna dokun; ya da sürükle. Uzun sütun alana sığsın diye sıkışır.
- Kural kontrolü yok: her açık kart her sütuna gider; sütunda en üstte kalan kapalı kart açılır.

### 2. Spider (Kemal, 15 Kasım: önce Spider) · bitti (PR #3)

- Standart kurallar (belge 1.2), 1 / 2 / 4 renk, iki deste. Doğru diziyi taşıma, tamamlanan
  dizinin masadan kalkması, kazanma, oyun sonu ekranı (yeni el, oyun seçimi).
- Yapılan: kurallar `src/kart/spider.ts`'te, ekrandan ayrı; testleri `testler/spider.test.ts`
  (`npm test`, yeni paket yok). Bir kart bir büyük kartın üstüne (renk fark etmez); birlikte
  taşınan dizi aynı takımdan, sıralı ve açık; boş sütuna her kart ya da dizi. Kurala uymayan
  taşımada kart yumuşakça yerine döner ve hafifçe sallanır. Papazdan asa aynı takım dizisi
  kendiliğinden "Tamamlanan diziler"e gider; en üstte kalan kapalı kart açılır. Boş sütun varken
  "Dağıt"a dokununca kısa uyarı (13 Aralık'ta kalktı: boş sütun varken de dağıtılır). Üstte ince satır: süre ve hamle (taşıma ve dağıtma birer hamle).
  Sekiz dizide oyun sonu: süre, hamle, "Yeni el", "Oyun seçimi". Ekran görüntüleri:
  `docs/ekran-goruntuleri/spider-*.png`.
- Bu pakette yok: geri al ve ipucu (4. paket), puan (6. paket), kazanmadan bırakınca "yeniden
  dene" (oyun sonu kutusu yalnız kazanınca çıkıyor; kaybetme ekranı 4. pakette geri al ile
  birlikte düşünülür, öneri).
- Dikey ekranda on sütun: köşe okunurluğu burada denenir; sonuç deste görsellerine kural olarak
  gider (Merch Tasarımcısı'na not). Kemal küçük telefonda dener.
- Neye bağlı: 1. paket.

### 3. Klasik solitaire · bitti (`ajans/klasik-solitaire`; birleşti #6, 15 Kasım 2026)

- Standart kurallar (belge 1.1), 1 ve 3 kart çekme, kazanma, oyun sonu ekranı. Oyun seçiminde
  ikinci kart açılır.
- Yapılan: kurallar `src/kart/klondike.ts`'te, ekrandan ayrı; testleri `testler/klondike.test.ts`
  (dağıtım, ters renk dizme, boş sütuna papaz, temel, deste dönüşü, kazanma, geri al, ipucu).
  Spider ile ortak parçalar (karıştırma, geri al) `src/kart/ortak.ts`'te; iki masanın ortak
  ekran parçaları (süre, alt şerit, "reklam yerine" kutusu, oyun sonu) `src/ekranlar/masaOrtak.tsx`'te.
  Spider testleri değişmeden geçiyor.
- Ekranda: tek deste, yedi sütun (1'den 7'ye, üstteki açık). Üstte dört temel yığın (her yığın
  bir takımın; içinde soluk takım simgesi), açılan kartlar (3 kart çekmede son üçü yan yana) ve
  deste. Desteye dokununca kart açılır; deste bitince yerinde dönüş simgesi çıkar, dokununca
  açılanlar destenin altına döner (sınırsız; sınır Kemal'e soru). Bir küçük ve ters renk dizilir;
  açık sıralı dizi birlikte taşınır; boş sütuna yalnız papaz. Temelden sütuna geri almak serbest.
  Kart dokunarak (karta, sonra gideceği yere) ya da sürükleyerek taşınır; karta çift dokununca
  uygun temel yığına gider (telefon yorumlarıyla: temele gidemiyorsa uygun bir sütuna). Kurala uymayan taşımada kart yerine döner ve sallanır. 52 kart
  temelde olunca oyun sonu: süre, hamle, "Yeni el", "Oyun seçimi".
- Geri al ve ipucu Spider'daki gibi; geri al hakkı aynı yerden (`src/kart/geriAlHakki.ts`,
  `?geriAlHak=`). İpucu sırası (öneri): temele giden, kapalı kartı açan, öbürleri; hamle yoksa
  deste parlar.
- Deneme yolları (yalnız geliştirmede): `?deneme=klasik-kazan` (papaza çift dokununca oyun biter),
  `?deneme=klasik-orta` (3 kart çekme, oyun ortası).
- Ekran görüntüleri: `docs/ekran-goruntuleri/klondike-*.png`.
- Bu pakette yok: kendiliğinden bitirme (4. paket), puan (6. paket).
- Neye bağlı: 2. paket.

### 4. Yardımcılar · bitti (kendiliğinden bitirme `ajans/kendiliginden-bitirme`; birleşti #14, 15 Kasım 2026)

- Geri al, ipucu, kendiliğinden bitirme, kaldığı yerden devam (telefonun tarayıcısında saklanır),
  süre ve hamle sayacı, basit istatistik. Alt şeritte geri al, ipucu, yeni el, menü; üstte ince
  sayaç satırı.
- Geri al sınırlı (Kemal, 15 Kasım soru turu): her elde birkaç ücretsiz hak, fazlası telefon
  uygulamasında reklamla. Hak sayısı [Kemal], web denemesinde seçecek.
- İpucu web'de reklamsız çalışır (Kemal, 15 Kasım); reklamla alınması telefon adımında.
- **Geri al · bitti (Spider).** Son hamleyi geri getirir: taşıma, dağıtma, kendiliğinden açılan
  kart, kalkan dizi. Geri almak bir hamle sayılır (Kemal, 15 Kasım soru turu). Yeni elde geçmiş
  sıfırlanır.
- **Geri al hakkı · bitti (Spider; Kemal, 15 Kasım soru turu).** Düğmenin yanında kalan hak
  yazar. Haklar bitince geri al'a basınca kısa kutu çıkar: "[YER TUTUCU: burada reklam olacak]"
  ve "Bir hak al"; dokununca bir hak gelir (telefon uygulamasındaki reklam akışının denemesi).
  Yeni elde haklar baştan başlar. Hak sayısı kodda tek yerde (`src/kart/geriAlHakki.ts`); oradaki
  sayı yalnız deneme varsayılanı, Kemal seçecek. Deneme için adres sonuna `?geriAlHak=5` gibi
  yazılır. Reklamın takılacağı yer `src/reklam/geriAlHakki.ts` (ipucununkiyle aynı biçimde).
  Ekran görüntüsü: `docs/ekran-goruntuleri/yardim-3-hak-bitti.png`.
- **İpucu · bitti (Spider).** Bir hamleyi kısa süre parlatır (taşınacak kart ya da dizi ve
  gideceği sütun). Sıra (Kemal, 15 Kasım soru turu): diziyi tamamlayan, aynı takıma konan, kapalı
  kartı açan, öbürleri; bir şey
  kazandırmayan hamle önerilmez. Arka arkaya basınca sıradaki ipucu gelir. Hamle yoksa "Dağıt"
  parlar; o da yoksa kısa uyarı. Reklamın takılacağı yer ayrıldı (`src/reklam/ipucuHakki.ts`);
  web'de hep serbest. Kurallar `src/kart/spider.ts`'te, testleri `testler/yardimcilar.test.ts`.
  Ekran görüntüleri: `docs/ekran-goruntuleri/yardim-*.png`.
- Alt şerit: Geri al, İpucu, Yeni el, Ana ekran (tek satır; 7. pakette "Oyun seçimi" yerine "Ana ekran").
- **Klasik solitaire için geri al ve ipucu · bitti** (3. paketle, `ajans/klasik-solitaire`).
- **Kaldığı yerden devam · bitti** (7. paketle, `ajans/ana-ekran`). En az bir hamle yapılmış el
  telefonun tarayıcısında saklanır (her hamlede, uygulamadan çıkınca, masadan çıkınca); ana ekrandaki
  "Oyuna devam et" açar. Spider ve klasik solitaire. Süre ve kalan geri al hakkı sürer; geri al
  geçmişi saklanmaz (öneri). Kurallar `src/oyun/yarimEl.ts`, testleri `testler/devam.test.ts`.
- **Basit istatistik · bitti** (7. paketle). Oyun ve zorluk başına oynanan, kazanılan, en iyi süre;
  Ben sekmesinde. `src/oyun/istatistik.ts`, testleri `testler/istatistik.test.ts`.
- **Kendiliğinden bitirme · bitti (klasik solitaire; `ajans/kendiliginden-bitirme`).** Bütün
  kartlar açık, deste ve açılan kartlar boşken masanın altında "Bitir" düğmesi; oyun kendisi
  başlatmaz. Basınca kartlar en küçükten birer birer temellere kayar (akan sıra hızı, ayar
  dosyasındaki "hareket"); sürerken masaya dokununca hemen biter; telefonda "hareketi azalt" açıksa
  kartlar hemen yerinde. Her kart bir hamle (elle bitirmekle aynı puan); puan, istatistik ve günlük
  yıldız normal kazanç gibi. Tek geri al adımı. Kurallar `src/kart/klondike.ts`, testleri
  `testler/bitirme.test.ts`. Deneme yolu (yalnız geliştirmede): `?deneme=klasik-bitir`. Spider'da
  yok: tam diziler zaten kendiliğinden kalkıyor; Kemal 15 Kasım: Spider'da "Bitir" olmasın
  (belge 7, soru 15 kapandı). 5 Aralık (öneri, `ajans/kart-acilisi-otomatik-coz`): adı "Otomatik çöz",
  iki kart arası kendi süresiyle (`hareket → cozum`, DENEME). 5 Aralık (öneri, `ajans/otomatik-coz-spider`):
  Spider'a da geldi, yalnız oyun çözümü bulursa (Kemal: "çözüm kesine yakınsa konsun"; soru 16 kapandı;
  `src/kart/spiderCoz.ts`, testleri `testler/spiderCoz.test.ts`, arama sınırı `otomatikCoz`, DENEME);
  klasik 1 kart çekmede sütunlar açılınca deste doluyken de çıkar (soru 17 kapandı).
- **Bekliyor:** oyun sonu ekranında istatistik (öneri). Süre ve hamle sayacı
  2. pakette geldi; ayardan kapatma 5. pakette.
- Neye bağlı: 2. ve 3. paket.

### 5. Ayarlar ve iki dil · bitti (`ajans/ayarlar-dil`; birleşti #9, 15 Kasım 2026)

- Ayarlar ekranı (ses ve mahalle sesi ayrı, dil, sol el düzeni, sayaçları gizle, deste seçimi).
  Dil seçimi ekrandan (şimdilik telefonun diline göre). Sade destenin dört renkli hâli (öneri).
  Kart köşesindeki harflerin dile göre değişmesi açık soru. Titreşim ve "her hamlede puanı göster"
  (Kemal, 15 Kasım; puan 6. pakette gelince çalışır).
- Yapılan: ayarlar ekranı `src/ekranlar/Ayarlar.tsx`; ayarların saklanması ve açılış dili
  `src/oyun/oyuncuAyarlari.ts`; testleri `testler/ayarlar.test.ts` (saklama, bozuk kayıt, dil
  değişimi, iki dil dosyasının aynı anahtarları). Oyun seçimindeki "Ayarlar" ve masanın üst
  satırındaki küçük düğme açar; kapanınca el sürer. Ses, mahalle sesi, titreşim: anahtar duruyor,
  "Ses paketi gelince" yazıyor (12. paket). Sol el: alt şeritteki düğmeler ve deste yer değiştirir;
  klasik solitaire'de üst sıra ayna gibi. Sayaçları gizle: süre ve hamle görünmez. Puanı göster
  kapalıysa puan ve aşama görünmez. Dil: Türkçe / English, anında bütün ekran. Deste: yalnız sade
  deste. Ekran görüntüleri: `docs/ekran-goruntuleri/ayar-*.png`.
- KKM için (Kemal, 15 Kasım): `docs/ekran-goruntuleri/liste.json` (KKM'nin Ekran görüntüleri
  sekmesi) ve `src/oyun/ayarlar.json` (KKM'nin Ayarlar sekmesi: geri al hakkı, puan sayıları).
  Oyun bu sayıları dosyadan okur; `?geriAlHak=` deneme için çalışır (`?puan=` 16 Kasım'da kalktı).
- Bu pakette yok: sade destenin dört renkli hâli (öneri; deste seçimine ikinci seçenek olarak
  sonra), kart köşesindeki harflerin dile göre değişmesi (Kemal'e soru; şimdilik iki dilde A, J,
  Q, K), seslerin kendisi (12. paket).

### 6. Puan ve en iyi puan (Kemal, 15 Kasım; örnek oyun) · bitti (formül a, Kemal 16 Kasım; `ajans/puan` birleşti #7, 15 Kasım 2026; `ajans/puan-a` birleşti #22, 16 Kasım 2026)

- Süre ve hamleye göre çarpanlı puan, "tüm zamanların en iyisi"; oyun sonu ekranında ve ayar açıksa
  masanın bilgi satırında (belge 8.3).
- Formül ve çarpanlar [Kemal]; bu paket yapılırken ajans 2-3 aday getirir, Kemal seçer (Kemal,
  15 Kasım soru turu). En iyi puan oyun ve zorluk başına ayrı; günlük mücadele eli seriye sayılır
  (Kemal, 15 Kasım soru turu).
- Yapılan: kurallar ve formül `src/kart/puan.ts`'te, ekrandan ayrı; testleri `testler/puan.test.ts`.
  Kazanınca elin puanı seriye eklenir, aşama bir artar; eli bırakınca seri sıfırlanır; en iyi
  puan (en yüksek seri puanı) oyun ve zorluk başına ayrı. Seri ve en iyi puan telefonun
  tarayıcısında saklanır, sayfa kapanıp açılınca sürer. Formül: a · çarpanlı taban, aşama çarpanlı
  (Kemal, 16 Kasım; belge 8.3). b ve c adayları ve `?puan=` denemesi 16 Kasım'da kalktı. Sayılar
  deneme varsayılanı, Kemal seçecek.
- Ekranda: üst satırda "Puan" ve "Aşama" (ayarlar gelene kadar hep görünür); oyun sonunda "Bu el",
  "Seri puanı", "Yeni aşama", "Yeni en iyi"; oyun seçiminde "En iyi: …"; eli bırakma sorusu
  ("[YER TUTUCU: eli bırakma sorusu]", Evet / Hayır). Ekran görüntüleri:
  `docs/ekran-goruntuleri/puan-*.png`.
- Bu pakette yok: günlük mücadele (8. paket; puan kodu hazır), kaybetme ekranı (kaybetmenin tanımı
  Kemal'e soru), ayardaki "her hamlede puanı göster" (5. paket).
- Neye bağlı: 4. paket (süre ve hamle sayacı), Kemal'in formül kararı (16 Kasım: a).

### 7. Ana ekran ve Ben sekmesi (Kemal, 15 Kasım; örnek oyun) · bitti (`ajans/ana-ekran`; birleşti #10, 15 Kasım 2026)

- Altta üç sekme: ana ekran, mücadeleler, ben. Ana ekranda üstte günlük mücadele ve etkinlik
  kartları (yer tutucu), ortada oyunun adı (Düzada Cards Club, 15 Kasım gece) ve en iyi puan, altta "devam et" ve "yeni oyun"
  (belge 2).
- Ben sekmesi: ödüller, ayarlar (5. paket buraya taşınır), nasıl oynanır, yardım, oyun hakkında,
  gizlilik; metinler yer tutucu.
- Yapılan: ekranlar `src/ekranlar/AnaEkran.tsx`, `Ben.tsx`, `Sekmeler.tsx`; geçişler
  `src/Uygulama.tsx`. Ana ekran: üstte "Günlük mücadele" ve "Kartpostal etkinliği" (Yakında), ortada
  oyunun adı (Düzada Cards Club) ve en iyi puan (yarım el varsa onun, yoksa son seçilen oyun ve zorluk), altta
  "Oyuna devam et" (yarım el yoksa soluk) ve "Yeni oyun" (oyun seçimine; yarım el varken eli bırakma
  sorusu). Mücadeleler: yer tutucu. Ben: Ödüller (aylık ödüller, kartpostal koleksiyonu; boş),
  İstatistik, Ayarlar, Nasıl oynanır (standart kuralların kısa özeti; taslak, Kemal onaylayacak),
  Yardım, Oyun hakkında, Gizlilik (yer tutucu). Oyun seçimindeki "İstatistik" açıldı, "Paketler"
  yakında. Masada sekmeler gizli; masadaki "Ana ekran" eli bırakmadan çıkar. Son seçilen oyun ve
  zorluk saklanır (`src/oyun/sonSecim.ts`). Bütün yazılar `tr.json` ve `en.json`'da.
- Bu pakette yok: günlük mücadele (8), kartpostal etkinliği (9), ödüllerin içi, Paketler (13),
  yardım, oyun hakkında ve gizlilik metinleri (Kemal'in).
- Neye bağlı: 5. ve 6. paket.

### 8. Günlük mücadele (Kemal, 15 Kasım; örnek oyun) · bitti (ödül görseli Kemal'de; `ajans/gunluk-mucadele`; birleşti #12, 15 Kasım 2026)

- Her gün bir el; kazanınca takvimde o güne yıldız; ay dolunca o ayın pulu, çeyrek dolunca büyük pul (belge 8.1; pul koleksiyonu, `ajans/pul-koleksiyonu`). Takvim
  Mücadeleler sekmesinde.
- Ödülün görseli [Kemal] (örnekteki kupa kopyalanmaz); ajans 18 adaylık bir liste getirdi, Kemal
  seçecek (15 Kasım soru turu 2. set). O zamana kadar yer tutucu.
- Yapılan: kurallar `src/oyun/gunluk.ts`'te, ekrandan ayrı; testleri `testler/gunluk.test.ts`
  (aynı tarih, oyun ve zorlukta aynı dağıtım, başka günde başka dağıtım; yıldızın saklanması;
  geçmiş gün oynanır, gelecek gün kilitli; ay dolunca ödül; takvimin Pazartesi'den başlaması;
  günlük yarım elin normalinden ayrı durması; seri sayımı). Ekranlar `src/ekranlar/Gunluk.tsx`.
- Ekranda: Mücadeleler sekmesinin üstünde ayın adı ve "yıldız/gün sayısı", takvim (kazanılan günde
  yıldız, bugün kiremit çerçeveli, gelecek günler soluk ve dokunulmaz, yarım el kalan günün altı
  çizili), sol okla önceki aylar (sağ ok bu ayda kapalı); ayın bütün günleri yıldızlıysa altında
  "Ay tamamlandı · [YER TUTUCU: ayın ödülü]". Altta seçili günün tarihi, oyun (Spider / Klasik
  solitaire) ve zorluk (1/2/4 renk; 1/3 kart çekme) ve "Oyna" (yarım el varsa "Devam et",
  kazanılmış günde "Yeniden oyna"). Gelecek gün seçilemez. Ana ekranda "Günlük mücadele" kartı:
  bugünün tarihi ve "Oyna"; bugün kazanıldıysa tarihin yanında yıldız ve "Takvim". 1 Aralık'tan beri
  karta dokununca takvim bugün seçili açılır, el oradan oynanır (`ajans/gunluk-mucadele-takvim`). Masada başlığın yanında küçük
  yıldızlı tarih işareti. Kazanınca oyun sonu kutusunda "Günün yıldızı" ve tarih; ay o an
  tamamlandıysa bir satır daha; tek düğme "Takvime dön". Ben → Ödüller → Aylık ödüller'de her
  tamamlanan ay için "[YER TUTUCU: ayın ödülü]" rozeti.
- Kodda duranlar (öneri, Kemal'in onayı yok): günlük elin dağıtımı tarih, oyun ve zorluktan
  türeyen sabit bir karıştırmayla (belgedeki öneri; Kemal "bunu yap" dedi). Gün telefonun kendi
  saatine göre değişir. Günlük yarım el ayrı yerde saklanır (normal "Oyuna devam et" ile
  karışmaz); bir tane olur; başka bir günlük el açılırken eli bırakma sorusu çıkar, "Evet" o elin
  serisini bitirir. Masadaki "Yeni el" günlük elde aynı günün elini baştan dağıtır (eli bırakma
  sorusuyla; Kemal 15 Kasım: bu davranış kalır). Kazanılmış gün yeniden oynanabilir, yeni yıldız gelmez. Takvim en çok Ocak 2026'ya
  kadar geri gider; o ayda geri ok soluk ve kapalı (Kemal, 15 Kasım telefon yorumları).
  Günlük el istatistiğe de sayılır. Ay ve gün adları metin dosyasında, dile göre.
- Deneme yolları (yalnız geliştirmede): `?deneme=takvim` (takvime hazır yıldızlar: geçen ay tam,
  bu ay birkaç boş gün), `?deneme=gunluk-kazan` (bugünün günlük eli olarak bir hamlede biten
  Spider). Ekran görüntüleri: `docs/ekran-goruntuleri/gunluk-*.png`.
- Neye bağlı: 7. paket.

### 9. Kulüp etkinliği (Kemal, 15 Kasım; 1 Aralık'ta kart arkasına döndü) · bitti (`ajans/kulup-etkinligi`, birleşti #36, 1 Aralık 2026; düzeltme `ajans/etkinlik-duzeltme`, birleşti #37, 1 Aralık 2026; görseller 10. pakette)

- Eski adı "Kartpostal etkinliği". Kemal'in 1 Aralık cevaplarıyla: süreli etkinlik kart arkası açar;
  4×5 = 20 kare, kazanılan her el bir kare; renk = zorluk (kolay krem, orta Sessiz Bej, zor kiremit;
  1–2–3 nokta); her etkinlik 14 gün; ızgarayı bitiren beklemeden sıradakine geçer; önce yedi kartpostal
  yeri, sonra 12 paket deste; süresi biten etkinlik süresiz oynanır, kalan her kare iki el (belge 8.2).
- Ekranlar: ana ekran ve Mücadeleler kartı, etkinlik ekranı, masada işaret ve oyun sonu, Özelleştirme →
  Kartın arkası'nda kilitli ve açılmış arkalar, Ben → Ödüller → Kart arkaları.
- Kemal'in 1 Aralık seçimleri: zorluğun oyun karşılığı (kolay Spider 1 renk ya da klasik 1 kart, orta
  Spider 2 renk, zor Spider 4 renk ya da klasik 3 kart); iki katın ızgaradaki gösterimi A (kare ikiye
  bölünür, her el yarısını açar).
- Kemal onaylı (7 Aralık 2026): ilk etkinlik oyunun ilk açılışında başlar; bir ızgarada 10 kolay, 6 orta,
  4 zor kare (`src/oyun/ayarlar.json` → etkinlik). DENEME (Kemal onaylamadı): 12 destenin sırası.
- Deneme yolları (yalnız geliştirmede): `?deneme=etkinlik`, `?deneme=etkinlik-gecmis`,
  `?deneme=etkinlik-kazan`.
- Neye bağlı: 7. paket.

### 10. Kart arkası görselleri (görsel paketi; eski adı "Kartpostal görselleri")

- 19 kulüp etkinliğinin kart arkası: önce yedi kartpostal yeri (Kemal, 15 Kasım soru turu 2. set; belge
  8.2): İskele ve The Imperial Kemsköy; Liman ve Deniz Feneri; Dirlik Stadı; Küçükçetmi Çiftliği; Merkez
  ve Belediye; Ada Tepesi ve sırtlar (Kuzey Sırtı, Çetmi Sırtı); Sahil Yolu ve Güney Burnu. Sonra 12 paket
  destenin arka yüzü (14. paketle ortak). Yazısız. İllüstratör taslak çizer, Kemal Canva'da seçip
  onaylar (Kemal, 1 Aralık); onaylı görsel `src/kart/etkinlikArkalari.tsx`'e eklenir, başka dosya
  değişmez. Her yer künyede ve vikide yeniden okunur. **Görsel üretimi Kemal onayıyla.**
- 22 Aralık 2026: onu girdi (1, 2, 8–13, 18, 19); kalan dokuzu (3–7, 14–17) yeni çizim bekliyor. İkinci tur çıkışa yakın (Kemal).
- Neye bağlı: 9. paket.

### 11. Kulüp evi masası (görsel)

- Yer künyede ve vikide yeniden okunur; ilham panosuna bakılır; taslak görsel, Kemal seçer, oyuna
  girer. Taş avlulu çiftlik evi, Kangal, zeytinlik ve yamaç; deniz görünmez (belge 3.1).
- Neye bağlı: Kemal'in görsel onayı. O zamana kadar düz masa kalır.

### 12. Sesler

- Kart sesleri ve kulüp evinin ortam sesi; ücretsiz ve ticari kullanıma açık kaynaklardan,
  kaynak Kemal'e sorularak. Lisans kaydı.
- 8 Aralık 2026 (`ajans/cikis-hazirligi`): altyapı hazır. Tek modül `src/ses/ses.ts` (müzik ve efekt kanalı, ortak
  seviye, titreşim); olaylar bağlı (kart taşıma, eşleşme, kazanma). Ses dosyası listeleri boş (DENEME); gerçek sesler
  gelince yalnız liste dolar, `docs/lisanslar.md`'ye ve Hakkında → Lisanslar'a girer.
- 25 Aralık 2026 (`ajans/kart-sesleri`): kart sesleri geldi (`src/ses/efekt.ts`, `public/sesler/`). Müzik ve ortam sesi açık.
- 8 Aralık 2026 (`ajans/titresim-dagitma`): dağıtma tıkı ve kazanma kutlaması Kemal onaylı (belge 2, Ayarlar).

### 13. Paketler ekranı (yer tutucu)

- 1 Aralık 2026: Paketler Özelleştirme sayfasının içinde açılacak (Kemal); sayfada şimdilik "Yakında".
- İki sekme (desteler, masalar); Sürek Kulübü destesi ve sade deste "kullan"; kilitli deste yer
  tutucu kart. "Aç" ve "reklam izle, bir el dene" görünür ama web'de gerçek değildir.
- Sade Meyhane bu pakette yok (Kemal, 15 Kasım: görseli gelince karar).

### 14. Sürek Kulübü destesi (görseller) · oyundan kalktı (Kemal, 8 Aralık 2026: "çok karışık"; `ajans/kart-yuzleri-arkalari`)

- 8 Aralık 2026: Sürek arkaları ve desen, renk seçimi oyundan çıktı; yerine renk geçişli 7 arka (belge 4.2, 5. madde).
  Aşağıdakiler geçmiş. Fiziksel deste (belge 4.1) Kems'in ürünü olarak sürer.

- Arka yüz, 52 ön yüz ve 2 joker; merch destesiyle aynı tasarım (belge 4.1). Oyuna girince
  varsayılan deste olur.
- Yapılan (24 Kasım): arka yüz, iki set iki renkte aynı desen (1. set lacivert-kiremit, 2. set
  ege-kırmızı; Kemal: "iki desteyi otomatik ata"). Görseller `src/assets/surek/` (5 Aralık'tan beri; eski adı `surek-arka-*.webp`); kartın
  hangi setten olduğu `src/kart/kart.ts` → `kartSeti`. Ayarlarda deste seçimi açıldı, varsayılan
  Sürek Kulübü destesi.
- Bu adımda yok: ön yüzler ve jokerler (çizim stili Kemal'de).
- Neye bağlı: arka yüz için Kemal'in yorumu, ön yüz çizim stili, 2. paketteki okunurluk sonucu.

### 15. Sade Meyhane masası · bekliyor

- Kemal, 15 Kasım: görseli gelince karar verilecek; şimdilik oyuna konmaz. Görsel geldiğinde ne
  görüneceği ve web denemesinde açık mı duracağı Kemal'e sorulur (belge 3.2 ve 7).

### 16. Web deneme turu

- Bütün ekranlar küçük ve büyük telefonda denenir; Kemal ve yakın çevresi bağlantıdan oynar;
  geri bildirimler küçük paketler olur.

### 17. Kozmetikler (Kemal, 5 Aralık) · öneri (`ajans/kozmetik`)

- Dört renkli ve iri köşeli sade ön yüz; masa dokuları; kazanma hareketi; açılma yolları DENEME (belge 4.2, 4.3).
- Sürek destesinin 15 desen × 5 renk arka yüzü (Kemal'in 24 Kasım seçimi), Kartın arkası'nda desen ve renk seçimi.
  **8 Aralık 2026'da kalktı** (yukarıda, 14. paket).
- Dokuların ve hareketlerin açılma yolu, dört renkli destenin mavi ve yeşili, Spider'ın eş renkleri Kemal onaylı (7 Aralık 2026). Görseller Canva sayfasının resminden kırpıldı; kodu bulunamadığı için yüksek çözünürlüklü yeniden
  üretilmedi.

### 1.0 · web sürümü (Kemal, 7 Aralık 2026) · öneri (`ajans/surum-1-0`)

- Bitti (bu PR): onaysız 26 değer ve kulüp etkinliği sayıları onaylı; 1.0 için açık 12 konu kapandı (belge 7. bölüm);
  "Deneme sürümü" → "1.0"; "Paketler · Yakında" kalktı; Ses, Mahalle sesi, Titreşim gizli; metinlerde "web sürümü";
  pullar Ocak 2027 ile başlar (onaylı 12 pul bir yıl ileri).
- Kalan: **Kemal'in telefon turu** (envanterin 4. bölümü, 12 madde; deneme kodunu girmeden). Takılan değer olursa yalnız o
  değişir.
- Ayrı iş (İllüstratör): 3–7 ve 14–17. kulüp etkinliklerinin kart arkası (şimdilik kodla çizilen yer tutucu) ve eksik pullar.
- Mağaza ve telefon uygulaması 1.0'dan sonra (aşağıda).

### Telefon uygulaması · ilk adım önerildi (Android paketi, `ajans/android-paketi`, 24 Aralık 2026)

- Kalan: yükleme anahtarı, Play'de uygulama ve kapalı test, telefonda deneme; sonra ödüllü reklam.

- Telefon paketleme ve dikey ekran kilidi; ~~uygulama içi satın alma; para modeli "örnekteki gibi"
  (Kemal, 15 Kasım): ipucu reklam izleyerek, el bitince reklam, bir kez satın alınınca reklam
  kalkar~~ (geçersiz, 9 Aralık); ödüllü reklamla kilitli masa ya da deste denemesi (~~reklam sıklığı~~ ve fiyat [Kemal]);
  mağaza sayfaları, gizlilik metni. Mağaza ve
  reklam hesapları Kemal'in hesabıyla açılır.
- **Para modeli (Kemal, 9 Aralık):** ücretsiz + yalnız isteğe bağlı ödüllü reklam (belge 5. bölüm). Deste ve masa paketleri kozmetik
  uygulama içi satın alma olarak kalır (Kemal, 9 Aralık; fiyat [Kemal]); yukarıda üstü çizili "uygulama içi satın
  alma" yalnız reklamı kaldıran satın alma içindi. Telefon adımında
  sırasıyla (araştırmanın önerisi, DK Lite'tan sonra): tek reklam kapısı (`src/reklam/ipucuHakki.ts`, `geriAlHakki.ts`
  zaten hazır; web'de ödülü reklamsız verir) → AdMob eklentisi, önce yalnız Google'ın deneme reklamları → Avrupa izin
  penceresi ve Ayarlar'da "Gizlilik seçenekleri" → ödül düğmelerinin yazısı ve "Hayır, teşekkürler"; günlük sınır
  `DENEME` → app-ads.txt. Hesapları Kemal açar.
- **Mağaza sürümünde reklamlı hâli yazılacak (veri sorumlusu 14 Aralık'ta geldi: H. Kemal Gündoğdu, Kems Company):** gizlilik, KVKK, koşullar, veri güvenliği
  formu ve yaş anketi. `docs/magaza/` ve oyundaki hukuki taslaklar bugünkü web sürümünü anlatır ("reklam yok, veri
  toplanmaz"); bu PR'da değişmedi (oyundaki gizlilik ve KVKK 14 Aralık'ta ödüllü reklamı da anlatır, `ajans/reklam-hukuki`). `docs/magaza/veri-guvenligi.md` başındaki "el sonu ve ödüllü", "reklamsız paket"
  cümlesi de o yazımda düzelir.
- ~~Yayından önce: gizli deneme anahtarı mağaza sürümünden önce kalkar ya da DK Lite'taki gibi mağaza derlemesinden
  çıkar~~ (14 Aralık, `ajans/magaza-paketi`: mağaza paketi `npm run build:magaza` ile derlenir, giriş içinde yok;
  `docs/deneme-girisi.md`).

## Bitenler

- 9. Kulüp etkinliği: 20 karelik ızgara, kazanılan el kare açar, ızgara bitince kart arkası açılır
  (`ajans/kulup-etkinligi`; birleşti #36, 1 Aralık 2026); kare dağılımı ve zorluk düzeltmesi
  (`ajans/etkinlik-duzeltme`; birleşti #37, 1 Aralık 2026).
- Kazanılmamış pulda kenar ve kâğıt net, yalnız resim soluk; pul kazanılınca bir kez sakin açılış
  (`ajans/pul-gorunum-animasyon`; birleşti #35, 1 Aralık 2026).
- Uygulama ikonu: tarayıcı sekmesinde ve "Ana ekrana ekle"de Kemal'in onayladığı yeşil çuha ikonu
  (`ajans/uygulama-ikonu`; birleşti #27, 30 Kasım 2026).
- Takvimin başında ayın pulu, yuvarlak günler, tek satır oyun seçimi; ana ekranda simgeli kartlar ve
  başparmak hizasında düğmeler; pulların altında ay adı ve ilerleme (`ajans/takvim-ana-ekran`; birleşti #33, 1 Aralık 2026).
- Ana ekranın üstündeki boşluk kalktı; açılışa kulüp izi konmayacak (`ajans/ana-ekran-ust-bosluk`; birleşti #32, 1 Aralık 2026).
- Masada puan ortada büyük ve "En iyi"; Özelleştirme sayfası, deste seçimi oraya taşındı
  (`ajans/masa-puan-ozellestirme`; birleşti #34, 1 Aralık 2026).
- Ekranlardaki yer tutucu yazılar kalktı; düz metinler yazıldı, kulüp izi Kemal'in kararında
  (`ajans/yer-tutucular`; birleşti #30, 1 Aralık 2026).
- Onaylı 12 pulun görseli oyunda: kazanılmış pul artık kendi resmiyle görünür; kazanılmamış ve gelecek
  pullar eskisi gibi yer tutucu (`ajans/onayli-pullar`; birleşti #29, 1 Aralık 2026).
- Günlük mücadele kartı ve "Oyna" takvimi bugün seçili açar (`ajans/gunluk-mucadele-takvim`;
  birleşti #31, 1 Aralık 2026).
- `?deneme=klasik-kazan` kupa papazı şüphesi denetlendi, hata yok; simge testi eklendi (`ajans/deneme-kupa-papazi`; birleşti #28, 30 Kasım 2026).
- Ayarlar'daki koyulaştırma açıklaması iki oyunu anlatır; klasik eski kuralda kalır (`ajans/ayar-aciklamasi`; birleşti #26, 26 Kasım 2026).
- Spider gri kuralı: sıralı dizi gri olmaz (`ajans/spider-gri-kural`; birleşti #24, 26 Kasım 2026).
- 14. paketin ilk adımı: Sürek Kulübü destesinin arka yüzü, iki set iki renkte (`ajans/surek-deste-arkalari`; birleşti #23, 24 Kasım 2026).
- Mücadeleler ve oyun seçiminde içerik başlığın hemen altından başlar (`ajans/mucadeleler-ust-bosluk`; birleşti #21, 16 Kasım 2026).
- Oyunun adı (Düzada Cards Club) ve en öndeki kartın koyu olmaması (`ajans/kemal-notlari-15-11`; birleşti #19, 16 Kasım 2026).
- Pul koleksiyonu, yer tutucu pullarla (`ajans/pul-koleksiyonu`; birleşti #18, 15 Kasım 2026;
  pul görselleri sonra tek tek).
- 4. Yardımcılar: kendiliğinden bitirme, klasik solitaire (`ajans/kendiliginden-bitirme`;
  birleşti #14, 15 Kasım 2026). 4. paketin bütün maddeleri bitti.
- Kemal'in telefon yorumları (15 Kasım): çift dokunuşla hızlı yerleştirme, teker teker dağıtma,
  oynanamayan kartları koyulaştırma (ayarla), tamamlanan sıranın akışı, takvimin Ocak 2026 sınırı
  (`ajans/telefon-yorumlari-1`; birleşti #13, 15 Kasım 2026).

- 8. Günlük mücadele (`ajans/gunluk-mucadele`; birleşti #12, 15 Kasım 2026; ödül görseli Kemal'de).
- 7. Ana ekran ve Ben sekmesi; 4. paketten kaldığı yerden devam ve basit istatistik
  (`ajans/ana-ekran`; birleşti #10, 15 Kasım 2026).
- 5. Ayarlar ve iki dil, KKM ayar dosyası ve ekran görüntüsü listesiyle (`ajans/ayarlar-dil`;
  birleşti #9, 15 Kasım 2026).
- Spider düzeni (Kemal 15 Kasım): büyüyen kartlar, ekrana göre aralık, dar yelpaze alt şerit;
  klasik solitaire'de ekrana göre aralık (`ajans/spider-duzen`; birleşti #8, 15 Kasım 2026).
- 0. Depo ve iskelet ve 1. Kart ve masa (PR #1, 15 Kasım 2026).
- 2. Spider kuralları (PR #3, 15 Kasım 2026).
- 4. Yardımcılar: geri al ve ipucu, Spider (`ajans/geri-al-ipucu`; birleşti #5, 15 Kasım 2026).
- 3. Klasik solitaire, geri al ve ipucuyla (`ajans/klasik-solitaire`;
  birleşti #6, 15 Kasım 2026).
- 6. Puan ve en iyi puan (`ajans/puan`; birleşti #7, 15 Kasım 2026); formül a, b ve c kalktı (`ajans/puan-a`; birleşti #22, 16 Kasım 2026).
