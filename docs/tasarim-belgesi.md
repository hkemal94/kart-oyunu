# Kart oyunu · Tasarım belgesi

> **TASLAK · Kemal onaylamadı.** Bu belge oyunun tek kaynağıdır (Kemal, 15 Kasım 2026); ama
> belgenin tamamı henüz Kemal'in onayından geçmedi. Karar değişirse önce bu belge, sonra kod
> değişir.

**Proje:** Kart oyunu (Kems Company). Oyunun adı: **Düzada Cards Club**; adın altındaki tanıtıcı
satır "Solitaire · Spider" (Kemal, 15 Kasım 2026)
**Depo:** `hkemal94/kart-oyunu` (depo adı çalışma adı olarak kalır, değişmez; Kemal, 15 Kasım 2026)
**Yol haritası:** `docs/yol-haritasi.md`
**Yazan:** Oyun Tasarımcısı (ilk taslak, 14 Kasım 2026); depoya Oyun Geliştiricisi taşıdı
(15 Kasım 2026). Onay Kemal'in.

Kaynak: Kems Ajans'taki tasarım belgesi taslağı (`oneriler/kart-oyunu-tasarim-belgesi-taslak-14-11-2026.md`,
Kemal'in 14 ve 15 Kasım cevapları işli) ve yapım planı taslağı
(`oneriler/kart-oyunu-yapim-plani-16-11-2026.md`). Düzada bilgisi yalnız KKM'deki
`docs/03-duzada-kunyesi.md`'den.

Okuma kuralı: "[ad: Kemal]" ve "[Kemal]" Kemal'in dolduracağı boş alandır. "Öneri" ya da "aday"
yazan her şey seçenektir, karar değildir. Ad, slogan, kurgu metni yok. Fiyat, oran, süre ve
reklam sıklığı sayısı yok: "veri yok".

## Kararların geçmişi

En yeni üstte.

- **1 Ocak 2027 (sürüm 1.0.5, kod 6; Kemal: kesik seçim kenarı, etkinlik ekranı, boş yerleri gizle):** hazır olana kadar görünmez. Kart arkası
  çizilmemiş kulüp etkinliği (3–7, 14–17) oyuncunun sırasına, Deste'ye ve Albüm'e girmez; ekrandaki numaralar atlamadan sayılır (8.2). "Müzik yakında"
  satırı ve Deste → Ön'deki kilitli "Düzada özel" kutusu kalktı; müzik dosyası `src/ses/ses.ts` → `MUZIK_DOSYALARI`'na, kart önü kozmetik kataloğuna
  girince görünürler. Kulüp etkinliği ekranı Sayfa, "Nasıl çalışır" Kâğıt oldu (2.0). Seçim çerçevesi kutunun içinde çizilir, kenar payı 16 kalır.
- **1 Ocak 2027 (sürüm 1.0.4, kod 5; Kemal: "ek istemem, bu hâliyle hazırla"):** Tıknaz ayrı bir kart önü; başlangıçta İri ve sade seçili kalır.
- **30 Aralık (reklamlar teker teker yüklenir; sürüm 1.0.3, kod 4):** önlem. DK Lite'ın Android 15 denemesinde hazır görünen reklam bir kez
  açılmadı. Neden kanıtlanmadı. En güçlü aday: reklam eklentisi (`@capacitor-community/admob` 9.0.1) yüklenen reklamları iş parçacığı güvenli
  olmayan bir tabloda, reklam birimine göre saklıyor; Google'ın kitaplığı "yüklendi" haberini arka plan iş parçacıklarında veriyor. Ayrı birimler
  aynı anda yüklenirken iki haber aynı ana gelirse biri tablodan düşebilir; oyun reklamı hazır sanar, eklenti göstermeyi reddeder (DK Lite'ta
  emülatörde 388 açılışta üretilemedi). Bu oyunun mağaza paketinde iki ayrı birim (geri al, ipucu) açılışta aynı anda yükleniyordu. Artık
  reklamlar teker teker yüklenir, reklam ekrandayken yüklenmez (`src/reklam/reklam.ts`). Eklenti reddederse hak verilmez, günün sayacı artmaz,
  kutuda "Şu an reklam yok" yazar, yerine hemen yenisi istenir ve düğme geri gelir (değişmedi; artık denetimde). Oyuncu için fark: iki ödülün
  reklamı açılışta birkaç saniye arayla hazır olur. Denetim: `araclar/reklam-ekran-denetimi.cjs` 6 (iki reklam yeri: ödül bir kez, yarıda
  kapanınca ve reddedilince ödül yok, çift dokunuş, sırayla yükleme); emülatörde yarıda kapanan reklam (`araclar/android/reklam-akisi.mjs`).
  1.0.2 (3) imzalanmıştı; aynı kod ikinci kez kullanılmaz, sürüm 1.0.3 (4).
- **30 Aralık (kenar payı; Kemal, bütün oyunlar için kural):** içerik ekranın kenarına yapışmaz. Sayfa, kâğıt ve pencerelerde yanlarda en az 16,
  oyun masasında (Spider ve klasik, kartlar dahil) yanlarda en az 12 piksel; üstte ve altta telefonun çubuk payına ek 12; yanda çentik varsa o da
  eklenir. Dar telefonda pay daralmaz, içerik (kart boyu, aralık, yelpaze) küçülür. Paylar `src/stil.css`'te tek yerde (`--kenar-sayfa`,
  `--kenar-masa`, `--kenar-dikey`). Zeminler ve kâğıdın şeridi bilerek kenardan kenara uzar. Ana ekranın, Açılış'ın ve Kazandın'ın kart dizilişi
  pay içinde kalır: diziliş değişmez, gerekirse küçülür (ana ekranda soldaki kart arkası artık kenardan taşmaz). Tarayıcı denetimi her ekranda
  ölçer (`araclar/kenar-olcumu.cjs`).
- **30 Aralık (yeni ekran düzeni, 2. bölüm; aynı öneri):** Günlük, Deste ve Albüm koyu sayfa, Kazandın ve Açılış sahne, çıkış sorusu krem kâğıt
  oldu; on iki ekran tamam (ayrıntı 2.0). Kazandın'ın ve Açılış'ın kartları oyunun kendi kartlarıyla kurulur (örnek: gönderi görselleri 1 ve 3; görsel
  kesilmedi, yazısı alınmadı). Çizimdeki "yükleme çubuğu" konmadı (bekleme yok), "En iyi süren" yalnız doğruysa yazar. Deste'nin sekme adları Arka,
  Ön, Masa, Kutlama (aday yazılar; önceden Masa, Kartın önü, Kartın arkası, Kazanınca). Eski Ben ekranı Albüm oldu; Yardım yazısı Ayarlar → Nasıl
  oynanır'a taşındı. Satılan, ödül, kayıt ve kurallar değişmedi.
- **30 Aralık (kartlar; Kemal ilk yedi ekrana baktı):** kart her yerde masada oynanan kartın **aynısı**: ana ekranın yelpazesi ve öbür sahneler
  oyuncunun Deste'de seçtiği ön yüzü ve arkayı kullanır; ayrı çizim ya da ayrı tarz yok (tek istisna Deste sayfasında seçenekleri
  gösteren önizlemeler). Desteler **iki renkli**: kupa ve karo kırmızı, maça ve sinek mavi tonu olmayan gerçek siyah (#111111); sayıda, harfte ve
  işarette mavi ya da yeşil yok. 8 Aralık'taki "siyahlar lacivert" kalktı; arayüzün laciverti değişmedi. Resimli J, Q, K'nin içindeki maça ve sinek
  işaretleri de siyah. Deste → Ön'deki "Dört renkli" anahtarı kalır, kapalı gelir (Kemal, 30 Aralık): yalnız oyuncu açarsa masadaki kartlar dört renkli olur; tanıtım yerlerinde
  (ana ekran, Açılış, Kazandın, Albüm, Günlük) kart anahtar açık olsa da hep kırmızı ve siyah. Tema ayarı: karar ertelendi (bütün oyunlar için birlikte
  bakılacak); ayar olduğu gibi kalır, yeni ekranlara açık tema çizilmez.
- **30 Aralık (yeni ekran düzeni, 1. bölüm; Kemal 12 yeni ekranı onayladı, hepsi ilk sürüme girer; öneri `ajans/yeni-ekranlar-1`):** ekranlar üç
  kalıptan kurulur: **Sahne** (resim ekranı kaplar), **Sayfa** (düz koyu lacivert, sol üstte geri), **Kâğıt** (oyun arkada kararır, alttan krem kâğıt
  çıkar, üstünde baklava desenli kiremit şerit). Sayfalar hep koyu, kâğıtlar hep krem; kâğıtta yazı lacivert. Kiremit üstünde yazı **beyaz**, küçük yazı
  kalın (Kemal, 29 Aralık; 22 Aralık'taki "lacivert yazı" kalktı; beyazın kiremit üstündeki karşıtlığı 3,0:1, öbür yazılarda 4,5:1 ölçüsü sürer). Bu
  bölümde yedi ekran: Ana ekran, Yeni oyun, Oyun (Spider ve klasik), Mola, Ayarlar, "Yeni el mi?", "Hamle kalmadı". Alt sekme çubuğu kalktı. Kalan beşi
  (Günlük, Deste, Albüm, Kazandın, Açılış) 2. bölümde; o güne kadar bugünkü hâlleriyle yeni ana ekrandan açılır. Kurallar, puan, haklar, reklam kuralları
  ve kayıt biçimi değişmedi. Ayrıntı 2. bölümün başında.
- **28 Aralık (ilk paket reklamlı; geri al ve ipucu toplam 3; mücadele ödülleri; Kemal; öneri `ajans/odullu-reklam`):** Play'e çıkacak ilk paket 1.0.1,
  yalnız isteğe bağlı ödüllü reklamlı (6 Aralık'taki "kapalı test reklamsız" kalktı). İpucu: "Her elde değil totalde 3 ücretsiz, sonra reklamla";
  "Geri al da toplam 3 olsun": 7 Aralık'taki "elde 3" kalktı. Bir reklam 1 hak, tür başına günde 5, ipucu arası 5 dakika, geri al beklemesiz. Ödüller (iki
  cebe de): günün mücadelesi 1, ayın pulu 3, kulüp etkinliği 3; her biri bir kez, geriye dönük yok. Ayrıntı 1.3 ve 5. Ses (#93) ve Portekizce (#89) de 1.0.1'de.
- **25 Aralık (kart sesleri; Kemal seçti: A yönü, gerçek kart kaydı; öneri `ajans/kart-sesleri`):** sekiz an ses çıkarır: kaldırma, bırakma (klasikte
  temele giden kart da), geçersiz hamle, desteden kart, dağıtma (üç kartta bir), Spider'da tamamlanan dizi, kazanma, düğme. Telefon sessizde ya da
  titreşimdeyse oyun susar; başka uygulamanın müziğini kesmez. Titreşim ve müzik değişmedi (müzik yok). İlk test güncellemesiyle gelir.
- **24 Aralık (açılış denemesi; Kemal'in kalıcı kuralı):** hiçbir oyun paketi Android simülatöründe (13–16) denenmeden imzalanmaz. Bu oyunda
  deneme: iki açılış, uçak modu, Spider ve klasikten birer el, kapatıp açınca aynı el (`docs/magaza/android-paketi.md`).
- **24 Aralık (kapalı test; Kemal):** yayına ikinci girecek oyun bu. Uygulama kimliği `company.kems.cardsclub` **kesin**. Mağaza ve yayın adı **Düzada
  Cards Club**. Yükleme anahtarı DK Lite'tan ayrı. Kapalı test paketi reklamsız (6 Aralık kararı sürer); Play beyanları yüklenen pakete göre girilir.
  Testçi hizmeti ücretli, ödeme anında Kemal'e sorulur. Simgenin altındaki ad **"Düzada Cards Club"** (Kemal, 31 Aralık 2026; önceki: "Cards Club"); sonu kesilebilir
  (`docs/magaza/android-paketi.md`). Mağaza metni, lacivert öne çıkan görsel ve Kart kategorisi onaylı. Gizlilik ve KVKK metninin başına kapalı
  testte reklam olmadığını söyleyen cümle girdi; reklamlı sürümle birlikte kalkar. Sıra: `docs/magaza/kapali-test.md`.
- **24 Aralık (Android paketi; öneri `ajans/android-paketi`):** telefon uygulamasının ilk adımı. Yöntem DK Lite'taki gibi Capacitor. Uygulama
  kimliği `company.kems.cardsclub` (24 Aralık'ta kesinleşti). Telefondaki ad o gün "Cards Club"dı, 31 Aralık'ta "Düzada Cards Club" oldu (web bildirgesindeki
  kısa ad da). Kapalı test reklamsız (Kemal, 6 Aralık): pakette reklam kodu ve reklam kimliği izni yok; geri al hakkı bitince kutuda "Dokununca bir hak
  gelir." yazar, ipucu serbest. Bu geçici hâldir, ödüllü reklam kararı (5. bölüm) aynı. Geri tuşu 8 Aralık kararı gibi: masadan ana ekrana, el
  saklanır, soru yok; çıkış sorusu yalnız açılışta. Telefonun yazı boyutu ayarı oyunu etkilemez (oyunda Yazı boyu var). Yedekleme DK Lite'taki
  gibi açık, hukuki metinlere cümlesi girdi. Emeği geçenler satırında yalnız "Kems Company" (DK Lite'taki karar). En eski tarayıcı Chrome 80;
  daha eskisinde "Tarayıcını güncelle" sayfası. Oyun kuralı, puan ve sayılar aynı.

- **23 Aralık (klasikte "Hamle kalmadı" ve duran süre; Kemal onayladı; öneri `ajans/hamle-kalmadi`):** (1) Klasik solitaire'de deste bir tur
  döner, arada kart oynanmaz ve el gerçekten kilitliyse küçük bir pencere çıkar: Geri al · Yeni el · Masaya bak. El bitmez, seri değişmez; pencere
  yeni bir hamle yapılana kadar bir kez çıkar. "Kilitli": kapalı kart açtıran, desteden kart oynatan ya da temeli büyüten hiçbir yol yok (temelden
  kart indirmek dahil hepsi denenir; arama yetmezse uyarı verilmez). İpucu kilitli elde "kart çek" yerine hamle kalmadığını söyler; yol temelden kart
  indirmekten geçiyorsa o adımı gösterir. Spider aynı. (2) Ayarlar, Hakkında ya da Özelleştirme masanın üstünde açıkken süre durur. (3) Kartın
  arkasında altı deste üç sütunda.

- **22 Aralık (düğme yazısı; Kemal onayladı; öneri `ajans/dugme-yazisi-lacivert`):** kiremit zeminli her düğme ve etikette yazı ve simge lacivert
  (`#0E1C4F`), iki temada da. Krem yazı kiremitte zayıf okunuyordu (2,6:1; lacivert 5,5:1).

- **22 Aralık (logo ve uygulama simgesi seçildi; Kemal: "açık ve kapalı kartlı simge olsun"; öneri `ajans/yeni-simge-ve-logo`):** ertelenen logo
  geldi. Simge: lacivert zeminde biri kapalı (mavi) biri açık (krem) iki kart, önlerinde ü'lü kart; ü'nün noktaları iki kiremit karo. Aynı gün
  konan maça, ada ve deniz simgesinin yerine geçer (`docs/eski/`). Yazı logosu simgesiz, iki satır: açılışta kart yelpazesinin altında, ana ekranda
  ve Hakkında'da. Oyun seçimindeki küçük yazı, hukuki metinler ve sekme başlığı düz yazı kalır.

- **22 Aralık (uygulama ikonu; Kemal: "Tamam"; öneri `ajans/yeni-ikon`):** ikon artık lacivert zeminde krem maça, içinde kiremit
  güneş, ada ve deniz çizgileri; 30 Kasım'ın yeşil çuha ikonunun yerine geçti. Oyunun içindeki ekranlar ve masa renkleri aynı
  (çuha yeşili masa kalır).

- **22 Aralık (üç kart arkası daha; Kemal şimdilik onayladı; öneri `ajans/uc-arka-daha`):** 1. etkinlik (İskele) feribotlu, 2. (Liman)
  fenerli, 18. (Renk 1) lacivert desenli arkayı açar. Kemal ikinci tura çıkışa yakın bakacak. 3–7 ve 14–17 yer tutucuda (8.2).

- **22 Aralık (kart arkaları tek tek elendi; Kemal: "hepsini cevapladım, uygula ve uygulat"; öneri `ajans/kart-arka-secimleri`):** oyundan
  iki arka kalktı: **Bal · kafes** ve **Gri-lacivert · halka** (4.2, 5. madde); seçili kaldıkları telefon varsayılan laciverte döner. Kemal'in
  tuttuğu yedi çizim paket deste etkinliklerinin arkası oldu (4.2, 3. madde; 8.2). Aşağıdaki "bal sarısı arka kalır" kararının yerine geçer.

- **22 Aralık (kart arkaları; Kemal; öneri `ajans/varsayilan-arka-karari`):** varsayılan kart arkası **lacivert** (Lacivert · çizgi),
  bal sarısı arka **kalır**. İkisi de oyundaki hâli; oyunda değişen yok (7. bölüm).

- **22 Aralık (mağaza formları ödüllü reklama göre; öneri `ajans/toplu-22-aralik`):** Google Play veri güvenliği, öbür Play beyanları ve
  yaş anketi taslakları 9 Aralık kararına göre yeniden yazıldı (5. bölüm; AdMob, 13 ve üstü, "Reklam içerir: Evet"). Bilinmeyenler
  [Kol/Kemal]; en önemlisi: ilk mağaza sürümünde kozmetik paket satışı olacak mı. Pul koleksiyonunda büyük pul her satırda üstten hizalı
  (süren ayın satırında birkaç piksel aşağı kayıyordu). Pul kuralı değişmedi.

- **14 Aralık (gizlilik ve KVKK metinlerinde ödüllü reklam; Kems'in işi, DK Lite #109'daki metin; öneri `ajans/reklam-hukuki`):**
  oyundaki ve herkese açık gizlilik ve KVKK metinleri (TR, EN) web ve mağaza sürümünü birlikte anlatır: web'de reklam ve satın
  alma yok; mağaza sürümünde yalnız isteğe bağlı ödüllü reklam (AdMob; karşılığı bu bölüm 5'teki üçü), AB'de Google'ın onay
  formu, 13 yaş ve üstü. Veri sorumlusu değişmedi. Metinler "TASLAK · hukuki kontrol bekliyor"; hukuki sebep, Türkiye'de onay,
  yurt dışı aktarım dayanağı ve kozmetik paket satın alma bölümü köşeli parantezle açık. Kullanım koşulları ve `docs/magaza/`
  değişmedi. Oyunda reklam kodu yok.

- **14 Aralık (mağaza paketinde deneme girişi yok; Kems'in işi, DK Lite #108 ve #110, Minigolf'teki yöntem; öneri
  `ajans/magaza-paketi`):** iki derleme var. Web deneme sürümü (`npm run build`, GitHub Pages): gizli deneme girişi yerinde.
  Mağaza paketi (`npm run build:magaza`, ayarı `.env.magaza` → `VITE_DENEME_GIRISI=kapali`): Hakkında'daki Sürüm satırı düz
  yazıdır, giriş ve kod pakete girmez, telefonda kayıtlı deneme modu açılmaz; derleme sonunda `araclar/deneme-denetimi.mjs`
  paketi tarar. Ayrıntı `docs/deneme-girisi.md`. 13 Aralık'taki "anahtar mağaza sürümünden önce kalkar" yerine bu geçer.
- **13 Aralık (gizli deneme girişi iki aşamalı; Kemal'in 13 Aralık soru turu; öneri `ajans/deneme-kodu-iki-asama`):**
  Kemal: "Oyunlardaki deneme kodları için 7 kere falan basmak istemiyorum. Bulması 2 aşamalı olsun: ayarlardan bir yere
  girelim, onun içinde bir butona basınca şifre alanı gelsin, orada da basit bir şifre olsun." DK Lite'taki (#108) yöntem:
  Ayarlar → Hakkında → **Sürüm 1.0** satırı (yanında küçük ok) öbür Hakkında satırları gibi açılır, içinde **Deneme kodu**
  düğmesi; ona basınca kod alanı ve **Aç** gelir. Doğru kodla o telefon deneme olur, Hakkında'da "Deneme modu açık · Kapat"
  görünür (eskisi gibi). **Yanlış kodda alan sessizce kapanır**, düğme geri gelir; "Kod yanlış." yazısı ve Vazgeç düğmesi
  kalktı. 7 dokunuş ve ayrı pencere kalktı. Hakkında tek alt sayfa kaldı (menüler en fazla bir alt seviye, 8 Aralık).
  **Kod `komuta`** (büyük-küçük harf önemsiz), DK Lite'taki kodla aynı: anahtar 5 Aralık'tan beri "dört oyunda aynı"
  (DENEME; Kemal bu oyun için başka kod seçerse yalnız `src/oyun/deneme.ts` → `DENEME_KODU` değişir). Kod yazı olduğu için
  ayar dosyasından (`src/oyun/ayarlar.json` → `deneme`) çıktı: KKM'nin Ayarlar sekmesinde artık görünmez (ayar dosyası yalnız
  sayı tutar, `testler/ayarlar.test.ts`). **Gerçek bir kilit değil:** kod oyunun kaynağında ve web sürümünün dosyalarında düz yazıyla okunabilir;
  yalnız sıradan oyuncu yanlışlıkla açmasın diye. Deneme modunun açtığı şeyler değişmedi (kilitli doku ve kazanma
  hareketleri, Ocak 2027 öncesi günlük mücadele; 4.3, 8.1). DK Lite'taki "mağaza derlemesinde giriş yok" ayarı bu oyuna
  bu işle gelmedi (bu oyunun mağaza derlemesi yok; anahtar mağaza sürümünden önce kalkar, yol haritası).
- **13 Aralık (Kemal, haftanın ilk işi; öneri `ajans/dagitma-ve-cift-dokunus`):** iki Spider kuralı değişti. (1) **Boş
  sütun varken de dağıtılır.** Kemal: "Kart oyununda boş sütun varken kart dağıtmadı, dağıtabilmeli." Standart Spider
  kuralında boş sütun varken dağıtılmaz; Kemal'in kararıyla bu oyunda "Dağıt" boş sütun varken de çalışır, boş sütuna da
  birer açık kart düşer. "Boş sütun varken dağıtılmaz" uyarısı kalktı (1.2). (2) **Çift dokunuşta diziyi tamamlayan yer
  önce.** Kemal: "Üzerine iki tık basınca bitebilecek bir kart sütunu olmasına rağmen başka kart sütununa gidiyor
  kartlar." Kart ya da dizi konunca papazdan asa diziyi tamamlayıp masadan kaldıran sütun varsa çift dokunuş oraya
  gider; yoksa eski sıra aynen kalır (aynı takım, başka takım, boş sütun; aynı öncelikte soldaki). Klasik solitaire'de
  bir yığını bitiren yer temeldir ve çift dokunuşta temel zaten ilk sırada; orada değişen yok (1.3).
- **10 Aralık (Kemal; öneri `ajans/duzada-yazim`):** tescil yerine önceki kullanım kanıtı için **tek tip yazım "Düzada"** (ü, D büyük;
  İngilizcede de). İmza satırı Kemal'in metni, harfiyen: TR "Düzada, bir Kems Company markasıdır." / EN "Düzada is a Kems Company
  brand." (`marka.imza`). Yalnız Düzada adının geçtiği yerde: Hakkında, herkese açık hukuki sayfalar (başlıkta oyunun adı), mağaza
  uzun açıklamasının sonu. Oyun içi metinler ve dosya, kimlik adları (`duzada`) değişmez.
- **9 Aralık, ikinci (Kemal, Onay bekleyenler'den; öneri `ajans/kemal-9-aralik-kararlar`):** 7. bölümdeki iki açık
  soru kapandı. (1) **Paketler:** "Evet, kozmetik paketler satılabilir." Deste ve masa paketleri (kozmetik) satın
  alma olarak kalır; fiyat [Kemal] (veri yok). Reklamsız paket yine yok. (2) **Ödüllü reklamın karşılığı:** "Ek
  ipucu, ek geri al ve kilitli paketi bir el deneme." Günlük ödülü ikiye katlama ve ikinci şans bu oyunda yok.
  Oyunda ve kodda değişen yok; yalnız belge (5. bölüm, 7).
- **9 Aralık (para modeli; Kemal, 8 Aralık soru turu ve 9 Aralık'ta ödüllü reklam araştırmasını onayladı; öneri
  `ajans/reklam-karari`):** üç oyunda da (DK Lite, Cards Club, Minigolf) para modeli **ücretsiz + yalnız isteğe bağlı
  ödüllü reklam**. **Zorunlu reklam yok:** el sonu reklamı kalktı. **Reklamsız paket satışı yok.** Ödüllü reklam
  yalnız oyuncu bir düğmeye basınca gelir; izlemeyen hiçbir şey kaybetmez. Karşılığı oyuna uyanlar: ek ipucu, ek geri
  al hakkı, kilitli masa ya da desteyi bir el deneme (14–15 Kasım'dan kalır); günlük ödülü ikiye katlamanın ve ikinci
  şansın bu oyunda karşılığı [Kemal]. Reklam ağı **AdMob**; mağazada hedef yaş **13 ve üstü**. **Web sürümünde ödül
  reklamsız verilir** (web yalnız deneme, reklam yok; bugünkü davranış). Günlük sınır gibi sayılar `DENEME` / [Kemal].
  Eski "el bitince reklam" ve "bir kez satın alınınca reklam kalkar" kararları aşağıda üstü çizili durur. Kaynak: Kems
  Ajans, `mesai/oyun/odullu-reklam-arastirma-08-12.md`. Oyunda ve kodda değişen yok; yalnız belge (5. bölüm, 7).
- **8 Aralık (Kemal: Kennard'lı yüzler de beğenilmedi; örnek bir solitaire'in "Kartın önü" ekranı, yalnız fikir; öneri
  `ajans/kart-yuzleri-kennard`):** Kartın önü **dört tarz** (4.2, 2. madde). Hepsi parlak beyaz zemin, hafif gölge;
  köşede iri değer ve hemen yanında takım simgesi; kırmızı canlı #D3263A (beyazda 5,1:1), siyahlar lacivert (30 Aralık'ta gerçek siyah oldu). 1) **İri ve
  sade** (varsayılan): ortada tek büyük simge, J, Q, K'de de resim yok. 2) **Klasik resimli:** J, Q, K'de Kennard CC0
  destesinin resimleri. 3) **Düz çizim:** J, Q, K ajansın kendi çizdiği düz renkli, sevimli kral, kız, vale. 4) **Düzada
  özel:** resimli kartları Kol'un beyaz tahtadaki çizimi olacak; şimdilik kilitli "Yakında" kartı, seçilemez. Dört renkli
  artık ayrı seçenek değil, her tarza açılan anahtar. Eski seçimler: Sade ve İri köşeli → İri ve sade; dört renkli
  çeşitler → İri ve sade + dört renk açık. Arka yüzler, kart açılma hareketi ve oyun sonu ödül akışı değişmedi.
- **8 Aralık (mağaza hazırlığı; Mesai Modu, öneri `ajans/magaza-hazirligi`):** Oyuna giren bir değişiklik yok; mağaza
  taslakları `docs/magaza/` altında: veri güvenliği formu ve gizlilik etiketi (bugünkü sürüm veri toplamaz), yaş anketi
  (kumar, bahis, gerçek para yok), açıklama (TR+EN, "TASLAK · Kemal onaylayacak"), mağaza boyutunda ekran görüntüleri.
  Hepsini Kemal gönderir; reklam ve satın alma gelince veri ve yaş formları yeniden doldurulur. İngilizce yazılarda küçük
  düzeltme ("2-suit", "colour"); Lisanslar'a Scheduler (React'in parçası) eklendi; `manifest.webmanifest`'e Hakkında'daki
  nesnel cümle açıklama oldu. Ayrıntı 6. bölüm.
- **8 Aralık (çıkışa hazırlık; Kemal, Ajan Kolu iletti; öneri `ajans/cikis-hazirligi`):** Ayarlar gruplu ve kompakt
  (Ses · Titreşim · Görünüm · Masa · Dil · Hakkında); menüler en fazla bir alt seviye. Ses ve titreşim anahtarları geri
  geldi (7 Aralık'taki "1.0'da gizli" kararının yerine): altyapı çalışır, ses dosyası yokken oyun sessiz. Yeni: ses
  seviyesi, Yazı boyu (Normal / Büyük), Animasyonları azalt (Sistem / Açık / Kapalı; Sistem eskisi gibi telefonu izler).
  "Mahalle sesi" ekranda "Müzik" oldu. Hakkında tek alt sayfa; Ben'deki "Oyun hakkında" ve "Gizlilik" burada toplandı.
  Hukuki taslaklar (gizlilik, koşullar, KVKK) "TASLAK · hukuki kontrol bekliyor"; veri sorumlusu
  Kemal'in (yer tutucu); destek e-postası contact@kems.company, Kems Company'nin kurumsal adresi (10 Aralık 2026). Tarayıcı yakınlaştırması açık (masa hariç). Ayrıntı 2. bölüm ve 8.4.
- **8 Aralık (Kemal'in telefon turu, notlar 6 ve 7; öneri `ajans/kart-yuzleri-arkalari`):** (6) "Kartların iç yüzleri
  çok zayıf": ön yüz yeniden çizildi (4.2, 2. madde). Köşede kalın değer ve dolgun, kodla çizilen takım simgesi (yazı
  tipinin ince karakteri değil); gövdede sayı kartlarında klasik simge dizilimi (simgeler hep dik), asta tek büyük simge,
  J, Q, K'de takım renginde dolu pano, içinde ince çizgi ve iri harf (ad, kişi, logo yok). Kartın zemini marka kitinin
  kâğıdı (#FAF8F5; kremden açık). Dört seçenek (Sade, Dört renkli, İri köşeli, ikisi birden) aynen, hepsi yeni çizimle.
  (7) "Sürek kulüp destesi çok karışık, kaldırılsın": **Sürek destesi oyundan kalktı** (74 arka görseli, desen ve renk
  seçimi). Yerine **7 renk geçişli arka** (4.2, 5. madde); sade deste kalır. Kayıtta Sürek seçili telefon açılışta
  varsayılan arkaya döner. Fiziksel Sürek Kulübü destesi (4.1) Kems'in ürünü olarak sürer; yalnız oyundan çıktı.
  Kulüp etkinliği ödülleri Sürek desenlerine bağlı değildi (kendi yer tutucu arkaları); ödül akışı değişmedi.

- **8 Aralık (telefon turu notları, öneri `ajans/tur-notlari-ana-sayfa`; Kemal'in telefon turu):** (1) **Geri tuşu:**
  telefonun geri tuşu ve geri kaydırma oyunun içinde bir önceki yere döner (2, "Geri tuşu"); eskiden oyundan çıkıyordu.
  (2) **Açılış** yazısı yatayda ve dikeyde ortalı; şirket ve sürüm satırı ekranın dibinde ayrı durur. (3) **Ana ekran**
  daha canlı: üstte açık zeminli iki kart (renkli üst şerit, renkli simge, gölge), ortada lacivert sahne (yelpaze, ad,
  altında kısa kiremit çizgi, en iyi puan kutuda), gölgeli kiremit düğme; seçili sekmenin altında kiremit çizgi.
  (4) **Koyu tema:** Ayarlar → Görünüm → Tema: Açık, Koyu, Sistem (varsayılan Sistem; telefonda hatırlanır). Menü
  ekranları ve pencereler koyu olur; masa kendi renginde kalır. (5) **Günlük mücadele Ocak 2027 ile başlar:** takvim
  Ocak 2027'den geriye gitmez; bugün 2027'den önceyse takvim Ocak 2027'yi "Yakında" diye gösterir (günler oynanmaz,
  yıldız konmaz; ana ekrandaki kartta "Ocak 2027 · Yakında"). 2026'nın yıldızları okunmaz, kayıt bozulmaz. Deneme
  anahtarı açıkken 2027'nin günleri oynanır (8.1). (6) **Varsayılan doku hafif Çuha** (Kemal: "haklısın"): en baştan
  açık, kulüp etkinliği 1 kilidi kalktı; benekler eskisinden hafif. Seçim yapmamış oyuncuya uygulanır; ahşap, taş, keten
  seçmiş oyuncunun seçimi kalır. Bu sürümden önce her kayıtta "düz" yazıldığı için eski "düz" de seçilmemiş sayılır ve
  çuhaya döner. (7) **Beşinci masa rengi: koyu bordo** `#5A2328` (kiremit tonlu, sıcak; **DENEME**, ton Kemal'in onayını
  bekliyor); beş dokuyla da denendi (4.3).
- **7 Aralık (1.0; Kemal'in onayları, öneri `ajans/surum-1-0`):** Oyun webde 1.0 olur (mağaza sonra). Envanter:
  Kems Ajans, Oyun Tasarımcısı, "Cards Club 1.0 bitirme listesi" (7 Aralık). (1) "Hepsi önerildiği gibi": onaysız
  26 değer olduğu gibi onaylı (geri al 3 hak; puan 2000 / hamle başı 2 / dakikada 30 / en az 200; sekiz hareket süresi;
  Spider'da otomatik çöz araması 5000 durum ve 0,15 saniye; dokuların ve kazanma hareketlerinin açılma eşikleri; iri köşe
  %20, dört rengin mavisi ve yeşili; Spider'ın 2. set renk eşleri; 12 deste etkinliğinin sırası). Kulüp etkinliğinde
  10 kolay, 6 orta, 4 zor kare ve ilk etkinliğin oyunun ilk açılışında başlaması da onaylı. 1.0 için açık 12 konu
  önerildiği gibi kapandı (7. bölüm). (2) Ekrandaki "Deneme sürümü" yazıları "1.0" oldu (açılışta "Sürüm 1.0",
  Ayarlar'da "Sürüm · 1.0"); oyun seçimindeki ve Özelleştirme'deki "Paketler · Yakında" kalktı; geri al kutusu,
  Oyun hakkında ve Gizlilik'teki "deneme" cümleleri "web sürümü" oldu. (3) Çalışmayan Ses, Mahalle sesi ve
  Titreşim anahtarları 1.0'da ekranda görünmez (kodu ve kaydı duruyor; ses gelince geri gelir). (4) 7 etkinlik
  kart arkası ve pullar İllüstratör'de; kart arkaları şimdilik kodla çizilen yer tutucu. (5) **Pullar Ocak 2027 ile
  başlar** (Kemal: "çizilenler bir sene sonraya ötelenir, yalnız yıl değişsin"): onaylı 12 pulun görseli aynı, yıl
  bir ileri: 2026 Ocak–Mart, Ekim–Aralık → 2027; 2027 Ocak–Mart → 2028. Koleksiyon 2027'den başlar; takvim yine
  Ocak 2026'ya kadar gider, ama 2026'nın ayları pul getirmez (8.1).
- **5 Aralık (kozmetikler; Kemal'in cevapları, öneri `ajans/kozmetik`):** Kemal: kozmetik sırası "hepsi"; masa dokusu
  ve kazanma hareketi "kulüp etkinlikleriyle ve çeyreğin büyük pulu kazanılınca" ("1, 2"); "olan arkaların onaylılarını da
  yükle oyuna"; yeni oyun şimdilik yok. Yapılan: (1) **Kartın önü** dört seçenek: sade, dört renkli, iri köşeli, ikisi birden;
  hepsi kodla çizilir, hepsi açık (4.2). (2) **Masa dokuları:** düz, çuha, ahşap, taş, keten; kodla çizilir, rengin üstüne biner
  (4.3). (3) **Kazanma hareketi:** yelpaze, akış, damga, hareket yok (4.3). Açılma yolu DENEME: çuha kulüp etkinliği 1, taş
  etkinlik 3, akış etkinlik 2; ahşap ve damga 1. büyük pul, keten 2. büyük pul; yelpaze, düz ve "hareket yok" baştan açık.
  Gizli deneme anahtarı açıkken bunların hepsi açık (etkinlik arkaları yine etkinlikle). Yeni ödül türü değil: var olan iki
  kapı bir kozmetik daha açar. (4) **Onaylı kart arkaları** (Kemal: "Canva masasındaki seçtiklerim"): Sürek destesinin 24
  Kasım'da seçilen 15 deseni × 5 rengi oyuna girdi (4.1).
- **5 Aralık (Kemal'in iki cevabı; öneri `ajans/otomatik-coz-spider`):** (1) **Soru 16, Spider'da Otomatik
  çöz:** Kemal: "Hayır, çözüm kesine yakınsa konsun". 15 Kasım'daki "Spider'da Bitir olmasın" kararı bununla
  değişti. Spider'da deste bitmiş ve bütün kartlar açıkken oyun o masada kazanan bir hamle dizisi arar; bulursa
  "Otomatik çöz" düğmesi çıkar ve düğme bulunan diziyi oynar. Bulamazsa ya da arama sınırı dolarsa düğme
  çıkmaz (oyun "kesin" diyemediği masada düğme göstermez). Arama telefonu dondurmasın diye sınırlı: en çok
  5000 masa durumu, en çok 0,15 saniye (DENEME, ayar dosyası `otomatikCoz`). (2) **Soru 17, klasik 1 kart
  çekme:** Kemal: "Evet, erken çıksın". 1 kart çekmede sütunlardaki bütün kartlar açık olduğu anda, deste ve
  açılan kartlar dolu olsa da düğme çıkar; basınca desteyi de kendisi oynayıp eli bitirir. 3 kart çekmede
  eski koşul kalır (deste ve açılanlar bitince), çünkü orada kesin değil. Ayrıntı 1.3.
- **5 Aralık (gizli deneme anahtarı; Kemal, telefon haftası):** "deneme sürecinde bana tüm bölümler açık olsun, ben
  olduğumu anla"; seçimi gizli deneme anahtarı, dört oyunda aynı. Ayarlar'ın altında yeni **Sürüm** satırı ("Deneme sürümü");
  ona 7 kez art arda dokununca (dokunuşlar arası en çok 1,5 sn) küçük **Deneme kodu** penceresi açılır. Doğru 4 haneli kodla
  o telefon "deneme" olur, telefonda hatırlanır; Ayarlar'da "Deneme modu açık · Kapat" satırı görünür. Bu oyunda bugün
  kilitli oyun ya da masa yok (Spider ve klasik solitaire açık; Sade Meyhane masası henüz oyunda değil, 3.2), bu yüzden deneme
  modu şimdilik yalnız işarettir; kilitli masa gelince deneme telefonunda açık olur. Puan, istatistik, pul, etkinlik normal
  işler. Kulüp etkinliğiyle açılan kart arkaları deneme modunda açılmaz (ödül; Kemal'e soru). Kod tek yerde:
  `src/oyun/ayarlar.json` → `deneme` → `kod` (DENEME; KKM'nin Ayarlar sekmesinde görünür). Mağaza sürümünden önce kalkar
  (yol haritası, "Sonra: telefon uygulaması"). Öneri `ajans/deneme-anahtari`.
- **5 Aralık (Kemal'in dört isteği; öneri `ajans/kart-acilisi-otomatik-coz`):** (1) **Kart açılışı:**
  "pat diye açılıyor, makul bir kart açılışı olsun". Kapalı kart açılan her yerde (Spider ve klasikte üstteki
  kart kalkınca, klasikte desteden çekilince) kart kendi dikey ekseninde döner: önce arka yüz yana döner,
  sonra ön yüz gelir; toplam 0,42 saniye (1 Ocak 2027; önce 0,3; ayar dosyası `hareket → acilis`). Telefonda "hareketi
  azalt" açıksa dönmez, yalnız yumuşakça belirir. (2) **Otomatik çöz:** klasik solitaire'deki "Bitir"
  düğmesinin adı "Otomatik çöz" oldu (İngilizcesi "Auto-solve"); koşul aynı (bütün kartlar açık, deste ve
  açılanlar boş). Bu koşulda el her zaman kazanılır (1.3); düğme artık yalnız çözümün adımları kazanılmış
  elde bittiğinde çıkar. İki kart arası kendi süresi var: 90 milisaniye (DENEME, `hareket → cozum`).
  Spider'a konmadı: Spider'da bütün kartlar dağıtılmış ve açık olsa da el kilitlenebilir (çözüm kesin
  değil); Kemal 15 Kasım'da da "Spider'da Bitir olmasın" demişti (soru 15); yeniden soruldu (soru 16, 17). (3) **Masa rengi:** daha
  önce seçim yoktu (masa hep düz lacivert; Özelleştirme → Masa'da tek seçenek). Dört renk: lacivert
  (varsayılan), uygulama ikonunun yeşil çuhası, Derin Çam Yeşili ve Şehir Grisi (son ikisi marka kitinin
  ikincil renkleri). Ayarlar → Masa'da renk örnekleriyle ve Özelleştirme → Masa'da seçilir; ad yok,
  telefonda saklanır. Krem ve Sessiz Bej gibi açık renkler konmadı: kartlar ve masadaki yazılar krem.
  (4) **Puan şeridi:** süre, hamle, aşama puanın altında kendi satırında, aralarında geniş boşlukla;
  "En iyi" puanın hizasında sağda (8.3).
- **1 Aralık (Kulüp etkinliği; Kemal'in 8 cevabı ve süre kuralı):** kartpostal etkinliğinin yerine
  kart arkası açan **Kulüp etkinliği** / "Club event" geldi (8.2). Önce yedi kartpostal yeri (belgedeki
  sırayla), sonra 12 paket deste etkinliklere girer. Izgara 4×5 = 20 kare; etkinlik günlük değil,
  ızgarayı bitiren beklemeden sıradakine geçer. Karelerde Spider ve klasik solitaire karışık; renk =
  zorluk (kolay krem #F3EFE8, orta Sessiz Bej #BBA591, zor kiremit #F26B6F; karede 1–2–3 nokta da). Her
  etkinlik 14 gün. Çizimleri İllüstratör taslak çizer, Kemal Canva'da seçer; görsel gelene kadar kodla
  çizilen yer tutucu. Ödüller'deki Kartpostal koleksiyonu "Kart arkaları" kartı oldu. Throwback (kaçırılan
  etkinliğin geri gelmesi) yerine Kemal'in kuralı: **süresi biten etkinlik süresiz açık kalır, kalan her
  kare iki el ister** (12/20 açıkken süre biterse kalan 8 kare 16 el; hiç başlanmamış geçmiş etkinlik
  20 × 2 = 40 el); süresi içinde açılan kareler açık kalır.
- **1 Aralık (Kulüp etkinliği düzeltmesi, Kemal):** zorluğun oyun karşılığı kesinleşti (kolay Spider 1
  renk ya da klasik 1 kart, orta Spider 2 renk, zor Spider 4 renk ya da klasik 3 kart); iki katın
  gösterimi A (kare ikiye bölünür). Kare dağılımı ızgaraya uydu: 10 kolay, 6 orta, 4 zor = 20 (DENEME).
- **1 Aralık (referans oyunla karşılaştırma, sorular 1–7):** Kemal on sorunun hepsinde önerilen
  seçeneği seçti; 8. soru (kartpostal etkinliği ekranı) ayrıca tasarlanıyor, 9 ve 10 ayrı PR'da.
  Takvimin başında ayın pulu (ay tamamlanmadıysa soluk); günler yuvarlak (kazanılan gün krem daire
  içinde kiremit yıldız, bugün kiremit dolu daire, geçmiş gün krem rakam, gelecek soluk); takvimin
  altında oyun ve zorluk tek satır, altında tam genişlik "Oyna". Ana ekranda iki kart yan yana kalır,
  küçük simgeleriyle (etkinlik gelince kalan süre kartında; şimdilik "Yakında"); düğmeler başparmak
  hizasında, en iyi puan kutusuz; yarım el yoksa "Oyuna devam et" görünmez ve "Yeni oyun" kiremit,
  yarım el varsa "Oyuna devam et" kiremit ve "Yeni oyun" krem zeminde ince çerçeveli. Pul
  koleksiyonunda her aylık pulun altında ayın adı, süren ayın pulunun altında ince ilerleme çizgisi
  ve yıldız sayısı (3+1 düzeni değişmedi). Referans görseli depoya girmedi (8).
- **1 Aralık (ana ekran ve açılış):** Ana ekran artık dikeyde ortalanmaz; içerik öbür menü
  ekranları gibi üstten (telefonun çentik payının hemen altından) başlar, kalan boşluk altta (Kemal:
  üstte boşluk kalmasın). Açılışın alt satırına Sürek Kulübü izi konmaz (Kemal); 7. bölümdeki soru kapandı.
- **1 Aralık (referans oyunla karşılaştırma, sorular 9 ve 10):** Kemal önerilen seçenekleri seçti.
  Masanın üstünde puan ortada büyük, altında süre, hamle ve aşama; sağda küçük "En iyi". Özelleştirme
  tek sayfa, üç sekme (Masa · Kartın önü · Kartın arkası), önizlemeli ızgara, seçilene işaret; masadan
  ve Ben'den açılır; deste seçimi Ayarlar'dan buraya taşındı (Ayarlar'da kısayol); Paketler (13. paket)
  bu sayfanın içinde. Yalnız oyunda olan seçenekler; her seçenek ileride kilit durumu taşıyabilir.
- **16 Kasım (puan formülü):** Kemal formülü seçti: **a · çarpanlı taban (aşama çarpanlı)**. b ve c
  adayları kalktı; adresle aday denemesi (`?puan=`) artık bir şey yapmaz. Kemal yalnız formülü
  seçti, sayıları onaylamadı: 2000 taban, hamle başı 2, dakikada 30, en az 200 deneme varsayılanı
  olarak kalır (8.3). Deneme günlerinde a ile toplanan seri ve en iyi puan korunur.
- **15 Kasım gece (oyunun adı ve koyulaştırma):** Kemal oyunun adını seçti: **Düzada Cards Club**;
  adın altındaki tanıtıcı satır "Solitaire · Spider" (İngilizcede de aynen). Açılışta, ana ekranda,
  oyun seçiminde ve sayfa başlığında bu ad. Depo adı `kart-oyunu` çalışma adı olarak kalır. 7.
  bölümdeki ad sorusu kapandı; oyun logosu yine ertelendi. Aynı gece koyulaştırmada düzeltme
  (Kemal: "Bir kart en öndeyse koyu olmaz"): sütunun en önündeki kart oynanamasa da koyulaşmaz;
  koyulaşma yalnız arkada kalan, oynanamayan açık kartlarda. Klasik solitaire'de açılanların ve
  temellerin en üstteki kartı da en önde sayılır (öneri). Spider ve klasik solitaire'de (1.3).
- **15 Kasım (kendiliğinden bitirme):** Kemal sıradaki adımı seçti: 4. paketten kalan kendiliğinden
  bitirme (1.3). Klasik solitaire'de bütün kartlar açık, deste ve açılan kartlar boşken masada
  "Bitir" düğmesi çıkar; oyun bunu kendisi başlatmaz. Aynı gün ikinci karar: günlük mücadelede
  masadaki "Yeni el" günün elini baştan dağıtır (şu anki davranış kalır; 7. bölümdeki açık soru ve
  14. soru kapandı). Spider'a kendiliğinden bitirme konmadı; Kemal aynı gün karar verdi: Spider'da
  "Bitir" olmasın (15. soru kapandı).
- **15 Kasım (telefon yorumları):** Kemal oyunu telefonda denedi, beş yorum yazdı; hepsi oyuna
  girdi (1.3, 2, 8.1). (1) Çift dokunuşla hızlı yerleştirme: iki masada da karta (Spider'da
  taşınabilir dizinin en üst kartına) iki kez dokununca kart gidebileceği yere kısa bir kaymayla
  gider; klasikte önce temel yığın, yoksa uygun sütun; Spider'da önce aynı takımın bir büyük kartı,
  sonra başka takımın bir büyük kartı, en son boş sütun. Yer yoksa kart hafifçe sallanır. Hamle
  sayılır, geri alınır. (2) Teker teker dağıtma: yeni elde kartlar desteden masaya teker teker,
  hızlı uçarak dağılır; Spider'da "Dağıt"taki on kart da. Dağıtım sürerken dokunma kapalı, masaya
  tek dokunuş dağıtımı hemen bitirir; kaldığı yerden açılan elde hareket yok. (3) O an hiçbir yere
  oynanamayan açık kartlar bir iki ton koyu (başka kartın altında kalıp taşınamayanlar da); kapalı
  kartlar hariç. Ayarlar'da "Oynanamayan kartları koyulaştır", varsayılanı açık. (4) Spider'da
  tamamlanan sıra tek seferde kaybolmaz; en alttaki astan başlayarak teker teker "Tamamlanan
  diziler"e akar, bu sırada dokunma kapalı. (5) Günlük mücadele takvimi en çok Ocak 2026'ya kadar
  geri gider (7. bölümdeki açık soru kapandı). Ajansın önerisi olarak kodda duranlar (Kemal'in onayı
  yok): süreler (Spider açılış dağıtımı 1,8 saniye, bir kartın uçuşu 0,24 saniye, kayma 0,24
  saniye, akış 0,7 saniye) ayar dosyasında, Kemal KKM'den değiştirir; "Dağıt" ve klasik
  solitaire'in açılışı Spider açılışıyla aynı hızda; telefonda "hareketi azalt" açıksa hareketler
  atlanır (kartlar hemen yerinde, sallanma kısa); "oynanabilir" kural olarak "kendisi ya da üstünde
  durduğu dizi o an kurala uygun bir yere gidebiliyor" demek (boş sütun varken Spider'da taşınabilir
  her dizi; klasikte temeldeki üst kart da sütuna inebiliyorsa); çift dokunuşta aynı öncelikte
  soldaki sütun seçilir.
- **15 Kasım (günlük mücadele, 8. paket):** Kemal: "Günlük mücadeleye başla". Takvim, günün eli,
  yıldız, aylık ödül yer tutucusu ve ana ekrandaki günün kartı oyuna girdi (8.1, 2). Belgedeki öneri
  (aynı gün, aynı oyun ve zorlukta herkese aynı dağıtım) Kemal'in "bunu yap"ıyla kodda: dağıtım
  tarih, oyun ve zorluktan türeyen sabit bir karıştırmayla. Ajansın önerisi olarak kodda duranlar
  (Kemal'in onayı yok): gün telefonun saatine göre değişir; günlük yarım el normal yarım elden ayrı
  saklanır, tek tane olur, başka bir günlük el açılırken eli bırakma sorusu çıkar; masadaki "Yeni
  el" günlük elde aynı günün elini baştan dağıtır; kazanılmış gün yeniden oynanır, yeni yıldız
  gelmez; günlük oyun sonunda tek düğme "Takvime dön"; önceki aylara sınır yok.
- **15 Kasım (ince kenar, masa ekranı doldurur):** Çerçeveli ilk hâli görünce Kemal: "Bu inanılmaz
  fazla bir sayfa kenarı, şekli çok fazla bu." Seçtiği: "İnce kenar, masa ekranı doldursun". Örnek bir
  Spider ekranı için de "Bu uygun işte" dedi (yalnız oran ve yerleşim alındı; görseli, rengi, çuhası
  alınmadı). Bütün ekranlarda yalnız ince pay (8-12 piksel, ekran boyuna göre; çentik ve alt çubuk
  güvenli alanı ayrıca). Masada çerçeve yok; masa ekranın tamamını kaplar: üstte bilgi (oyun ve
  ayar düğmesi; altında süre, hamle, puan, aşama), hemen altında kartlar (üstten başlar), en altta
  tamamlanan diziler, deste ve düğmeler. Kartlar ekran enini doldurur (Spider 10, klasik 7 sütun);
  kapalı kartlar sık, açıklar daha geniş. Düğmeler başparmak boyunda, simge üstte yazı altta. Elin
  başında masanın ortası boş kalır (Kemal: uygun). Menü ekranlarında içerik ortada, ince kenarla.
- **15 Kasım (kenar payı ve çerçeve; yerini "ince kenar" aldı):** Kemal: "Ekranlara sayfa kenarı gibi bir şey belirleyelim;
  ekranın ortası bomboş, her şey kenarlarda." Seçtiği: "Çerçeve + içerik ortada toplansın". Bütün
  ekranlarda tek ortak kenar payı (ekran boyuna göre ölçeklenir). Menü ekranlarında (ana ekran, Ben,
  Mücadeleler, oyun seçimi, ayarlar) içerik dikeyde ve yatayda ortada, genişliği sınırlı; alt
  sekmeler yerinde. Masada üst satır, kartlar, alt şerit ve düğmeler ince krem çizgili, yuvarlak
  köşeli tek blok; blok dikeyde ortada, yüksekliği içeriğe göre; sütunlar uzayınca büyür, en çok
  kenar payına kadar. Kart boyu ve aralık bloğun en çok alabileceği yüksekliğe göre hesaplanır.
  Masada yandaki pay, kartlar küçülmesin diye ortak payın dörtte biri (okunurluk önce). Dekor yok;
  kulüp evi görseli gelince çerçeve ona uyarlanır.
- **15 Kasım (ana ekran ve Ben sekmesi, 7. paket):** Kemal: "Ana ekran ve Ben sekmesiyle devam et".
  Altta üç sekme (Ana ekran · Mücadeleler · Ben), ana ekran, Ben sekmesi, kaldığı yerden devam ve
  basit istatistik oyuna girdi (2, 1.3, 8.4). Ajansın önerisi olarak kodda duranlar (Kemal'in onayı
  yok): masanın alt şeridindeki dördüncü düğme "Oyun seçimi" yerine "Ana ekran" oldu; eli bırakmadan
  masadan çıkar, el saklanır. Geri al geçmişi saklanmaz, kalan hak saklanır. Bir el ilk hamlede
  "oynanan" sayılır. Ana ekranda en iyi puan, yarım el varsa onun, yoksa son seçilen oyun ve
  zorluğun puanıdır. "Nasıl oynanır" metni standart kuralların kısa özeti olarak yazıldı (taslak,
  Kemal onaylayacak).
- **15 Kasım (puan paketi, 6. paket):** Kemal: "Puanla devam et". Seri, aşama, en iyi puan ve eli
  bırakma sorusu oyuna girdi (8.3, 2). Puan formülü için ajans üç aday getirdi (a, b, c; 8.3);
  Kemal seçecek, o zamana kadar aday a varsayılan. Adaylar adresten denenir (`?puan=b`). Ajansın
  önerisi olarak kodda duranlar (Kemal'in onayı yok): seri de en iyi puan gibi oyun ve zorluk
  başına ayrı; hiç hamle yapılmamış el bırakılırken soru çıkmaz, seri bitmez; masadaki puan
  "şimdi bitse" puanıdır. Kaybetmenin tanımı belgede yok; şimdilik seriyi yalnız eli bırakmak
  bitirir (soru, 7).
- **15 Kasım (soru turu 2. set):** Kartpostal yerleri (Kemal seçti, yedi yer): İskele ve The Imperial Kemsköy; Liman ve Deniz Feneri; Dirlik Stadı; Küçükçetmi Çiftliği; Merkez ve Belediye; Ada Tepesi ve sırtlar (Kuzey Sırtı, Çetmi Sırtı); Sahil Yolu ve Güney Burnu.
  Kartpostallar yazısız: üstünde yer adı ya da başka yazı yok. Aylık ödül nesneleri: ajans 18
  adaylık bir liste getirdi, Kemal seçecek (8.1, 8.2, 7).
- **15 Kasım (klasik solitaire, 3. paket):** Kemal: "klasik solitaire'e başla". Standart Klondike
  kuralları işlendi (1.1). Ajansın önerisi olarak kodda duranlar (Kemal'in onayı yok): deste
  bitince açılan kartlar sınırsız döner (sınır açık soru, 7); karta çift dokununca uygun temel
  yığına gider; klasik solitaire'de ipucu sırası temele giden, kapalı kartı açan, öbürleri (1.3).
- **15 Kasım (soru turu):** Geri al sınırlı: her elde birkaç ücretsiz hak, fazlası telefon
  uygulamasında reklamla; web denemesinde haklar bitince "[YER TUTUCU: burada reklam olacak]"
  kutusu ve bir düğme çıkar, dokununca bir hak gelir. Hak sayısını Kemal web denemesinde seçer
  (sayı kodda tek yerde, adresle değişir). Geri almak hamle sayılır. İpucu sırası: önce diziyi
  tamamlayan, sonra aynı takıma konan, sonra kapalı kartı açan, sonra öbürleri. Kartın kırmızısına
  Sürek Kulübü destesi çizilince karar verilecek; o zamana kadar koyu kiremit. En iyi puan oyun ve
  zorluk başına ayrı. Günlük mücadele eli puan serisine sayılır. Puan hesabı: ajans puan paketinde
  2-3 aday getirir, Kemal seçer. Aylık ödül: her ay bir Düzada nesnesi ya da simgesi, hangileri
  [Kemal]. Kartpostal yerlerini Kemal seçer. Kare sayısı, etkinlik süresi, renk ve zorluk web
  denemesinde ayarlanabilir gelir, Kemal seçer (1.3, 5, 7, 8.1–8.3; kayıt:
  `docs/soru-cevap/kart-oyunu-1.md`).
- **15 Kasım (puan ve günlük mücadele):** Puan kazandıkça birikir: kazanılan elin puanı bir
  sonraki ele taşınır, aşama bir artar (Aşama 1, 2, 3…), yüksek aşama daha çok puan getirir;
  kaybedince ya da el yarımken yeni oyuna geçince seri biter, puan sıfırdan başlar; en yüksek seri
  puanı "en iyi puan" olur. Aşama başına artış ve formül [Kemal]. El yarımken "yeni oyun"a
  dokununca kısa bir onay sorusu çıkar; evet denirse bırakılan el kaybedilmiş sayılır, seri biter.
  Günlük mücadelede oyun ve zorluğu oyuncu seçer. Geçmiş günler sonradan oynanabilir; aylık ödül
  ayın bütün günleri yıldızlanınca gelir (8.1, 8.3).
- **15 Kasım (örnek oyun):** Kemal sevdiği bir Spider oyununu gösterdi ("bunun gibi bir oyun yapmak
  istiyorum"); belgede "Kemal'in gösterdiği örnek Spider oyunu" diye geçer. Yalnız oynanış şekli
  alınır; adı, görseli, kupa çizimleri, metinleri alınmaz. Eklenecekler (dördü de): günlük mücadele,
  kartpostal etkinliği (Düzada kartpostalları; Kems'in önerisi, Kemal seçti), puan ve en iyi puan,
  ana ekran ve "Ben" sekmesi (altta üç sekme). Para modeli telefon uygulamasında "örnekteki gibi":
  ipucu reklam izleyerek alınır, ~~el bitince reklam girer, bir kez satın alınınca reklam kalkar~~ (geçersiz, 9 Aralık). Web
  deneme sürümünde reklam ve satın alma yine yok; ipucu web'de reklamsız çalışır (8. bölüm).
- **15 Kasım ("Oyuna başlayalım"):** Spider klasik solitaire'den önce gelir; Spider'da 1, 2 ve 4
  renk. Depo `kart-oyunu` adıyla açıldı; ad geçici çalışma adı. Sade Meyhane masasına görseli
  gelince karar verilecek; şimdilik oyunda yok. Teknoloji: Vite + React + TypeScript, 2B.
- **15 Kasım akşam (pul koleksiyonu):** aylık rozet kalktı, yerine **pul koleksiyonu** geldi.
  Her tamamlanan ay bir pul verir; bir çeyreğin üç aylık pulu toplanınca daha büyük ve süslü bir
  **4. pul** gelir ("3+1 pul serisi"). Pullar gerçek posta pulu gibi, her biri ayrı tasarlanır (tek
  şablon yok). Ben → Ödüller'de "Pul koleksiyonu" kartı, dokununca ayrı sayfa. Pullar yazısız;
  çeyrek ve yıl pulun altında yazar. Eski "18 Düzada nesnesinden 12 seç" listesi düştü (8.1, 7).
- **15 Kasım akşam (desteler):** paket desteler belli oldu: beş mahallenin (Liman, İskele, Çiftlik,
  Merkez, Stadyum) her biri için ikişer deste (10) ve yalnız renkten oluşan 2 deste, toplam 12;
  seriler ikişer desteden oluşur. Bir süre yalnız arka yüzler çalışılır, ön yüzlere sonra bakılır;
  deste arkaları günlük görsel işine de girer. Masa ve deste ayrı paketler. Web deneme sürümünde
  şimdilik hepsi açık (kilit yok); neyin kilitleneceği ve satılacağı yayın sürümünden önce
  konuşulacak. Deste ve seri adları [Kemal] (4.2).
- **15 Kasım gece:** ilk kilitli masa Sade Meyhane; ilk kilitli destenin içeriği sonra; web sürümü
  yalnız deneme, web'de reklam ve satın alma yok.
- **15 Kasım:** ilk sürümde bir kilitli masa ve bir kilitli deste; ödüllü reklamla deneme bir el
  sürer; önce web oyunu, sonra telefon uygulaması.
- **14 Kasım, üçüncü tur:** altı yardımcı ilk sürümde ve ücretsiz; ödüllü reklamın karşılığı
  kilitli masa ya da desteyi deneme; dil Türkçe ve İngilizce.
- **14 Kasım, ikinci tur:** reklam düzeni (~~seyrek geçiş reklamı yalnız oyun sonunda~~ + isteğe bağlı
  ödüllü reklam + ~~reklamsız paket~~; üstü çizililer (geçersiz, 9 Aralık)); Sürek Kulübü destesi ücretsiz ve varsayılan, sade deste
  ücretsiz; kulüp evi masasında taş avlulu çiftlik evi, Kangal, zeytinlik ve yamaç.
- **14 Kasım:** ekran dikey; ilk masa Küçükçetmi Çiftliği kulüp evi; reklam seyrek ve ölçülü;
  birden çok deste, biri Kems'in satacağı Sürek Kulübü destesi.

---

## 0. Oyun bir cümlede ve sabitler

**Bir cümlede:** Küçükçetmi Çiftliği'nin kulüp evinde, Sürek Kulübü'nün iskambil destesiyle (ya
da seçilen başka bir desteyle), arkada çiftliğin sesi, tek kişilik kart dizme oyunları (önce
Spider, sonra klasik solitaire) oynanan sakin bir telefon oyunu.

Sabitler (Kemal'in 14-11-2026 ve 15-11-2026 kararları):
- **Tür:** tek kişilik kart dizme oyunları ("solitaire gibi, spider gibi"). Fal yok, fal anlamı yok.
- **İlk sürümdeki oyunlar:** Spider ve klasik solitaire (Klondike). **Spider önce gelir** (1, 2 ve
  4 renk), klasik solitaire ondan sonra (Kemal, 15 Kasım).
- **Platform:** mağaza uygulaması (telefon mağazaları). Telefon önce.
- **Yapım yolu:** **önce web oyunu, sonra telefon uygulaması** (Kemal, 15 Kasım; öbür oyunlar
  gibi). Oyun tarayıcıda yazılır ve denenir, sonra mağaza uygulamasına paketlenir (6. bölüm).
- **Web sürümü:** **yalnız deneme** (Kemal, 15 Kasım gece). Kemal ve yakın çevresi bağlantıyla
  dener; **web'de reklam ve satın alma yok**. Herkese açık web oyunu yok.
- **Kenar payı** (Kemal, 15 Kasım): her ekranda yalnız ince pay; menü ekranlarında içerik ortada;
  masa çerçevesiz, ekranın tamamını kaplar (2. bölüm, kararların geçmişi).
- **Ekran yönü:** **dikey** (Kemal, 14-11-2026). Öbür oyunlardan farklı olarak telefon dik tutulur.
- **Dil:** **Türkçe, İngilizce ve Portekizce (Brezilya)**. İlk sürüm Türkçe ve İngilizce (Kemal, 14 Kasım); Portekizce herkese
  açık yayından önce hazır olur (Kemal, 15 Aralık; öneri 25 Aralık, kapalı test paketinden sonra girer). Oyun açılırken telefonun diline
  göre başlar, ayarlardan değiştirilir (öneri; 5. paketle yapıldı: seçim anında bütün ekranı
  değiştirir ve saklanır).
- **Yardımcılar:** geri al, ipucu, kendiliğinden bitirme, kaldığı yerden devam, süre ve hamle
  sayacı (ayarlardan kapatılabilir), basit istatistik; hepsi ilk sürümde (Kemal, 14 Kasım; 1.3).
  İkisi de **toplam 3 ücretsiz hakla** başlar, sonra
  mücadele ödülü ve reklamla artar (Kemal, 28 Aralık; 1.3).
- **Örnek oyun:** Kemal'in gösterdiği örnek Spider oyunu (15 Kasım). Yalnız oynanış şekli alınır
  (günlük mücadele, süreli resim etkinliği, puan, sekmeli ana ekran, para modeli); adı, görseli,
  kupa çizimleri ve metinleri belgeye ve depoya girmez (8. bölüm).
- **Desteler:** oyunda **birden çok deste** seçeneği olur; **biri Kems'in satacağı fiziksel deste,
  Küçükçetmi Sürek Kulübü destesi** (52 kart + 2 joker; merch destesiyle aynı tasarım) (Kemal,
  14-11-2026). **İlk sürümde iki deste ücretsiz: Sürek Kulübü destesi (varsayılan) ve sade deste**
  (Kemal, 14 Kasım); yanında **12 paket deste**: beş mahallenin her biri için ikişer deste ve
  yalnız renkten oluşan 2 deste, ikişerli seriler (Kemal, 15 Kasım akşam). Web denemesinde hepsi
  açık; kilit ve satış yayın sürümünden önce konuşulacak. Ayrıntı 4. bölüm.
- **Masalar:** **ilk masa Küçükçetmi Çiftliği kulüp evi**, ücretsiz (Kemal, 14-11-2026; deste
  kulübün); **ilk sürümün kilitli masası Sade Meyhane** (Kemal, 15 Kasım ve 15 Kasım gece; 3.2). Masanın
  oyuna nasıl gireceğine **görseli gelince karar verilecek**; şimdilik oyunda yok (Kemal, 15 Kasım).
- **Hava:** Düzada masası. Deste bir Düzada mekânının masasında; arka planda mahallenin sesi.
- **Para modeli (9 Aralık, Kemal):** **ücretsiz + yalnız isteğe bağlı ödüllü reklam** (AdMob); zorunlu reklam
  yok, reklamsız paket satışı yok; deste ve masa paketleri kozmetik olarak satılır (fiyat [Kemal]); web sürümünde ödül
  reklamsız verilir (5. bölüm). Eskisi: ücretsiz; deste ve masa
  paketleri satılır; reklam da olur (Kemal: "çok reklam
  görsünler istemiyorum ama para da lazım"). **15 Kasım, "örnekteki gibi":** ipucu reklam izleyerek
  alınır, ~~el bitince reklam girer, bir kez satın alınınca reklam kalkar~~ (geçersiz, 9 Aralık). Öncesinden kalan: ödüllü
  reklamla kilitli masa ya da desteyi **bir el boyunca** deneme (Kemal, 15 Kasım). Reklam ve satın
  alma yalnız telefon uygulamasında; web deneme sürümünde yok (Kemal, 15 Kasım gece). ~~Reklam
  sıklığı~~ (geçersiz, 9 Aralık) ve fiyat [Kemal] (veri yok; 5. bölüm).
- **Ton:** sessiz, dinlendirici; bağıran dil, baskı, ünlem yok (marka kiti).
- **Yazım:** Düzada (ü), Kemsköy (ö). Ekrandaki her yazı tek bir metin dosyasından gelir, Türkçesi
  ve İngilizcesi ayrı dosyada (öneri; öbür oyunlardaki gibi).
- **Ad:** Düzada Cards Club; tanıtıcı satır "Solitaire · Spider" (Kemal, 15 Kasım gece).
- **Depo:** `hkemal94/kart-oyunu`; "kart-oyunu" çalışma adı olarak kalır, oyunun adı değildir
  (Kemal, 15 Kasım). Dal ve PR kuralları öbür oyunlarla aynı (`CLAUDE.md`).
- **Teknoloji:** Vite + React + TypeScript, 2B (yapım planı 4; Kemal, 15 Kasım: "Oyuna başlayalım").

## 1. İlk sürüm: oyunlar ve kurallar

İki oyun da standart kurallarıyla oynanır; yeni kural icat edilmez. Jokerler bu iki oyunda yoktur.
Yapım sırası: önce Spider, sonra klasik solitaire (Kemal, 15 Kasım; yol haritası). Bölüm
numaraları eski sırada kaldı.

### 1.1 Klasik solitaire (Klondike)

- Tek deste, 52 kart. Masada yedi sütun: birinci sütunda bir, yedincide yedi kart; her sütunun
  yalnız en üstteki kartı açık.
- Hedef: dört takımı (maça, kupa, karo, sinek) birer yığında astan papaza sıralamak.
- Sütunlarda kartlar büyükten küçüğe, kırmızı ve siyah değişerek dizilir. Boş sütuna yalnız papaz
  (ya da papazla başlayan dizi) konur.
- Kalan kartlar çekme destesinde; oyuncu buradan kart açar.
- **Zorluk seçeneği:** 1 kart çekme (kolay) ya da 3 kart çekme (klasik).
- Standart ayrıntılar (3. paket; yeni kural yok): açık ve sıralı dizi (bir küçük, ters renk)
  birlikte taşınır; boş sütuna yalnız papaz ya da papazla başlayan dizi konur; temele yalnız tek
  kart gider; temelden sütuna geri almak serbesttir; sütunun üstünde kalan kapalı kart
  kendiliğinden açılır. 3 kart çekmede en son açılan kart en üstte kalır ve yalnız o oynanır.
- **Deste bitince:** açılan kartlar sırası bozulmadan destenin altına döner. Dönüş şimdilik
  sınırsız (standart; öneri); sınır olsun mu açık soru (7). Dönmek bir hamle sayılır.
- **Çift dokunuş (öneri, standart kolaylık):** karta çift dokununca uygun temel yığına gider.

### 1.2 Spider

- İki deste, 104 kart (jokersiz). On sütun: ilk dördüne altışar, kalan altısına beşer kart; her
  sütunun yalnız üstteki kartı açık. Kalan 50 kart, onar onar beş kez dağıtılır.
- Hedef: aynı takımdan papazdan asa tam diziyi sekiz kez kurmak; tamamlanan dizi masadan kalkar.
- Kartlar sütunda renk fark etmeden büyükten küçüğe dizilir; ama birlikte taşınabilen dizi aynı
  takımdan olmalıdır. Boş sütuna her kart konabilir.
- **Dağıtma:** deste bitmediyse "Dağıt" her sütuna birer açık kart koyar. **Kemal 13 Aralık: boş sütun varken de
  dağıtılır** (boş sütuna da bir kart düşer). Standart kuralda boş sütun varken dağıtılmaz; bu oyunda Kemal'in kararıyla
  dağıtılır.
- **Zorluk seçeneği:** 1 renk (yalnız maça), 2 renk (maça ve kupa), 4 renk (bütün takımlar).
- Not: Spider'da iki deste kullanılır; dijital oyunda bu, seçili desteden iki takım demektir.
  Basılı merch destesini etkilemez.
- **Dikey ekran notu:** on sütun dik telefonda dar düşer; kartlar sütunda üst üste daha sık
  dizilir ve yalnız köşedeki değer ve simge görünür. Bu yüzden Spider'da köşe okunurluğu
  belirleyicidir (4. bölüm). Uzun sütunlarda kartlar kendiliğinden sıkışır (öneri).

### 1.3 İki oyunda ortak yardımcılar (Kemal, 14 Kasım)

İlk sürümde altısı da var. 14 Kasım'da altısı da ücretsizdi; 15 Kasım'da (Kemal, "örnekteki gibi")
ipucu telefon uygulamasında reklam izleyerek alınır hâle geldi; 15 Kasım soru turunda geri al
sınırlı oldu. Öbür dördü (kendiliğinden bitirme, kaldığı yerden devam, sayaç, istatistik) ücretsiz
kalır.
- **Haklar (Kemal, 28 Aralık 2026):** geri al ve ipucu başta **toplam 3'er** ücretsiz; telefonda iki ayrı cepte durur, yeni elde yenilenmez. Sonrası
  mücadele ödülüyle ya da isteğe bağlı reklamla gelir (5. bölüm). Düğmede kalan sayı yazar. (Eskisi: geri al elde 3, ipucu serbest.)
- **Mücadele ödülleri (Kemal onaylı, 28 Aralık 2026):** iki cebe de aynı sayı eklenir: günün mücadelesi kazanılınca 1, bir ayın pulu tamamlanınca 3, kulüp
  etkinliği (20 kare) bitince 3. Her ödül bir kez verilir; eski kazanımlara geriye dönük ödül yok. Oyun sonu kutusunda tek satırla söylenir.
- **Geri al:** son hamleyi geri getirir; geri almak bir hamle sayılır (Kemal).
- **İpucu:** bir sonraki olası hamleyi gösterir. Hak yalnız ipucu gösterilince düşer; gösterecek ipucu yoksa düşmez; masa değişmeden yeniden bakmak
  yeni hak harcamaz. **Sıra (Kemal, 15 Kasım
  soru turu):** önce diziyi tamamlayan hamle (papazdan asa aynı takım diziyi kuran), sonra aynı
  takıma konan, sonra kapalı kartı açan, sonra öbürleri. Bu sıra Spider içindir. **Klasik
  solitaire'de (öneri; Kemal'in onayı yok):** önce temele giden, sonra kapalı kartı açan, sonra
  öbürleri; hamle yoksa desteden çekmeyi gösterir; el kilitliyse hamle kalmadığını söyler (Kemal, 23 Aralık).
- **Kendiliğinden bitirme:** bütün kartlar açılınca oyun kalanları kendisi yerleştirir.
  **Yapılan (4. paket, `ajans/kendiliginden-bitirme`; Kemal, 15 Kasım):** klasik solitaire'de
  bütün kartlar açık, deste ve açılan kartlar boşken (el bu durumda her zaman biter) masanın
  altında, düğme şeridinin üstünde belirgin bir "Bitir" düğmesi çıkar. Oyun kendisi başlatmaz;
  basınca kartlar en küçükten başlayarak birer birer temellere kayar (Spider'daki akan sıranın
  hızıyla, ayar dosyasındaki "hareket" süreleri). Sürerken masaya dokununca kalan kartlar hemen
  yerine geçer. Her kart bir hamle sayılır (elle bitirmekle aynı puan; öneri); puan, istatistik ve
  günlük mücadele yıldızı normal kazanç gibi işler. Bitirme tek geri al adımıdır (öneri: daha sade;
  el zaten kazanılmış olur). Kurallar `src/kart/klondike.ts` (`bitirilebilirMi`, `bitirmeAdimlari`),
  testleri `testler/bitirme.test.ts`. Spider'da yok (Kemal 15 Kasım: Spider'da "Bitir" olmasın; 5 Aralık'ta değişti, aşağıda).
  **5 Aralık (Kemal: "otomatik çöz butonu olsun, hızlandırılmış şekilde otomatik bitirsin"):** düğmenin adı
  "Otomatik çöz"; iki kart arası kendi süresiyle (90 ms, onaylı 7 Aralık; `hareket → cozum`). Neden kesin: deste ve
  açılanlar boşken bütün kartlar sütunlarda ve açıksa her sütun kurala uygun dizilmiştir (büyükten küçüğe,
  ters renk); kalan en küçük kart hep bir sütunun en üstündedir ve kendi temeline gider; bu her adımda
  tekrarlar. Düğme yalnız adımlar gerçekten kazanılmış elde bitiyorsa çıkar; test rastgele 2000 bitiş
  masasında dener. Spider'da bu kesinlik yok (bütün kartlar açık ve dağıtılmış olsa da el kilitlenebilir).
  **5 Aralık, ikinci karar (soru 17, Kemal: "Evet, erken çıksın"):** klasik 1 kart çekmede düğme sütunlardaki
  bütün kartlar açık olduğu anda çıkar, deste ve açılanlar dolu olsa da. Neden kesin: sütunlar büyükten
  küçüğe dizili; temele sırası gelen kartların en küçüğü ya bir sütunun en üstündedir ya da destede /
  açılanlardadır (bir sütunda altta kalsaydı üstündeki daha küçük kartın takımında daha küçük bir kart sırada
  olurdu); 1 kart çekmede deste döne döne her kartı tek tek açtığı için o kart mutlaka gelir. Basınca: temele
  gidebilen en küçük kart gider, gidemiyorsa desteden bir kart çekilir (deste bitince açılanlar döner);
  çekmeler de hamle sayılır. Ekranda kart başına bir adım beklenir (çekmeler arada). 3 kart çekmede kart
  üçlünün altında kalabildiği için eski koşul kalır. Test: sütunları açık, destesi dolu rastgele masalarda el
  kazanılır (`testler/bitirme.test.ts`). Deneme yolu (yalnız geliştirmede): `?deneme=klasik-coz1`.
  Not: bu kesinlik destenin sınırsız dönmesine dayanır (bugünkü hâl; dönüş sınırı 7. bölümde açık soru).
  Kemal dönüşe sınır koyarsa bu koşul yeniden ele alınır.
  **5 Aralık, Spider (soru 16, Kemal: "Hayır, çözüm kesine yakınsa konsun"):** Spider'da da "Otomatik çöz"
  var, ama yalnız oyun çözümü bulursa. Deste bitmiş ve bütün kartlar açıkken oyun o masada kazanan bir hamle
  dizisi arar (ekran çizildikten hemen sonra, her hamlede yeniden); bulursa masanın altında düğme çıkar.
  Basınca bulunan dizi oynanır: iki hamle arası `hareket → cozum` (0,09 saniye, onaylı 7 Aralık), tamamlanan sıra
  "Tamamlanan diziler"e akarken bekler; masaya dokununca kalan hamleler hemen oynanır; tek geri al adımı;
  telefonda "hareketi azalt" açıksa el hemen biter. Her hamle sayılır (elle oynamakla aynı puan). Bulamazsa
  ya da arama sınırı dolarsa düğme çıkmaz. Sınır: en çok 5000 masa durumu ve en çok 0,15 saniye; hangisi
  önce dolarsa (onaylı 7 Aralık, ayar dosyası `otomatikCoz → spiderAramaSiniri`, `spiderAramaSuresi`). Bilgisayarda
  2-4 dizi kalmış karışık masaların çoğunda bulunur; 6 dizi kalmış masalarda çoğu zaman bulunamaz; yavaş
  telefonda süre sınırı daha erken dolabilir (denenmedi). Bulunan çözüm her zaman kazandırır (kurallar aynı
  kodla oynanır); bulunamaması elin çözümsüz olduğu anlamına gelmez. Kurallar `src/kart/spiderCoz.ts`, testleri
  `testler/spiderCoz.test.ts`. Deneme yolu (yalnız geliştirmede): `?deneme=coz`.
- **Kaldığı yerden devam:** uygulama kapanınca oyun kaybolmaz; ana ekranda "devam et" çıkar.
  **Yapılan (7. paket):** en az bir hamle yapılmış, kazanılmamış el telefonun tarayıcısında
  saklanır (her hamlede, telefon başka uygulamaya geçince ve masadan çıkınca). Saklananlar: oyun ve
  zorluk, masanın hâli, süre, kalan geri al hakkı. Tek yarım el olur. Geri al geçmişi saklanmaz
  (öneri, standart çözüm: uzun Spider elinde geçmiş tarayıcının saklama yerini doldurabilir); el
  açılınca "Geri al" ilk yeni hamleye kadar soluk durur. Kazanınca ya da bırakınca silinir.
- **Süre ve hamle sayacı:** masanın üst satırında; ayarlardan kapatılabilir. Oyun arka plandayken (başka uygulama,
  kilitli ekran) ya da masanın üstünde Ayarlar / Özelleştirme açıkken (Kemal, 23 Aralık) süre durur; oyun kapanıp açılınca zaten sayılmıyordu (23 Aralık, hata düzeltmesi).
- **Basit istatistik:** oynanan, kazanılan, en iyi süre; oyun sonu ekranında ve menüde.
  **Yapılan (7. paket):** Ben sekmesinde "İstatistik": oyun ve zorluk başına (Spider 1, 2, 4 renk;
  klasik 1, 3 kart) oynanan, kazanılan, en iyi süre. Bir el ilk hamlede oynanan sayılır (öneri);
  kaldığı yerden açılan el yeniden sayılmaz. Oyun sonu ekranında henüz yok (öneri: sonraki pakette).

Yardımcı değil, kontrol (öneri; Kemal'in listesinde yoktu): dokunarak taşıma. Karta dokununca
uygun yere kendisi gider; sürüklemek de olur. Dikey ekranda tek başparmakla oynanabilsin diye
dokunarak taşıma ana yol olur.

**Çift dokunuşla hızlı yerleştirme (Kemal, 15 Kasım telefon yorumları):** iki masada da bir karta
(Spider'da taşınabilir bir dizinin en üst kartına) iki kez dokununca, gidebileceği geçerli bir yer
varsa kart kısa bir kaymayla oraya gider. Klasik solitaire'de önce temel yığın, yoksa uygun bir
sütun (dolu sütun boş sütundan önce; öneri). Spider'da öncelik: **önce konunca papazdan asa diziyi
tamamlayıp masadan kaldıran sütun (Kemal, 13 Aralık)**, sonra aynı takımın bir büyük kartının
altı, sonra başka takımın bir büyük kartı, en son boş sütun; aynı öncelikte soldaki sütun (öneri).
Sütunun tamamını boş sütuna taşımak bir şey değiştirmediği için sayılmaz. Yer yoksa kart hafifçe
sallanır. Hamle sayılır, geri alınır. Kurallar `src/kart/spider.ts` ve `src/kart/klondike.ts`'te
(`ciftDokunusHedefi`), testleri `testler/oynanabilir.test.ts`.

**Oynanamayan kartları koyulaştırma (Kemal, 15 Kasım telefon yorumları):** o an hiçbir yere
oynanamayan açık kartlar bir iki ton koyu görünür; başka bir kartın altında kalıp taşınamayanlar da.
Kapalı kartlar bunun dışında. "Oynanabilir" (kural, ekrandan ayrı: `oynanabilirKartlar`): kartın
kendisi ya da üstünde durduğu birlikte taşınabilir dizi o an kurala uygun bir yere gidebiliyor.
Klasikte açılanlarda ve temelde yalnız en üstteki kart alınabilir. Ayarlar'dan kapatılır (2).
Spider'da 26 Kasım'dan beri gri kuralı başka (Kemal: "Sıralı dizideyse gri olmasın"): aynı takımdan,
birer birer küçülerek sütunun sonuna kadar giden dizinin her kartı açık renkte kalır, o an gidecek
yeri olmasa da; yalnız sırayı bozan bir kartın altında kaldığı için taşınamayan açık kartlar gri olur
(`koyulasacakKartlar`, `tasinabilirMi`). En öndeki kart yine hiç koyulaşmaz. Klasik eski kuralda kalır (Kemal, 26 Kasım): o an hiçbir yere
gidemeyen açık kart koyu. Ayarlar'daki açıklama iki oyunu ayrı anar.

Oyuncu ne yapar, neden eğlenceli: kısa, kendi hızında bir düzen kurma işi; her el yeni bir
bulmaca, kaybetmenin cezası yok, yeni el bir dokunuş uzakta. Her elin ücretsiz geri al hakları ve
ipucu takılınca bırakmak yerine denemeyi sürdürtür. Kulüp evinin masası ve çiftliğin sesi bunu "bir
yerde oturup oyun açmak" hissine çevirir.

## 2. Ekranlar

### 2.0 Yeni ekran düzeni (Kemal, 30 Aralık 2026) · on iki ekran

Aşağıdaki eski maddelerle çelişen yerde bu başlık geçerlidir. Kalıplar `src/ekranlar/kaliplar.tsx`'te, kart dizilişleri (ana ekran, Açılış, Kazandın)
`src/ekranlar/Yelpaze.tsx`'te. İlk yedi ekran 1. bölümde, son beşi (Günlük, Deste, Albüm, Kazandın, Açılış) 2. bölümde geldi.

- **Ana ekran (Sahne):** üstte oyunun kendi kartlarıyla kurulan diziliş (altta bir kart arkası, üstünde beş açık kartlık yelpaze), altında oyunun
  logosu. Büyük düğme: yarım el varsa "Devam et · Spider · 1 renk", yoksa "Oyna" ve son seçilen oyun (yeni eli doğrudan açar). Altında üç düğme: Yeni
  oyun, Günlük, Deste (eski Özelleştirme). Sağ üstte Albüm (bugünkü Ben ekranı) ve Ayarlar; altlarında, yalnız kulüp etkinliği sürerken, "Kulüp 0/20"
  hapı. En altta Düzada Games. Günün tarihi ve yıldızı yalnız Günlük'te; en iyi puan Yeni oyun satırında ve Mola'da.
- **Yeni oyun (Sayfa):** Spider 1, 2, 4 renk ve klasik 1, 3 kart çekme tek listede, her satırın altında kısa niteleme ve varsa en iyi puan; altta "Oyna"
  düğmesi seçileni açar. Yarım el varken ana ekrandaki "Yeni oyun" önce "Yeni el mi?" diye sorar.
- **Oyun:** üstte yalnız Süre ve Hamle hapları (günlük ya da etkinlik elinde küçük işaretiyle), sağda Mola. Altta Geri al ve İpucu, kalan hak sayısıyla.
  Klasik solitaire aynı düzende. Üstte ve altta birer kart boyu boşluk (15 Kasım) kalktı. Sol el düzeninde Mola sola geçer.
- **Mola (Kâğıt):** süre durur. Puan, tamamlanan dizi (klasikte temeldeki kart), aşama ve en iyi puan; "Devam et"; Yeni el, Ayarlar, Ana sayfa.
  "Puanı göster" kapalıysa puan satırı görünmez.
- **Ayarlar (Kâğıt):** iki kapıdan aynı kâğıt (ana ekran, Mola); geri, gelinen yere döner. İlk sayfa: (müzik dosyası gelince Müzik; gelene kadar görünmez)
  Efektler, Ses seviyesi, Titreşim; sonra Nasıl oynanır, Görünüm (tema, yazı boyu, animasyonları azalt), Masa düzeni (sol el, sayaçları gizle, puanı
  göster, oynanamayan kartları koyulaştır, masa rengi, Deste kapısı), Dil, Hakkında (sürüm, destek, hukuk sayfaları, gizlilik seçenekleri, lisanslar).
- **"Yeni el mi?" (Kâğıt):** eski evet / hayır kutusunun yerine. Büyük düğme vazgeçer ("Ele dön"), el alttaki "Yeni ele başla" bağlantısıyla bırakılır.
- **"Hamle kalmadı" (Kâğıt; yalnız klasikte, kural değişmedi):** "Geri al · Son hamle · 3 hakkın var", "Yeni el", "Masaya bak".
- Telefonun geri tuşu her kâğıtta ve sayfada bir adım geri gelir. Animasyonları azalt açıkken kâğıt kaymadan gelir. Dokunulan her şey en az 44 piksel.
- **Günlük (Sayfa):** üstte ayın pulu ve aylar arası oklar, ayın adı ve yıldız sayısı, takvim (gün hücreleri köşeli; bugün kiremit, yıldızlı gün krem
  zeminde yıldız, gelmemiş gün soluk). Altında seçili günün satırı (Bugün, yıldızı alındı, yarım el rozetleri; oyun ve zorluk seçimi) ve kulüp etkinliği
  kutusu (etkinlik ekranını açar). Sayfanın altında hep görünen büyük düğme seçili günün elini açar: "Oyna", "Devam et" ya da "Yeniden oyna"; gün
  oynanamıyorsa soluk durur (1 Ocak 2027'den önce "Yakında", gelmemiş günde "Kilitli"). Kilit, yıldız, pul ve ay geçişi kuralları değişmedi.
- **Deste (Sayfa; eski Özelleştirme):** sekmeler Arka, Ön, Masa, Kutlama. Seçenekler oyunun kendi arkaları, yüzleri, masa renkleri ve kutlamalarıyla
  gösterilir; kilitliler kilitli, altında nasıl açılacağı yazar. "Dört renkli" anahtarı Ön sekmesinde (varsayılan kapalı). "Tamam" düğmesi yok: sol
  üstteki geri, gelinen yere döner (ana ekran, Ayarlar → Masa düzeni ya da masadaki Mola). Seçim dokununca kaydedilir (eskisi gibi).
- **Kulüp etkinliği (Sayfa; 1 Ocak 2027):** sağ üstte yuvarlak bilgi düğmesi ("Nasıl çalışır" krem kâğıdını açar). Ortada kalan süre ve yana kaydırılan
  kartlar (8.2), altında seçili karenin zorluğu. Sayfanın altında hep görünen büyük düğme: üstte karenin oyunu, altında "Oyna" ya da "Devam et"; kare
  seçilmeden soluk durur. Bitmiş etkinlikte "Kullan" ya da soluk "Kullanılıyor", sıradakinde "Süren etkinliğe dön".
- **Albüm (Sayfa; eski Ben):** sekmeler Pullar, Kart arkaları, İstatistik; sağ üstte seçili sekmenin sayısı (kazanılan ay pulu / koleksiyondaki ay
  pulu; açılan kart arkası / oyundaki etkinlik arkası). Eski Ben'in öteki satırları: Deste ve Ayarlar ana ekranda; Nasıl oynanır, Yardım (Nasıl
  oynanır'ın altında) ve Hakkında Ayarlar'da.
- **Kazandın (Sahne):** üstte oyunun kendi kartlarıyla diziliş (iki kart arkası, papaz, kız, vale, onlu, önde as), "Kazandın", oyunun adı, büyük süre.
  Sürenin altında yalnız doğru olan yazar: süre o oyun ve zorluğun en iyisiyse "En iyi süren", değilse "En iyi süren 3:10". Altında hamle, bu elin
  puanı, seri puanı, yeni aşama; seri puanı rekorsa "En iyi seri puanın" (30 Aralık; önce "Yeni en iyi" yazıyordu, süreyle karışıyordu), günün yıldızı, ayın pulu, büyük pul, etkinlik sonucu, ödül satırı. Düğmeler: "Yeni el"; Yeni
  oyun, Ana sayfa, Günlük. Günlük elde "Takvime dön" ve "Ana sayfa"; etkinlik elinde "Etkinliğe dön" (arka açıldıysa önce "Şimdi kullan") ve "Ana
  sayfa". Seçili kutlama canlandırması Kazandın'dan önce oynar (değişmedi).
- **Açılış (Sahne):** kart dizilişi (bir kart arkası, sekizli, papaz, kız, vale, önde as), logo, "Solitaire · Spider", "Başla", altta Düzada Games,
  şirket ve sürüm. Yükleme çubuğu konmadı: oyun açıldığında her şey yüklüdür, sahte bekleme yok. Açılışta geri tuşu krem kâğıtta "Çıkmak istiyor
  musun?" diye sorar: büyük düğme "Hayır" (kalır), altında "Evet".
- Tanıtım yerlerindeki kartlar (ana ekran, Açılış, Kazandın) masadaki kartın aynısıdır ve "Dört renkli" açık olsa da kırmızı ve siyah görünür; tek yerden
  (Yelpaze) sağlanır. Deste sayfasındaki önizlemeler seçenekleri, Albüm ve Etkinlik ödül arkalarını gösterir.
- **Kenar payı:** on iki ekranın hepsinde yanlarda en az 16 (masada 12), üstte ve altta çubuk payına ek 12 piksel; ayrıntı kararların geçmişinde.
- Tema ayarı (açık / koyu) yeni ekranları değiştirmez: sayfalar hep koyu, kâğıtlar hep krem. Ayar yerinde durur; bugün yalnız
  reklam kutusunda işe yarar (Etkinlik ekranı 1 Ocak 2027'de Sayfa oldu). Tema kararı bütün oyunlar için birlikte verilecek (Kemal, 30 Aralık 2026).

Dikey, kısa ve derli toplu; boş delik kalmaz, ekrana yayılmaz (Kemal'in DK Lite kuralı, burada da
öneri). Her ekran Türkçe ve İngilizce; İngilizcede yazı uzayabileceği için düğmeler buna göre
bırakılır (öneri).
- **Açılış:** Kems Company, sonra masa. Uzun açılış videosu yok. Alt satıra Sürek Kulübü izi konmaz
  (Kemal, 1 Aralık).
  Ortada kart yelpazesi, oyunun adı "Düzada Cards Club" ve altında "Solitaire · Spider" (Kemal, 15 Kasım gece).
  8 Aralık (Kemal: "çok basit, en azından yazı ortalansın"): yazı her iki yönde ortalı, adın altında kısa kiremit
  çizgi, hafif ışıklı lacivert zemin; şirket ve sürüm satırı ekranın dibinde.
- **Geri tuşu (Kemal, 8 Aralık: "Geri tuşu çalışmıyor"):** telefonun geri tuşu ya da geri kaydırma oyunun içinde
  bir önceki yere döner: önce açık pencere kapanır (Ayarlar, Özelleştirme, eli bırakma sorusu, geri al kutusu,
  etkinliğin "Nasıl çalışır"ı, deneme kodu), sonra masadan ana ekrana (yarım el saklanır, "Oyuna devam et"
  çalışır), oyun seçiminden ve etkinlikten geldiği sekmeye, Ben'in alt sayfasından Ben'e, öbür sekmeden Ana ekrana,
  Ana ekrandan açılışa. Eskiden oyun tarayıcının geçmişine hiç kayıt koymadığı için geri tuşu oyundan çıkıyordu.
  Kod `src/oyun/geriYigini.ts`.
  **8 Aralık, ikinci kural (Kemal: geri hiçbir zaman oyunu kapatmaz):** açılışta geri tuşu küçük bir "Çıkmak istiyor
  musun?" sorusu açar (Evet / Hayır). Hayır, boşluğa dokunma ya da bir geri daha: soru kapanır, açılışta kalınır. Evet:
  oyundan önceki sayfaya dönülür (önceki sayfa yoksa telefon ne yapıyorsa o). Ana ekrandan açılışa adımı kaldı (akışa en
  az dokunan). Hakkında'da açık metin (gizlilik, koşullar, KVKK, lisanslar) ve takvimde açık oyun seçimi de geri ile
  kapanır. El kazanılınca (kazanma hareketi ve oyun sonu kutusu, ödül akışı) geri tuşu etkisizdir; devam kutudaki
  düğmelerle. Sayfa yenilense de geri tuşu oyunu baştan yüklemez, "Evet" yine oyundan önceki sayfaya döner.
- **Tema (Kemal, 8 Aralık):** Ayarlar → Görünüm → Tema: Açık, Koyu, Sistem (varsayılan Sistem: telefonun koyu modu).
  Koyu temada menü ekranları ve pencereler koyu lacivert zemin, bloklar bir ton açık, yazı krem; masa, kartlar ve
  oyun sonu kutusu aynı kalır. Seçim telefonda hatırlanır.
- **Alt sekmeler (Kemal, 15 Kasım):** altta üç sekme: ana ekran, mücadeleler, ben. Masada sekmeler
  görünmez (Kemal, 15 Kasım; masa tam ekran). Masadan "Ana ekran" ile çıkınca geri gelir (7. paket).
- **Ana ekran (Kemal, 15 Kasım; görünümü 8 Aralık'ta canlandı, "renksiz, ölü duruyor"):** üstte açık zeminli iki
  kart (günlüğün şeridi ve simgesi kiremit, etkinliğinki lacivert), ortada lacivert sahne (soluk kart simgeleri,
  ad, kiremit çizgi, en iyi puan kutuda), gölgeli kiremit düğme. Koyu temada kartlar koyu. Eski tarif:
  üstte günlük mücadele ve etkinlik kartları; ortada oyunun adı
  (Düzada Cards Club) ve en iyi puan (en yüksek seri puanı; 8.3); altta "devam et" (yarım el varsa) ve
  "yeni oyun". El yarımken "yeni oyun"a dokununca önce onay sorusu çıkar (aşağıda, "Eli bırakma").
  **Yapılan (7. paket):** üstte "Günlük mücadele" ve "Kartpostal etkinliği" (değişti, Kemal 1 Aralık:
  "Kulüp etkinliği", 8.2) kartları "Yakında"
  (8. ve 9. paket; **8. paketle** "Günlük mücadele" kartında bugünün tarihi ve "Oyna", bugün
  kazanıldıysa yıldız ve "Takvim"; **1 Aralık'tan beri** (Kemal) karta ya da "Oyna"ya dokununca oyun
  doğrudan açılmaz, Mücadeleler'deki takvim bugün seçili açılır, el oradan oynanır; DK Lite'taki
  "Günlük Bölüm" düğmesiyle aynı); ortada küçük kart yelpazesi, oyunun adı (Düzada Cards Club), "En iyi puan" ve hangi oyunun
  puanı olduğu (yarım el varsa onun, yoksa son seçilen oyun ve zorluk; öneri); altta "Oyuna devam
  et" (yarım el yoksa soluk, altında "Yarım el yok") ve "Yeni oyun". Soruya "Evet" denirse yarım
  el silinir, o oyunun serisi biter, oyun seçimi açılır; "Hayır" denirse soru kapanır, ana ekran
  kalır (öneri).
  **1 Aralık düzeni (Kemal, referans karşılaştırması soru 4–6):** iki kart yan yana kalır, her birinin
  başında kodla çizilen küçük simge (takvim; kartpostal). Etkinlik gelince kartında etkinliğe kalan
  süre yazar; etkinlik yokken "Yakında" (uydurma süre yok). **Değişti (Kemal, 1 Aralık; 8.2):** sağdaki
  kart "Kulüp etkinliği": karelere bölünmüş kart simgesi, kalan gün, açılan kare (x/20) ve "Oyna";
  dokununca etkinlik ekranı açılır. Bütün etkinlikler bitince "Sıradaki etkinlik yakında". Ortada yelpaze, ad ve en iyi puan kutusuz
  ("En iyi puan · oyun · zorluk" küçük, altında puan büyük); ortadaki bölüm kalan alanın ortasında
  durur. Düğmeler altta, başparmak hizasında. Yarım el yoksa "Oyuna devam et" görünmez, "Yeni oyun"
  tek kiremit düğme; yarım el varsa "Oyuna devam et" kiremit, "Yeni oyun" krem zeminde ince lacivert
  çerçeveli (ikincil).
- **Oyun seçimi:** "yeni oyun"a dokununca açılır (öneri; 7. pakette böyle). Alttaki "Ayarlar"
  ayarları, "İstatistik" Ben sekmesindeki istatistiği açar; "Paketler" yakında. Altta sekmeler görünür. Alt alta iki kart: Spider (üstte),
  klasik solitaire (Kemal, 15 Kasım). Her birinin altında zorluk seçimi (1/3 kart; 1/2/4 renk).
- **Mücadeleler sekmesi:** günlük mücadelenin takvimi ve kulüp etkinliği (8.1 ve 8.2; en alttaki
  "Kartpostal etkinliği · Yakında" kartı 1 Aralık'tan beri Kulüp etkinliği kartı, ana ekrandakiyle aynı).
  7. pakette yer tutucu: iki "Yakında" kartı ve "[YER TUTUCU]". **8. paketle:** üstte ayın adı ve
  "yıldız/gün sayısı", Pazartesi'den başlayan takvim (kazanılan günde yıldız, bugün vurgulu,
  gelecek günler soluk ve kilitli), önceki aylara ok; altta seçili günün oyunu, zorluğu ve
  "Oyna"; en altta "Kartpostal etkinliği · Yakında".
  **1 Aralık düzeni (Kemal, referans karşılaştırması soru 1–3):** takvim kartının başında görülen ayın
  pulu, iki yanında aylar arası oklar; ay tamamlandıysa pul renkli, tamamlanmadıysa soluk (onaylı
  görseli varsa görseli, yoksa yer tutucu çerçeve). Altında solda ay ve yıl, sağda yıldız ve "x/y gün".
  Günler yuvarlak: kazanılan gün krem daire içinde kiremit yıldız, bugün kiremit dolu daire, geçmiş
  kazanılmamış gün krem rakam (oynanır), gelecek gün soluk ve kilitli; seçili gün krem halkayla belli.
  Altta seçili günün tarihi, oyun ve zorluk tek satır ("Spider · 1 renk"; dokununca iki sıra seçenek
  açılır, zorluk seçilince kapanır) ve tam genişlik "Oyna".
- **Ben sekmesi (Kemal, 15 Kasım):** ödüller (pul koleksiyonu ve kartpostal koleksiyonu (değişti, Kemal
  1 Aralık: "Kart arkaları" kartı, 8.2); aylık
  ödüllerin yerine 15 Kasım akşam pul koleksiyonu geldi, 8.1), ayarlar,
  nasıl oynanır, yardım, oyun hakkında, gizlilik. İstatistik ve paketlerin yeri: öneri, bu sekme;
  karar Kemal'in. **Yapılan (7. paket):** en üstte "Ödüller" (aylık ödüller ve kartpostal
  koleksiyonu, ikisi boş yer tutucu); altında İstatistik, Ayarlar (5. paketteki ekran üstüne
  açılır), Nasıl oynanır; sonra Yardım, Oyun hakkında, Gizlilik (yer tutucu). Satıra dokununca
  sayfa açılır, "Geri" listeye döner. Paketler henüz bu sekmede yok (13. paket).
  **Pul koleksiyonu (Kemal, 1 Aralık; referans karşılaştırması soru 7):** 3+1 düzeni aynı; her aylık
  pulun altında ayın adı, süren ayın pulunun altında ince kiremit ilerleme çizgisi ve "x/y gün".
- **Masa:** (7. paket: alt şeritteki dördüncü düğme "Oyun seçimi" yerine "Ana ekran"; soru sormadan
  masadan çıkar, el saklanır; öneri.) **Kart hareketleri (Kemal, 15 Kasım telefon yorumları):** yeni
  elde kartlar desteden masaya teker teker, hızlı uçarak dağılır (Spider'da "Dağıt"taki on kart da;
  klasikte sütunların kartları); dağıtım sürerken dokunma kapalı, masaya tek dokunuş dağıtımı hemen
  bitirir; kaldığı yerden açılan elde hareket yok. Spider'da tamamlanan sıra en alttaki astan
  başlayarak teker teker "Tamamlanan diziler"e akar, bu sırada da dokunma kapalı. Süreler tek yerde,
  ayar dosyasında (`src/oyun/ayarlar.json` → hareket; öneri, Kemal ayarlar): Spider açılış dağıtımı
  1,8 saniye, akış 0,7 saniye. Telefonda akıcı olsun diye kartlar yalnız "transform" ile yer
  değiştirir; telefonun "hareketi azalt" tercihi açıksa hareketler atlanır. Üstte ince bilgi satırı (süre, hamle; ayarda açıksa puan ve aşama; küçük ve sessiz, kapatılabilir; sonunda küçük ayar düğmesi, 5. paket), ortada oyun
  alanı, arkada seçili masa (kulüp evi ya da Sade Meyhane), altta başparmak hizasında ince bir
  şerit: geri al, ipucu, yeni el, menü. Deneme elinde bilgi satırında küçük, sessiz bir "deneme"
  izi (öneri). Bilgi satırında o anki aşama da görünebilir (öneri; "Aşama 1, 2, 3…", 8.3).
  **1 Aralık düzeni (Kemal, referans karşılaştırması soru 9):** üstte solda oyun ve zorluk, sağda iki
  küçük düğme (Özelleştirme ve Ayarlar); altında puan ortada büyük, onun altında süre, hamle ve aşama
  tek satır; sağda küçük "En iyi" ve o oyun ve zorluğun en iyi puanı. "Sayaçları gizle" süre ve hamleyi,
  "puanı göster" kapalıyken puan, aşama ve en iyi görünmez.
- **Eli bırakma (Kemal, 15 Kasım):** el yarımken "yeni oyun"a dokununca kısa bir onay sorusu
  çıkar; anlamı "eli bırakıyor musun, serin biter". Metni (1 Aralık): "Bu eli bırakıp
  yeni oyuna geçmek istiyor musun? Serin biter."; Kemal değiştirebilir. "Evet" denirse yeni el başlar; bırakılan el kaybedilmiş sayılır ve seri
  biter (8.3). "Hayır" denirse oyuncu ele döner. Sessiz ve kısa; uyarı dili, ünlem yok (ton).
  Masadaki "yeni el" ve "oyun seçimi" düğmeleri de aynı soruyu sorar (6. paket; öneri). Hiç hamle
  yapılmamış elde soru çıkmaz (öneri). Düğmeler "Evet" ve "Hayır".
- **Oyun sonu:** kartlar masada kısa bir hareketle toplanır; süre, hamle, puan ve en iyi puan,
  istatistik; "yeni el" ve "oyun seçimi". Kazanınca puan bir sonraki ele taşınır ve yeni aşama
  gösterilir (Kemal, 15 Kasım; 8.3); "yeni el" serinin bir sonraki elidir. Kazanmayınca seri biter,
  puan sıfırdan başlar (Kemal, 15 Kasım); "yeniden dene" ve "yeni el"; başka ceza yok.
  ~~Telefon uygulamasında el bitince reklam burada girer (Kemal, 15 Kasım; sıklığı [Kemal]; 5.
  bölüm).~~ (geçersiz, 9 Aralık): oyun sonunda zorunlu reklam yok; oyun ortasında da yok; web deneme sürümünde hiç yok. Deneme elinin
  sonunda masa ya da deste kendi seçilene döner; yanında sessiz bir "paketi aç" bağlantısı olabilir
  (öneri; baskı dili yok).
- **Paketler:** iki sekme, desteler ve masalar. Desteler sekmesinde 12 paket deste (beş mahallenin
  her biri için ikişer, 2 renk destesi; ikişerli seriler halinde), masalarda Sade Meyhane (Kemal,
  15 Kasım gece). Masa ve deste ayrı paketler. Web denemesinde hepsi açık (Kemal, 15 Kasım akşam);
  hangilerinin kilitli geleceği yayın sürümünden önce konuşulacak. Her paket büyük önizlemeyle; sahip olunan "kullan", olmayan "aç" (fiyat: veri
  yok) ve yanında sessiz bir "reklam izle, bir el dene" (Kemal, 14 ve 15 Kasım; 5. bölüm).
  ~~Reklamsız paket burada.~~ (geçersiz, 9 Aralık): reklamsız paket satılmaz. Web deneme sürümünde "aç" ve "reklam izle" düğmeleri gerçek değildir
  (5. bölüm). Sürek Kulübü destesinin kartında fiziksel desteye küçük, sessiz bir bağlantı olabilir
  (öneri; satış yeri ve metni Kemal'in).
- **Özelleştirme (Kemal, 1 Aralık; referans karşılaştırması soru 10):** masadaki küçük düğmeden, Ben
  sekmesinden ve Ayarlar'daki "Deste" kısayolundan açılan tek sayfa. Üç sekme: Masa · Kartın önü ·
  Kartın arkası; her sekmede önizlemeli ızgara, seçilende kiremit çerçeve ve işaret. Yalnız oyunda
  olan seçenekler: masa tek (düz lacivert; 5 Aralık'tan beri dört renk, 0. bölümdeki geçmiş), kartın önü tek (sade), kartın arkası Sürek Kulübü destesi ve
  sade deste. Paketler (13. paket) bu sayfanın içinde açılacak; 1.0'da "Paketler · Yakında" satırı yok (Kemal, 7 Aralık). Seçenek listesi
  `src/oyun/ozellestirme.ts`'te; her seçenek bir kilit durumu taşıyabilir. **1 Aralık (Kemal; 8.2):**
  Kartın arkası sekmesinde Sürek ve sade destenin ardından 19 kulüp etkinliğinin arkası gelir; ızgarası
  bitene kadar soluk ve kilitli ("Etkinlikle açılır", süren etkinlikte açılan kare sayısı), bitince
  seçilebilir.
- **Ayarlar (öneri):** ses ve mahalle sesi ayrı ayrı, dil (Türkçe / İngilizce), sol el düzeni,
  sayaçları gizle, deste seçimi. **Titreşim** ve **"her hamlede puanı göster"** (Kemal, 15 Kasım).
  Ayarlar Ben sekmesindedir.
  **Yapılan (5. paket, `ajans/ayarlar-dil`):** Ben sekmesi gelene kadar ayarlar oyun seçimindeki
  "Ayarlar" düğmesinden ve masanın üst satırındaki küçük düğmeden açılır; ekranın üstüne gelir,
  kapanınca el kaldığı yerden sürer. Üç bölüm: ses ve titreşim (ses, mahalle sesi, titreşim; ses
  paketi gelince çalışır; **1.0'da gizli** (Kemal, 7 Aralık): kodu ve kaydı duruyor, ekranda görünmez), masa (sol el düzeni, sayaçları gizle, her
  hamlede puanı göster; telefon yorumlarıyla "oynanamayan kartları koyulaştır", varsayılanı açık),
  dil ve deste (Türkçe / English; deste şimdilik yalnız sade deste).
  Değişiklik anında geçerli olur ve telefonun tarayıcısında saklanır. Sol el düzeninde alt şeritteki
  düğmeler ve deste yer değiştirir (Spider'da deste sola, tamamlanan diziler sağa; klasik
  solitaire'de üst sıra ayna gibi: deste solda, temel yığınlar sağda). Sayaçları gizle: süre ve
  hamle görünmez. Puanı göster kapalıysa puan ve aşama görünmez (oyun sonu kutusunda puan yine
  görünür). Varsayılanlar (öneri): sesler açık, sağ el, sayaçlar ve puan görünür; dil telefonun
  diline göre.
  **1 Aralık:** deste seçimi Özelleştirme'ye taşındı; Ayarlar'da "Deste" satırı Özelleştirme'yi açar.
  **8 Aralık (çıkışa hazırlık):** gruplar Ses (Müzik, Efektler, Ses seviyesi; "Sesler yakında") · Titreşim ("Web'de
  iPhone Safari titreşimi desteklemez") · Görünüm (Tema, Yazı boyu, Animasyonları azalt) · Masa (sol el, sayaçlar, puan,
  koyulaştır, masa rengi, Deste kısayolu) · Dil · Hakkında (alt sayfa). Ses ve titreşim `src/ses/ses.ts`'te: müzik ve
  efekt ayrı kanal, ortak seviye; kanal kapalıysa ya da seviye 0'sa hiçbir şey çalmaz; ses dosyası yokken sessiz.
  Titreşim kart taşınınca, eşleşmede (Spider'da dizi, klasikte temel) ve kazanınca; süreleri DENEME.
  **8 Aralık (Kemal, titreşim desenleri):** (1) **Dağıtma:** kart dağıtılırken her kart masaya düştüğü an çok hafif bir
  tık (7 ms); art arda kartlarda üst üste binmez (iki kart arası yaklaşık 29 ms). Spider'ın açılışı (54), "Dağıt" (10)
  ve klasiğin açılışı (28) kart sayısı kadar tık. Kart hareketi aynı; tık yalnız onun zamanlamasını izler. (2)
  **Kazanma:** el kazanılınca belirgin ama abartısız kutlama: üç vuruş, sonuncusu biraz uzun (30 · ara 50 · 30 · ara
  50 · 70 ms). İkisi Kemal onaylı; Ayarlar → Titreşim'e bağlı, varsayılan açık; "Animasyonları azalt" açıkken de
  çalışır. Kart taşıma (10 ms) ve dizi / temel tamamlama (30 ms) DENEME kalır (Kemal'e soru, 7. bölüm). Web'de iPhone
  titreşimi desteklemez; Android'de ve ileride telefon uygulamasında çalışır. Yazı boyu Büyük:
  menü ve bilgi yazıları büyür, masa değişmez. Animasyonları azalt: Sistem telefonu izler, Açık hep azaltır, Kapalı
  telefon ayarı açık olsa da oynatır. Sürüm satırı ve gizli deneme anahtarı Hakkında'ya taşındı (13 Aralık'tan beri iki aşamalı).

## 3. Düzada masası

Masa, kanonda olan bir Düzada mekânıdır; kart oyunu mekânı anlatmaz, yalnız havasını taşır.
Mekân adları yalnız künyede konmuş olanlardır; yenisi yok. İngilizce sürümde yer adları
çevrilmez, olduğu gibi yazılır (öneri).

### 3.1 İlk masa: Küçükçetmi Çiftliği kulüp evi (Kemal, 14-11-2026)

Künyede olanlar (yalnız bunlar kullanılır):
- Küçükçetmi Çiftliği Sürek Kulübü'nün evidir; **çiftlik evi kulüp evidir** (künye, Ada hayatı · 4).
- Çiftlik'in **iç tarafında, tepeye yakın, kıyıdan uzak** (künye, Ada hayatı · 7). Yani masadan
  deniz görünmez; zeytinlik ve yamaç görünür (çıkarım).
- Çiftlik Mahallesi'nde evler **taş, avlulu çiftlik evleri** (künye, Ada hayatı · 2).
- Çevrede **zeytinlikler** (asırlık ve yeni karışık), Ada Tepesi yamaçlarında arıcılık ve çam balı
  (künye).
- Kulüp av bıraktıktan sonra **nişancılık, doğa yürüyüşleri, Kangal yetiştiriciliği**; aynı
  zamanda **bir buluşma yeri** (künye). **Eski av tüfekleri hâlâ durur** (Kemal, 4 Kasım; ortak
  kurallar).
- Kulübün resmî amblemi **Kangal**; ayrıca yazı ve KÇ monogramı var (künye, logolar).
- **Sürek geleneği kış başı** (künye, şenlik takvimi).

**Künyede yok:** kulüp evinin iç düzeni (oda, şömine, mobilya, masanın kendisi), masanın içeride
mi avluda mı durduğu, evin rengi ve kat sayısı. Bunlar uydurulmaz; görsel taslakta Kemal'in
seçtiği öğeler kullanılır.

**Masada görünecekler (Kemal, 14 Kasım):**
- Taş, avlulu çiftlik evi ve avlu.
- Kangal (köşede ya da avluda).
- Zeytinlik ve yamaç manzarası; kıyıdan uzak, **deniz görünmez**.

Kemal bu turda seçmedi: duvarda eski av tüfekleri; küçük KÇ monogramı ya da Kangal amblemi. Masa
görselinde bunlar yer almaz (sonra istenirse eklenir).

Ses (öneri, künyeden): Kangal'ın uzaktan sesi, avlu, zeytinlik rüzgârı, arılar (ilkbahar/yaz).
Av tüfeği sesi yok (ton ve kulübün bugünkü hâli; öneri).

### 3.2 İlk kilitli masa: Sade Meyhane (Kemal, 15 Kasım gece)

**15 Kasım:** Sade Meyhane masasına **görseli gelince karar verilecek** (Kemal). O zamana kadar
oyunda ve paketler ekranında yok; aşağıdaki bilgiler görsel işi için kayıttır.

**İlk sürümün kilitli masası Sade Meyhane** (Kemal, 15 Kasım gece). Ödüllü reklamla bir el
denenir, paket olarak açılır (telefon uygulamasında; fiyat: veri yok). İlk masa kıyıdan uzak,
deniz görmeyen bir yer; Sade Meyhane koya bakan yamaçta olduğu için iki masa birbirinden ayrılır.

Künyede olanlar (yalnız bunlar kullanılır):
- İskele Mahallesi'nde bir meyhane (künye, yerler listesi).
- **Kemsköy Caddesi'nde değil: otelin yanında, koya bakan yamaçta** (Kemal, 8 Kasım 2026: harita
  doğru; künye).
- Binası **eski zeytinyağı fabrikasının taş binası**. Fabrika İskele tarafında, 19. yüzyıl sonu ile
  1920'ler arasında kuruldu, 1950–1970'lerde kapandı (künye). Çiftlik'teki kooperatif fabrikası
  ayrı bir fabrikadır; karıştırılmaz (Kemal, 22 Ekim; künye).
- Fabrika kapandıktan sonra bir süre boş kaldı, **1980–1990'larda meyhane oldu** (künye, mekânlar).
- **Yıl boyu açık**; İskele'de gece hayatı yıl boyu, kışın sakin (künye).
- Sahibi **Eylül Alimyeri**; Dondurmacı Kızlar'ın da sahibi (künye).
- Ad: "Sade Meyhane" (Kemal, 8 Ekim); eski metinlerdeki "Sade Meze" adı değişti, takma adıdır
  (künye).

**Künyede yok:** meyhanenin iç düzeni (salon, masalar, bahçe ya da teras olup olmadığı), masanın
içeride mi dışarıda mı durduğu, binanın rengi ve kat sayısı, fabrikadan kalan bir iz (makine,
taş, baca) olup olmadığı, sofrada ne olduğu. Bunlar uydurulmaz; masada görünecekler Kemal'in
seçimidir (görseli gelince; Kemal, 15 Kasım). Görsel işinden önce yeri künyede ve vikide yeniden okunur, haritadaki
konumuna bakılır (ortak kurallar, "Çizmeden önce yerine bak").

Ses (öneri, künyeden): koy, akşam sofrası uğultusu (sessiz, uzak). Müzik ya da kalabalık sesi yok
(ton; öneri).

Öneri bağ: Sade Meyhane İskele'de olduğu için, renk bağında kupa (İskele) figürleri bu masada öne
çıkabilir. Karar Kemal'in.

### 3.3 Sonraki masa adayları

Kalanlar sonraki paketlerdir; sırası Kemal'in. Kaynak: künye.
1. **Merkez kahvehanesi** (Merkez): meydan, çınar, taş çeşme; Dirlik'in deplasman maçları burada
   izlenir. Ses: çay bardağı, çeşme suyu, meydan.
2. **Liman sahili** (Liman): feribot, balık hali, martılar; akşamları son feribota kadar canlı.
   Ses: martı, motor, iskele.
3. **Taraftar Birahanesi** (Stadyum): plaja bakan kıyıda, maç öncesi buluşma yeri. Ses: dalga,
   uzaktan tribün.
4. **The Imperial Kemsköy** (İskele): otelin içi (lobi ya da sol kuledeki restoran). Ses: sakin iç
   mekân, uzaktan deniz.
5. **Deniz Feneri** (Liman): limana bakan fener. Ses: rüzgâr, deniz.

Görsel işinden önce her masanın yeri künyede ve vikide yeniden okunur (ortak kurallar, "Çizmeden
önce yerine bak").

Öneri bağ: masa ile destenin mahalle renkleri eşleşebilir (maça Liman, kupa İskele, karo Çiftlik,
sinek Merkez; Stadyum jokerde ya da kutuda). İlk masa Çiftlik olduğundan kulüp evinde karo
figürleri öne çıkabilir. Karar Kemal'in.

Mahallenin sesi (öneri): sessiz, döngülü bir ortam sesi; müzik yerine ya da altında. Kart sesleri
(dağıtma, çevirme, yerleştirme) yumuşak. Ses ayrı ayrı kısılabilir. Mevsim ve saat (gündüz/akşam)
değişimi ilk sürümde değil, ileride aday.

## 4. Desteler

Kemal (14-11-2026): "Desteler olsun işte ama biri bizim satacağımız destelerden olsun." Oyunda
birden çok deste seçilebilir; biri Kems'in satacağı fiziksel deste.

**Değişti (Kemal, 8 Aralık 2026):** Sürek Kulübü destesi oyundan kalktı ("çok karışık"); oyunun arkaları 4.2'deki
renk geçişli arkalar ve sade deste, hepsi ücretsiz ve açık. Aşağıdaki eski karar geçmiş için duruyor.

**İlk sürümün desteleri:** Sürek Kulübü destesi ücretsiz ve varsayılan + sade deste ücretsiz
(Kemal, 14 Kasım) + 12 paket deste: beş mahallenin her biri için ikişer deste ve 2 renk destesi
(Kemal, 15 Kasım akşam; 4.2'de 3. madde). Web denemesinde hepsi açık.

### 4.1 Sürek Kulübü destesi (kesin: Kems'in satacağı deste)

**Oyundan kalktı (Kemal, 8 Aralık 2026: "çok karışık, anlaşılmıyor").** Aşağıdakiler fiziksel destenin kararları olarak
duruyor; oyunda Sürek arkası, desen ve renk seçimi yok (4.2'deki renk geçişli arkalar yerine geldi). Oyuna geri dönmesi
Kemal'in kararı.

İskambil kararlarına (14-11-2026) bağlı; oyun desteyi değiştirmez, aynen kullanır.
- **Renk ↔ mahalle:** maça Liman, kupa İskele, karo Çiftlik, sinek Merkez. Stadyum jokerde ya da
  kutuda yer alabilir.
- **Figürler (papaz, kız, vale):** vikideki kişiler ve mahallenin adsız tipleri birlikte; olmazsa
  adsız kişiler tasarlanır, beğenilirse karakter olur (Kemal). Oyun figürlere ad, hikâye yazmaz.
- **Jokerler:** Kangal ve sarman kedi. Klondike ve Spider'da kullanılmaz; desteyi açınca ya da
  paketler ekranında görünür, ilerideki oyunlarda kullanılır.
- **Kulüp izi:** arka yüz ve kutu, as kartları, maça ası özel; minik logolar ve dokunuşlar,
  boğmadan (Kemal). Arka yüz "şovlu", ortasında illüstrasyon.
- **Arka yüz ve iki set** (Kemal, 24 Kasım: "iki desteyi otomatik ata, farklı renklerde aynı desende
  olsun"): ince dikey şerit, ortada krem oval içinde siyah Kangal. Klasik iskambildeki iki deste gibi
  iki set: 1. set lacivert-kiremit, 2. set ege-kırmızı. Spider iki seti birlikte, klasik solitaire
  yalnız 1. seti kullanır. Oyuncu set seçmez; set kartın kendisinden gelir.
- **Desen ve renk seçimi** (Kemal, 5 Aralık: "Canva masasındaki seçtiklerim" oyuna girsin): Canva masasındaki "Bütün kart
  arkaları · Sürek V3 (devam)" sayfalarında 24 Kasım'da seçilen 15 desen (V3 sade şerit; D2, D3, D6, D7 şerit düzenleri;
  E1 çapraz kulüp şeridi, E2 dama, E3 harlequin, E4 tavla, E5 Ege meander bordür, E6 ekose, E7 güneş ışını, E8 bandana,
  E9 dalga, E10 çini karo) × 5 renk (lacivert-kiremit, yeşil-bal, ege-kırmızı, kestane-safran, lacivert-mercan; V3'ün
  lacivert-mercanı yok). Özelleştirme → Kartın arkası'nda Sürek seçiliyken desen ve renk seçilir; hepsi açık, varsayılan
  V3 lacivert-kiremit. Spider'ın 2. seti aynı desen, eş renk (onaylı 7 Aralık): lacivert-kiremit ↔ ege-kırmızı, yeşil-bal ↔
  kestane-safran, lacivert-mercan → ege-kırmızı. Kodlar ve betimler Canva sayfasındaki gibi; ad değil. Sayfadaki not:
  "taslak; baskıya girmeden onaylanacak" (fiziksel deste için).
- **Renkler:** kulüp paleti bu deste için esner, daha renkli ve şovlu (Kemal).
- **Oyundaki yeri:** fiziksel destenin oyundaki eşi; oyun destenin vitrini olur. **Ücretsiz ve
  varsayılan deste** (Kemal, 14 Kasım): oyuncu oyunu ilk açtığında bu desteyle oynar.
- **Çizim stili:** "gün gün dener bakarız" (Kemal). Bitene kadar oyun aşağıdaki sade desteyle
  yapılabilir.

### 4.2 Öbür desteler

1. **Sade deste** (ilk sürümde, ücretsiz; Kemal, 14 Kasım): klasik, çizimsiz, köşede büyük değer
   ve takım simgesi, kırmızı ve siyah. Dikey ekranda, özellikle Spider'ın dar on sütununda en
   okunaklısı. Sürek Kulübü destesinin çizimleri bitmeden de oyun bununla oynanabilir. Arka yüzünde
   yalnız minik bir kulüp ya da Kems izi olabilir (öneri).
2. **Sade destenin dört renkli hâli:** her takım ayrı renk (ayarlarda seçenek); renk ayrımı zor
   olan oyuncu için. Erişilebilirlik ayarı olduğu için kilitlenmez (öneri). **Oyunda (5 Aralık):**
   Özelleştirme → Kartın önü'nde dört seçenek: Sade · Dört renkli · İri köşeli · Dört renkli, iri köşeli
   (8 Aralık 2026'dan beri yerine aşağıdaki dört tarz; dört renkli her tarza açılan anahtar).
   Dört renkli: maça siyah, kupa kırmızı, karo mavi, sinek yeşil (mavi ve yeşil onaylı 7 Aralık; yeşil
   Derin Çam Yeşili'nin koyusu, mavi kitte olmadığı için lacivertten ayrılan orta mavi). İri köşeli: köşedeki
   değer ve simge yaklaşık %20 büyük, ortadaki simge biraz küçük (Spider'ın dar sütunları için). Hepsi açık.
   Ön yüz ile arka yüz ayrı seçilir; Sürek destesinin resimli ön yüzleri gelince bu listeye satır olarak girer.
   **Yeni çizim (Kemal, 8 Aralık 2026: "iç yüzler çok zayıf"):** dört seçenek aynı, çizim yeni. Köşede kalın değer ve
   dolgun takım simgesi (kodla çizilen şekil; telefonun ince karakteri ya da renkli simgesi değil). Gövdede sayı
   kartlarında klasik simge dizilimi, simgelerin hepsi dik ve birbirine değmez (alt yarıyı klasik iskambildeki gibi ters
   çevirmek telefonda karıştırıyordu: ters maça kupaya, ters kupa sapsız maçaya benziyordu; 8 Aralık ön eleme); maça ve
   sineğin sapı kalın ve geniş tabanlı; asta ortada tek büyük simge; J, Q, K'de takım renginde
   dolu pano, içinde ince açık çizgi, iri harf ve iki küçük simge (ad, kişi, logo yok; başka destenin çizimi kopyalanmadı).
   Kartın zemini marka kitinin kâğıdı (#FAF8F5), kenarı biraz koyu. Masada üst üste binen kartlarda gövde, görünen
   şeridin altından başlar: üstteki kartta yalnız köşe görünür, yarım simge görünmez (Spider'ın kısa kartında gövde
   küçülür). Çok küçük kartta (Özelleştirme'deki minik masa) gövdede tek simge.
   **Dört tarz (Kemal, 8 Aralık 2026; yukarıdaki çizimin ve kısa süren Kennard denemesinin yerine).** Örnek alınan
   oyunun çizimi, düzeni, adı kopyalanmadı; yalnız fikir: birden çok tarz, iri köşe, ortada tek büyük simge. Ortak:
   parlak beyaz zemin (#FFFFFF), ince kenar, hafif gölge; köşe yalnız sol üstte: iri değer ve hemen sağında takım simgesi
   (Spider'ın 10 dar sütununda da okunur; üst üste binen kartta görünen şey tam bu köşe). Değerin çizgi harfleri, takım
   simgeleri ve sayı kartlarının dizilimi Adrian Kennard'ın CC0 destesinden (`docs/lisanslar.md`). Kırmızı canlı #D3263A
   (beyazda 5,1:1; en az 4,5:1 istendi), maça ve sinek gerçek siyah #111111 (Kemal, 30 Aralık 2026; önce lacivertti). Asta her tarzda tek büyük simge.
   - **İri ve sade** (varsayılan): köşe en büyük (değer kart eninin ~%48'i), gövdede tek büyük simge; J, Q, K'de de
     yalnız simge, resim yok. En okunaklısı.
   - **Klasik resimli:** köşe biraz küçük (~%38), sayı kartlarında simge dizilimi; J, Q, K'de Kennard'ın Goodall desenli
     resimleri (renkleri markaya çevrildi; `src/assets/kennard/`).
   - **Düz çizim:** sayı kartları klasik gibi; J, Q, K ajansın kendi çizimi: omuzdan yukarı, düz renkli, sevimli kral
     (üç uçlu taç, sakal), kız (omuza inen saç, küçük taç, kolye), vale (tüylü bere, yaka). Giysi takımın renginde,
     göğüste bal renginde takım simgesi; marka renkleri ve beyaz; yazı, ad yok (`src/kart/duzKarakterler.tsx`).
   - **Düzada özel:** J, Q, K Kol'un beyaz tahtadaki çizimi olacak. Çizim gelene kadar oyunda
     görünmez (1 Ocak 2027; önce kilitli "Yakında" kartıydı).
   - **Dört renkli** (onaylı 7 Aralık): her tarza açılan anahtar (Kartın önü sekmesinin altında); maça lacivert, kupa
     kırmızı, karo mavi, sinek yeşil.
   Masada üst üste binen kartta gövde görünen şeridin altından başlar; resimli kartın resmi gövde çok kısaysa çizilmez,
   yalnız köşe görünür. Eski kayıt: Sade ve İri köşeli → İri ve sade; Dört renkli ve Dört renkli, iri köşeli → İri ve sade +
   dört renk açık.
5. **Renk geçişli arkalar** (Kemal, 8 Aralık 2026; Sürek destesinin yerine): kodla çizilen 5 arka (22 Aralık'a kadar 7). Her biri iki rengin
   yumuşak geçişi (ortadan kenara ya da köşeden köşeye), tek sade desen ve ince iç çerçeve; 180° döndürülünce aynı;
   yazı, harf, logo yok. Ekrandaki yazı betim, ad değil: Lacivert · çizgi (varsayılan), Çam yeşili · nokta,
   Lacivert-yeşil · dalga, Kiremit · elmas, Bej · ince şerit. Renkler marka kitinden
   (lacivert, krem, kiremit tek arkada, Derin Çam Yeşili, Sessiz Bej) ve uyumlu tonlardan. Bal · kafes ve Gri-lacivert · halka
   22 Aralık 2026'da kalktı (Kemal). Hepsi ücretsiz ve açık; sade deste de durur. Spider'ın iki setinde (4.1'deki iki set fikri) 2. setin
   geçişi ters döner (ortadaki renk kenara); oyuncu set seçmez. Varsayılanın lacivert olması öneri (Kemal'e soru).
   Özelleştirme → Kartın arkası → Deste: dört sütunda iki sıra. Dosyalar `src/oyun/kartArkalari.ts` (liste),
   `src/kart/arkaCizimi.ts` (çizim).
3. **Paket desteler: 12 deste** (Kemal, 15 Kasım akşam):
   - **Mahalle desteleri (10):** Liman, İskele, Çiftlik, Merkez ve Stadyum için ikişer deste. Her
     mahallenin iki destesi bir seri.
   - **Renk desteleri (2):** yalnız renkten oluşan iki deste, bir seri.
   - **Bir süre yalnız arka yüz** çalışılır; ön yüzler (resimli kartlar) sonra. O zamana kadar ön
     yüz sade deste gibidir. Arka yüzler günlük görsel işine de girer (gece turu).
   - Öğeler yalnız künyeden; yazı, harf, rakam, logo, gerçek kişi yok. Deste ve seri adları
     [Kemal]; ajans istenirse yalnız aday listesi getirir.
   - Masa ve deste **ayrı paketler** (Kemal, 15 Kasım akşam).
   - **Web deneme sürümünde hepsi açık, kilit yok** (Kemal, 15 Kasım akşam). **Değişti (Kemal,
     1 Aralık):** 12 destenin arka yüzü kulüp etkinlikleriyle açılır (8.2); etkinlik kilidi web
     denemesinde de gerçek çalışır. Hangilerinin kilitli
     geleceği, satılacağı ve fiyatı yayın sürümünden önce konuşulacak (fiyat: veri yok).
   - Sürek Kulübü destesi gibi okunurluk kuralına uyar.
   - **Arkası hazır olanlar** (Kemal, 22 Aralık 2026): Liman 1 ve 2, İskele 1 ve 2, Çiftlik 1 ve 2, Renk 1 (şimdilik) ve 2. Merkez
     ve Stadyum yeni çizim bekliyor; o zamana kadar numaralı yer tutucu.
4. **Sonraki paket desteler:** yeni arka yüz ve figür tasarımları. İçerikleri, kaç tane oldukları
   ve hangilerinin fiziksel olarak da satılacağı Kemal'in. Ad koyulmadı.

**Okunurluk (her destede):** kartın köşesinde değer ve takım simgesi büyük, klasik kırmızı/siyah;
şovlu renk ve illüstrasyon kartın gövdesinde (öneri, Sürek Kulübü destesi için de). Dikey ekranda
kart küçük göründüğü için bu öneri öncekinden daha önemli. Kart köşesindeki harfler (papaz, kız,
vale) Türkçe ve İngilizcede farklıdır; dile göre değişip değişmeyeceği açık (öneri: değişir).

### 4.3 Masa dokuları ve kazanma hareketi (Kemal, 5 Aralık)

Kemal'in cevabı: ikisi de "kulüp etkinlikleriyle ve çeyreğin büyük pulu kazanılınca" açılır. Yeni ödül türü
değil (pul kuralı, 15 Kasım): aynı iki kapı (kulüp etkinliği ızgarası, çeyreğin büyük pulu) bir kozmetik daha açar.
Hangisinin hangi kapıdan açıldığı Kemal onaylı (7 Aralık; 8 Aralık'tan beri kozmetik kataloğunda, 4.4). Gizli deneme anahtarı
açıkken hepsi açık. Kilitli seçeneğin altında açılma yolu yazar ("Kulüp etkinliği 3 ile açılır", "1. büyük pulla
açılır"; süren etkinliğinkinde açılan kare sayısı). Açılmamış bir doku ya da hareket seçili kalırsa (deneme
kapandı, kayıt silindi) oyun açılışta varsayılana döner.

- **Masa dokuları** (Özelleştirme → Masa → Doku; rengin altında): masa renginin üstüne binen ince, düşük
  kontrastlı yüzey; beş masa renginin hepsinde çalışır. Kodla çizilir (SVG gürültü filtresi, CSS çizgileri),
  dosya ve lisans yok. Adlar betimleyici, kozmetiğin adı değil.
  - Düz: doku yok, açık. (8 Aralık'a kadar varsayılandı.)
  - Çuha: ince keçe beneği, kenarlarda hafif gölge. **8 Aralık'tan beri varsayılan ve en baştan açık** (Kemal:
    "haklısın"; eskiden kulüp etkinliği 1); kartları bastırmasın diye benekler eskisinden yaklaşık üçte bir soluk.
    Seçim yapmamış oyuncuya uygulanır; bu sürümden önceki kayıtlarda "düz" her oyuncuda yazılı olduğu için eski
    "düz" de seçilmemiş sayılır. Açılmamış bir doku seçili kalırsa da çuhaya dönülür.
  - Ahşap: dikey tahtalar, damar. 1. büyük pul.
  - Taş: yarım kaydırmalı kesme taş derzi. Oyuncunun 3. kulüp etkinliği (katalogda etkinlik-8; 1 Ocak 2027'den önce 3).
  - Keten: sık dokuma. 2. büyük pul.
  - Masa renkleri (Ayarlar ve Özelleştirme → Masa → Renk): lacivert (varsayılan), çuha yeşili, çam yeşili, gri ve
    **8 Aralık'tan beri koyu bordo** `#5A2328` (kiremit tonlu sıcak renk; **DENEME**, ton onay bekliyor). Bordo beş
    dokuyla denendi (`docs/ekran-goruntuleri/tur-notlari-masa-bordo-bes-doku.png`).
  - Düzada bağı (çıkarım, künyeyle tutarlı; Oyun Tasarımcısı planı): çuha ikonun yeşil çuhası, ahşap ve taş
    Çiftlik'in taş avlulu evleri ve Merkez'in taş çeşmesi. Kemal isterse dokular değişir ya da çoğalır.
- **Kazanma hareketi** (Özelleştirme → Kazanınca): el kazanılınca oyun sonu kutusundan önce masanın ortasında kısa,
  sakin bir hareket; konfeti, parlama, ses yok. Spider'da son dizinin akışı, klasikte kendiliğinden bitirme
  bittikten sonra başlar. Masaya dokununca hemen biter. Süre ayar dosyasında (`hareket` → `kazanma`, 1600 ms,
  onaylı 7 Aralık). Telefonda "hareketi azalt" açıksa hiç oynamaz, oyun sonu hemen gelir.
  - Yelpaze: dört papaz üst üste gelir, yelpaze olup açılır, kapanıp söner. Açık, varsayılan.
  - Akış: sekiz kart aşağıdan sırayla ortadaki desteye akar. Kulüp etkinliği 2.
  - Damga: yazısız bir pul damgası (dişli kenar, ince lacivert çerçeve, dört takım simgesi) masaya bir kez iner,
    sonra solar. Pul görüntüsü olduğu için 1. büyük pula bağlandı (onaylı 7 Aralık); pul ödülü değildir.
  - Hareket yok: oyun sonu hemen gelir. Hep açık (hareketi kapatmak kilitlenmez).
  - Önerilip yapılmayan: Sürek jokeri (Kangal) beliren hareket; jokerin çizimi yok (4.1).

### 4.4 Kozmetik kataloğu (Kemal, 8 Aralık 2026)

Kemal: "Elimizdeki bütün kart kozmetikleri KKM'de dursun; hangilerinin ve kaçının oyuna konacağı KKM'den ayarlansın"
ve "KKM oyun sayfasından oyunun ödül ve tema içerikleri düzenlenebilsin". Oyundaki bütün kozmetikler ve açılma
yolları tek dosyada: `src/oyun/kozmetikler.json`. Oyun yalnız buradan okur (Özelleştirme, Ayarlar → Masa rengi,
Ben → Kart arkaları, varsayılanlar, kilitler); KKM → Oyunlar aynı dosyayı düzenler ve değişikliği öneri PR'ıyla
gönderir. Bugünkü içerik 4.2 ve 4.3'teki gibidir; ekranda bir şey değişmedi.

Biçim:

```json
{
  "_aciklama": "…",
  "gruplar": {
    "masaRengi":  { "ad": "Masa rengi",       "ogeler": { "lacivert": { "ad": "Lacivert", "oyunda": true, "acilis": { "tur": "hep" }, "varsayilan": true, "renk": "#0e1c4f" } } },
    "masaDokusu": { "ad": "Masa dokusu",      "ogeler": { "tas": { "ad": "Taş", "oyunda": true, "acilis": { "tur": "etkinlik", "sira": 8 } } } },
    "kartOnu":    { "ad": "Kartın önü",       "ogeler": { … } },
    "kartArkasi": { "ad": "Kartın arkası",    "ogeler": { … } },
    "kazanma":    { "ad": "Kazanma hareketi", "ogeler": { … } }
  }
}
```

- **Öğe:** anahtarı kimliğidir (kayıtta saklanan değer); `ad` yalnız KKM'de görünen betim (oyundaki yazı
  `src/metinler/`'den gelir, kozmetiğin adı değil); `oyunda` false ise öğe oyunda hiç görünmez; `varsayilan` grubun
  ilk açılıştaki seçimi; `renk` yalnız masa renginde. Sıra dosyadaki sıradır.
- **Açılış** (`acilis.tur`): `hep` baştan açık · `etkinlik` + `sira`: o numaralı kulüp etkinliğinin ızgarası bitince ·
  `buyukPul` + `sira`: oyuncunun o sıradaki büyük pulu (çeyreğin pulu) kazanılınca. Açılışın tek kaynağı budur; ayrı bir
  "ödüller" listesi tutulmaz (KKM "hangi etkinlik ne açar" görünümünü bu alandan kendisi çıkarır). Aynı etkinlik ya da
  pul birden çok öğeyi açabilir. Gizli deneme anahtarı kart arkaları dışındaki kilitleri açar (4.3).
- **Kurallar (derleme ve testler denetler; bozuk dosyayla oyun derlenmez):** her grupta tek varsayılan; varsayılan
  oyunda ve `hep`; her grupta en az bir öğe oyunda; etkinlik sırası 1 ile etkinlik sayısı (19) arası, pul sırası 1 ya
  da büyük. Doku, kartın önü, kart arkası ve kazanma hareketinin kimlikleri kodla çizilen öğelere bağlıdır: yeni öğe
  kod ister, kimlik değiştirilmez. Masa rengi koddan bağımsızdır: dosyaya yeni renk (`#rrggbb`) eklenebilir. Kulüp
  etkinliği arkası `etkinlik-N` yalnız N. etkinlikle açılır (etkinliğin kendi ödülü).
- **Oyundan çıkarılan öğe:** oyuncu onu seçmişse oyun açılışta grubun varsayılanına döner. Kulüp etkinliği arkası
  çıkarılırsa etkinlik de oyuncunun sırasından çıkar, Deste'de ve Albüm'de görünmez (1 Ocak 2027; önceden etkinlik yine
  oynanırdı). O etkinlikle açılan başka bir öğe oyundaysa derleme durur: açılamayan ödül kalmaz.
- **`sira` etkinliğin kalıcı numarasıdır**, ekranda yazan değil: etkinlik-8 oyuncunun 3. etkinliğidir (8.2).

## 5. Para modeli

**Karar (Kemal, 8 Aralık soru turu; 9 Aralık'ta ödüllü reklam araştırmasını onayladı):** üç oyunda da (DK Lite,
Cards Club, Minigolf) **ücretsiz + yalnız isteğe bağlı ödüllü reklam**. Bu karar aşağıdaki eski reklam düzeninin
yerine geçer; eski maddeler üstü çizili, "(geçersiz, 9 Aralık)" diye durur.
- **Zorunlu reklam yok:** el sonu reklamı, geçiş reklamı, alt şerit reklamı yok. Oyun ortasında hiç reklam yok.
- **Reklamsız paket satışı yok** (reklam zaten zorunlu değil).
- **Ödüllü reklam yalnız oyuncu isteyince:** bir düğmeye basınca gelir; düğmenin üstünde ne kazanılacağı yazar;
  "Hayır, teşekkürler" her zaman görünür; izlemeyen hiçbir şey kaybetmez ve oyuna devam eder. Reklam yüklenemezse
  düğme sakin bir "şu an reklam yok" yazısına döner (araştırmadaki öneri; Google'ın ödüllü reklam kuralları).
  Yönlendiren yazı ("bizi desteklemek için izle") yok.
- **Ödüllü reklamın karşılığı (oyuna uyanlar):** ek ipucu; ek geri al hakkı (elin 3 ücretsiz hakkı bitince); kilitli
  masa ya da desteyi bir el deneme (14–15 Kasım kararı, kilitli paket olursa). Günlük ödülü ikiye katlama ve ikinci
  şans üç oyunun ortak listesinde; **bu oyunda yok** (Kemal, 9 Aralık: "Ek ipucu, ek geri al ve kilitli paketi bir
  el deneme"). Ödüllü reklamın karşılığı yalnız bu üçü.
- **Kozmetik paket satışı (Kemal, 9 Aralık: "Evet, kozmetik paketler satılabilir"):** deste ve masa paketleri
  (kozmetik; 4.4) uygulama içi satın alma olarak kalır. Fiyat [Kemal] (veri yok). Hangi paketin kilitli ve satılık
  geleceği yayın sürümünden önce konuşulur (aşağıda "Paketler"). Satın alma yalnız telefon uygulamasında; web'de yok.
- **Reklam ağı:** AdMob (Google). **Hedef yaş:** 13 ve üstü (mağazadaki "Hedef kitle").
- **Web sürümü:** reklam yok; ödül reklamsız verilir (bugünkü "reklam yerine" kutusu ve reklamsız ipucu aynen kalır).
- **Sayılar (Kemal onaylı, 28 Aralık 2026):** bir reklam 1 hak; tür başına günde en çok 5; iki ipucu reklamı arası 5 dakika, geri al beklemesiz
  (`src/oyun/ayarlar.json` → `reklam`). Web'de aynı sınırlar. Gelir tahmini: veri yok.
- **Yapılan (28 Aralık, `ajans/odullu-reklam`):** ek ipucu ve ek geri al. Kilitli paketi bir el deneme yok (kilitli paket yok). Reklam açıkken elin süresi, kart
  sesleri ve titreşim durur. Her istek kişiselleştirilmemiş, içerik sınıfı PG; Avrupa'da Google'ın onay formu ve Hakkında'da "Gizlilik seçenekleri".
- **Hak bitti penceresi (Kemal, 31 Aralık 2026):** pencere açıkken elin süresi durur. "Bir hak gelir / kazanırsın" cümlesi yalnız hak o an alınabiliyorsa görünür;
  bekleme varken, günün hakkı dolunca ya da reklam yokken yalnız o durumun cümlesi yazar.
- Mağaza sürümünün gizlilik, veri güvenliği ve yaş formları reklamlı hâle göre yeniden yazılacak (veri sorumlusu
  14 Aralık'ta geldi: H. Kemal Gündoğdu, Kems Company; yol haritası). `docs/magaza/` altındaki veri güvenliği ve yaş formları 22 Aralık'ta ödüllü reklama göre yazıldı. Oyundaki gizlilik ve KVKK metinleri 14 Aralık'ta
  ödüllü reklamı da anlatır (taslak; Kararların geçmişi).

Eski kararlar (kayıt için):

Kemal: "1 ve 3 karışık": ücretsiz + deste ve masa paketleri; reklam da olabilir. 14-11-2026:
"El aralarında her defasında reklam olmasın, çok reklam görsünler istemiyorum ama para da lazım."
Fiyat ve sıklık sonra (veri yok). 15 Kasım (Kemal, örnek oyun için "örnekteki gibi"): ipucu reklam
izleyerek alınır, ~~el bitince reklam girer, bir kez satın alınınca reklam kalkar~~ (geçersiz, 9 Aralık). ~~Reklam sıklığı~~ ve
fiyat [Kemal].
- **Ücretsiz:** iki oyun, bütün zorluklar, iki deste (Sürek Kulübü destesi ve sade deste; Kemal,
  14 Kasım), kulüp evi masası, ipucu dışındaki yardımcılar (geri al her elde birkaç hakla; 1.3), günlük
  mücadele ve kartpostal etkinliği (öneri). Oyunun kendisi kilitlenmez (öneri).
- **Paketler:** yeni deste (arka yüz ve figür tasarımları) ve yeni masa (mekân ve sesi). Fiyat: veri
  yok. Paket içerikleri Kemal'in. Masa ve deste ayrı paketler. Paket desteler 12 (Kemal,
  15 Kasım akşam; 4.2); masa Sade Meyhane (3.2). Web denemesinde hepsi açık; hangilerinin kilitli
  ve satılık geleceği yayın sürümünden önce konuşulacak (15 Kasım'daki "bir masa ve bir deste
  kilitli" kararı o konuşmada yeniden ele alınır).
- **Reklam ilkeleri** (Kemal'in cevabından):
  - Her el arasında reklam yok (14 Kasım). ~~El sonu reklamı **birkaç elde bir** girer (Kemal, 15
    Kasım); kaç elde bir olacağı denenip seçilir: [Kemal].~~ (geçersiz, 9 Aralık): el sonu reklamı hiç yok.
  - Oyun ortasında reklam yok.
  - Alt şerit reklamı yok (masanın havasını bozar).
- **Reklam düzeni (Kemal, 14 Kasım; 15 Kasım'da "örnekteki gibi"):** ~~el sonu reklamı~~ + ödüllü
  reklam (ipucu ve deneme) + ~~reklamsız satın alma~~. Üstü çizililer (geçersiz, 9 Aralık); ödüllü reklam kalır.
  - ~~**El sonu reklamı:** el bitince, oyun sonu ekranında girer (Kemal, 15 Kasım). Kaç elde bir ve
    ilk kaç oyunda hiç olmadığı [Kemal]; sayılar deneme sonrası.~~ (geçersiz, 9 Aralık).
  - **İsteğe bağlı ödüllü reklam (Kemal, 14 Kasım):** oyuncu isterse izler, izlemezse hiçbir şey
    kaybetmez. Karşılığı:
    - kilitli masayı (Sade Meyhane) bir el boyunca deneme;
    - kilitli desteyi bir el boyunca deneme.
    - ipucu (Kemal, 15 Kasım: "örnekteki gibi").
    - geri al hakkı (Kemal, 15 Kasım soru turu): elin ücretsiz hakları bitince bir izlemede bir
      hak daha. Yeri masadaki geri al düğmesi; haklar bitince oyuncu dokununca kısa kutu çıkar.
    - Deneme süresi: **bir el** (Kemal, 15 Kasım). Deneme o elin sonunda (kazanınca ya da "yeni el"e
      geçince) biter, masa ya da deste oyuncunun kendi seçtiğine döner.
    - Yarım kalan el (öneri): uygulama kapanıp "devam et" ile dönülürse deneme o el bitene kadar
      sürer; "yeniden dene" aynı eli baştan açtığı için deneme de sürer. Yeni bir el için yeniden
      izlemek gerekir.
    - İpucu 14 Kasım'da ücretsiz olduğu için ödül listesinden düşmüştü; 15 Kasım'da yeniden
      ödüllü reklamın karşılığı oldu (1.3). Bir izlemede kaç ipucu: [Kemal].
    - Yeri: deneme için paketler ekranında, kilitli paketin yanında (öneri); ipucu için masadaki
      ipucu düğmesinde, oyuncu dokununca (öneri). Kendiliğinden çıkmaz.
    - Ödüllü reklamla deneme, kilitli paket olduğu zaman anlam kazanır; neyin kilitleneceği yayın
      sürümünden önce konuşulacak (Kemal, 15 Kasım akşam).
  - ~~**Reklamsız satın alma:** bir kez satın alınınca reklam kalkar (Kemal, 14 ve 15 Kasım; fiyat
    [Kemal], veri yok). İpucu o zaman reklamsız mı gelir, deneme reklamı durur mu: [Kemal]
    (öneri: ipucu reklamsız gelir; deneme isteğe bağlı olduğu için durabilir).~~ (geçersiz, 9 Aralık): reklamsız paket satılmaz.
- **Web sürümü: yalnız deneme** (Kemal, 15 Kasım gece). Kemal ve yakın çevresi bağlantıyla dener;
  **web'de reklam ve satın alma yok**. Gerçek reklam ve satın alma yalnız telefon uygulamasıyla
  gelir (6. bölüm). **İpucu web'de reklamsız çalışır** (Kemal, 15 Kasım). Geri al hakları bitince
  web'de reklam yerine "[YER TUTUCU: burada reklam olacak]" kutusu çıkar; düğmesi bir hak verir
  (Kemal, 15 Kasım soru turu; 1.3). Web'de paketler ekranı
  ve düğmeler yer tutucu olarak durur; deneyenler kilitli
  masayı görebilsin diye deneme sürümünde Sade Meyhane açık ya da ayarlardan açılabilir olabilir
  (öneri; karar Kemal'in).
- Gelir, indirme, izlenme tahmini: veri yok.

## 6. Yapım yolu (Kemal, 15 Kasım)

**Karar: önce web oyunu, sonra telefon uygulaması** (Kemal, 15 Kasım). Bu, belgenin önceki
hâlindeki birinci yoldur: oyun Dondurmacı Kızlar ve DK Lite gibi tarayıcı oyunu olarak yazılır,
sonra telefon uygulamasına paketlenir (paketleme aracı öbür oyunlardaki gibi Capacitor; öneri).
Ekibin bildiği yol; tarayıcıda denemek kolay.

Sıra (öneri):
1. **Web deneme sürümü** (Kemal, 15 Kasım gece: yalnız deneme): iki oyun (önce Spider), iki ücretsiz deste,
   kulüp evi masası, altı yardımcı (ipucu reklamsız), puan, ana ekran ve üç sekme, günlük
   mücadele, kartpostal etkinliği (8. bölüm), Türkçe ve İngilizce metin dosyaları, dikey düzen. Sade Meyhane
   masası görseli hazır olunca girer. Paket desteler (12) arka yüzleri hazır oldukça girer; web'de
   hepsi açık, kilit yok (Kemal, 15 Kasım akşam). Paketler ekranı ve ödüllü reklam düğmesi yalnız yer tutucu; **web'de reklam ve satın
   alma yok**. Kemal ve yakın çevresi telefonun tarayıcısından bağlantıyla dener (öbür oyunlar
   gibi); herkese açık değil.
2. **Telefon uygulaması** (Android paketi 24 Aralık 2026'da hazırlandı, ödüllü reklam 28 Aralık'ta girdi; `docs/magaza/android-paketi.md`): web oyunu paketlenir; dikey ekran kilidi, gerçek ödüllü reklam (AdMob; ipucu, geri al,
   deneme; 9 Aralık), mağaza sayfaları bu adımda eklenir. ~~Gerçek reklam (el sonu, ipucu, deneme), reklamı kaldıran
   satın alma ve paketler~~ (geçersiz, 9 Aralık).

Elenen yollar (kayıt için): baştan telefon uygulaması (React Native / Expo); oyun motoru (Godot ya
da Unity); herkese açık, reklamlı ve satın almalı web oyunu (Kemal, 15 Kasım gece).

Telefon adımında gerekecek (veri yok, sonra): mağaza geliştirici hesapları, uygulama içi satın
alma, reklam hizmeti, gizlilik metni (Türkçe ve İngilizce). Bunlar Kemal'in hesabıyla açılır; ajan
açmaz. Mağaza taslakları (8 Aralık 2026): `docs/magaza/` (veri güvenliği, yaş derecelendirmesi,
açıklama, ekran görüntüleri; README'de hangi boyut nereye). Taslaklar bugünkü sürümü anlatır; Kemal gönderir. Depo açıldı: `hkemal94/kart-oyunu` (Kemal, 15 Kasım; geçici çalışma adı). Deneme bağlantısı
https://hkemal94.github.io/kart-oyunu/ (ana dala birleşince GitHub Pages'te yayınlanır).

## 7. Açık sorular (Kemal'in kararı)

14-11-2026'da kapananlar: ekran yönü (dikey), ilk masa (kulüp evi), reklam türü (seyrek ve ölçülü;
sıklık açık), deste okunurluğu (birden çok deste; ayrıntı açık).

9 Aralık kapananlar (Kemal; 8 Aralık soru turu ve ödüllü reklam araştırması): para modeli (ücretsiz + yalnız isteğe
bağlı ödüllü reklam; zorunlu reklam ve reklamsız paket yok), reklam ağı (AdMob), hedef yaş (13 ve üstü), web'de ödül
(reklamsız verilir). El sonu reklamının sıklığı ve reklamsız satın almada ipucu sorusu bununla düştü (5. bölüm).
Aynı gün ikinci turda (Kemal, Onay bekleyenler'den): deste ve masa paketleri kozmetik olarak satılır; ödüllü reklamın
karşılığı ek ipucu, ek geri al ve kilitli paketi bir el deneme (5. bölüm).

14 Kasım, ikinci turda kapananlar (Kemal): reklam düzeni (~~seyrek geçiş reklamı yalnız oyun sonunda~~
+ isteğe bağlı ödüllü reklam + ~~reklamsız paket~~; üstü çizililer (geçersiz, 9 Aralık)), ilk sürümün desteleri (Sürek Kulübü destesi
ücretsiz ve varsayılan + sade deste ücretsiz), kulüp evi masasının görseli (taş, avlulu çiftlik evi
ve avlu · Kangal · zeytinlik ve yamaç; deniz görünmez).

14 Kasım, üçüncü turda kapananlar (Kemal): yardımcılar (geri al · ipucu · kendiliğinden bitirme ·
kaldığı yerden devam · süre ve hamle sayacı, kapatılabilir · basit istatistik), ödüllü reklamın
karşılığı (kilitli masayı ya da desteyi bir süre deneme; ipucu ücretsiz olduğu için ödül
listesinden düştü), dil (Türkçe ve İngilizce).

15 Kasım'da kapananlar (Kemal): ilk sürümde kilitli paket (evet; bir masa ve bir deste), deneme
süresi (bir el boyunca), yapım yolu (önce web oyunu, sonra telefon uygulaması).

15 Kasım gece kapananlar (Kemal): ilk kilitli masa (Sade Meyhane), web sürümü (yalnız deneme;
Kemal ve yakın çevresi bağlantıyla dener; web'de reklam ve satın alma yok).

15 Kasım ("Oyuna başlayalım") kapananlar (Kemal): oyun sırası (Spider önce, 1, 2 ve 4 renk;
klasik solitaire sonra), depo (`kart-oyunu`, geçici çalışma adı), teknoloji (Vite + React +
TypeScript, 2B). Ertelenen: Sade Meyhane masası, görseli gelince.

15 Kasım (örnek oyun) kapananlar (Kemal): eklenecekler (günlük mücadele, kartpostal etkinliği,
puan ve en iyi puan, ana ekran ve Ben sekmesi), para modeli (örnekteki gibi: ipucu reklamla, ~~el
bitince reklam, bir kez satın alınınca reklam kalkar~~ (geçersiz, 9 Aralık)).

15 Kasım (puan ve günlük mücadele) kapananlar (Kemal): puanın yapısı (kazandıkça birikir, aşama
artar; kaybedince ya da el bırakılınca seri biter; en iyi puan en yüksek seri puanı), el yarımken
"yeni oyun" (onay sorusu; evet denirse el kaybedilmiş sayılır), günlük mücadelede oyun ve zorluk
(oyuncu seçer), "ay dolunca" (ayın bütün günleri yıldızlanınca), geçmiş günler (sonradan
oynanabilir).

15 Kasım (soru turu) kapananlar (Kemal; kayıt `docs/soru-cevap/kart-oyunu-1.md`): geri al (sınırlı;
her elde birkaç ücretsiz hak, fazlası telefon uygulamasında reklamla; web'de "reklam yerine" kutusu
bir hak verir), geri almak hamle sayılır mı (evet), ipucu sırası (diziyi tamamlayan, aynı takım,
kapalı kartı açan, öbürleri), en iyi puan (oyun ve zorluk başına ayrı), günlük mücadele eli seriye
sayılır mı (evet; kazanınca aşama artar, kaybedince seri biter), aylık ödülün türü (her ay bir
Düzada nesnesi ya da simgesi), puan hesabının yolu (ajans 2-3 aday getirir, Kemal seçer).
Ertelenen: kartın kırmızısı (Sürek Kulübü destesi çizilince).

16 Kasım kapananlar (Kemal): puan formülü (a · çarpanlı taban, aşama çarpanlı; 8.3).

15 Kasım (soru turu 2. set) kapananlar (Kemal): kartpostal yerleri (İskele ve The Imperial Kemsköy; Liman ve Deniz Feneri; Dirlik Stadı; Küçükçetmi Çiftliği; Merkez ve Belediye; Ada Tepesi ve sırtlar (Kuzey Sırtı, Çetmi Sırtı); Sahil Yolu ve Güney Burnu), kartpostalda yazı
(yok, yazısız).

7 Aralık (1.0) kapananlar (Kemal: "hepsi önerildiği gibi"; envanter: Kems Ajans, Oyun Tasarımcısı, 7 Aralık): 1.0 için
açık 12 konunun hepsi oyundaki şu anki hâliyle kapandı: klasikte deste dönüşü sınırsız · klasikte ipucu sırası
(temele giden, kapalı kartı açan, öbürleri; hamle yoksa desteden çek) · geri al 3 hak · puan sayıları (2000, hamle
başı 2, dakikada 30, en az 200) · el yalnız bırakılınca kaybedilmiş sayılır · seri her oyun ve zorlukta ayrı · eli
bırakma sorusunun metni olduğu gibi · kart köşesinde iki dilde A, J, Q, K · kartın kırmızısı kiremidin koyusu
(#B8383D) · 12 deste etkinliğinin sırası 4.2'deki yazılış sırası · Nasıl oynanır metni olduğu gibi · masadaki
dördüncü düğme "Ana ekran". Ayrıca: 26 onaysız değer onaylı (Kararların geçmişi, 7 Aralık); kulüp etkinliğinde
10 kolay, 6 orta, 4 zor kare; ilk etkinlik oyunun ilk açılışında başlar (web 1.0); Yardım, Oyun hakkında, Gizlilik
metinleri envanterin önerdiği "web sürümü" düzeltmesiyle onaylı; Ses, Mahalle sesi ve Titreşim 1.0'da gizli; pullar
Ocak 2027 ile başlar (8.1). Aşağıdaki listede bu konular "**kapandı (7 Aralık)**" diye işaretli.

Açık kalanlar:
- **Çıkışa hazırlık (8 Aralık):** ~~veri sorumlusu (ad, adres, iletişim; şirket kurulmadı)~~ **cevaplandı (Kemal, 14 Aralık
  2026): H. Kemal Gündoğdu (Kems Company) · contact@kems.company** (gizlilik ve KVKK metinlerinde; öneri `ajans/veri-sorumlusu`) · Hakkında →
  Lisanslar'daki "emeği geçenler" (kimin adı yazılsın) · hukuki metinlerin hukukçu kontrolü · kart taşıma ve dizi / temel tamamlama
  titreşimleri kalsın mı (DENEME; dağıtma ve kazanma desenleri 8 Aralık'ta onaylandı) ·
  seslerin kaynağı (12. paket) · ayrı bir Duraklat ekranı gerekiyor mu (bugün masadaki ayar düğmesi paneli açar, el
  sürer; panel açıkken sürenin durup durmadığı doğrulanmadı) · ses seviyesinin varsayılanı (en yüksek).
- **Mağaza hazırlığı (8 Aralık; taslaklar `docs/magaza/`):** (1) Gizli deneme anahtarı (13 Aralık'tan beri Hakkında → Sürüm → Deneme kodu)
  mağaza sürümünde kalsın mı? Apple inceleme kuralları gizli özelliğe karşı. Adaylar: mağaza sürümünde kapansın
  (önerilen) · kalsın, inceleme notunda açıklansın. (2) Hedef yaş grubu (Play "Hedef kitle"; 13 yaş altı seçilirse
  reklam hizmeti sınırlanır). **Kapandı (Kemal, 9 Aralık): 13 ve üstü.** (3) Mağaza kategorisi: Oyunlar → Kart. **Kapandı (Kemal, 24 Aralık).** (4) Play öne çıkan görseli (1024 × 500):
  **kapandı (Kemal, 24 Aralık): lacivert.** (5) Google Play açıklaması: **kapandı (Kemal, 24 Aralık): onaylı** (`docs/magaza/magaza-girisi.md`).
- **Klasik solitaire'de deste dönüşü:** açılan kartlar destenin altına kaç kez dönebilsin? Şimdilik
  sınırsız (standart; öneri). Adaylar: sınırsız (önerilen) · 3 kart çekmede üç kez, 1 kart çekmede
  bir kez (bazı oyunlardaki gibi) · ayarlardan seçilsin. **Kapandı (7 Aralık): sınırsız.**
- **Klasik solitaire'de ipucu sırası:** öneri temele giden, kapalı kartı açan, öbürleri (1.3). **Kapandı (7 Aralık): öneri kalır.**
- **Geri al hak sayısı:** **28 Aralık'ta değişti: toplam 3, elde yenilenmez** (1.3); eskisi: elde 3 (7 Aralık); adres sonuna `?geriAlHak=`
  yazılarak o açılışta denenir.
- **Paket desteler:** içerik kapandı (Kemal, 15 Kasım akşam: 5 mahalle × 2 + 2 renk destesi; 4.2).
  Açık kalan: deste ve seri adları [Kemal]; yayın sürümünde hangilerinin kilitli ve satılık olacağı,
  fiyat (yayın öncesi konuşulacak).
  Deste seçimi 1 Aralık'tan beri Özelleştirme'de (**cevaplandı (Kemal, 1 Aralık)**: referans
  karşılaştırması soru 10; soru 9, masada puan ortada büyük ve sağda "En iyi", de cevaplandı).
- **Sade Meyhane masası:** ne görüneceği ve web denemesinde açık mı duracağı; görseli gelince
  (Kemal, 15 Kasım). Künyede yalnız taş fabrika binası, koya bakan yamaç ve otelin yanı var.
- **Kartpostal sırası:** **cevaplandı (Kemal, 1 Aralık):** belgedeki sırayla, yedi yer kulüp
  etkinliklerinin ilk yedisi (8.2). Açık kalan: 12 paket destenin etkinlik sırası (şimdilik 4.2'deki
  yazılış sırası). **Kapandı (7 Aralık): bu sıra kalır.**
- **Kare sayısı, etkinlik süresi, renk ve zorluk eşleşmesi:** **cevaplandı (Kemal, 1 Aralık):** 4×5 = 20
  kare, 14 gün, kolay krem · orta Sessiz Bej · zor kiremit (8.2). Zorluğun oyun karşılığı da
  **cevaplandı (Kemal, 1 Aralık):** kolay Spider 1 renk ya da klasik 1 kart, orta Spider 2 renk, zor
  Spider 4 renk ya da klasik 3 kart. Bir ızgarada kaç kolay, orta, zor kare: **kapandı (7 Aralık): 10 / 6 /
  4** (ayar dosyasında).
- **Throwback (kaçırılan etkinliğin geri gelmesi):** **kalktı (Kemal 1 Aralık: yerine kalan×2 kuralı).**
  Süresi biten etkinlik süresiz oynanır, kalan her kare iki el ister (8.2).
- **İki katın ızgarada gösterimi:** **cevaplandı (Kemal, 1 Aralık): A** (kare ince lacivert çizgiyle
  ikiye bölünür, her el bir yarıyı açar; sayaç "8 / 16 el · iki kat"; 8.2).
- **İlk etkinliğin başlangıcı:** oyuncunun oyunu ilk açtığı an; **kapandı (7 Aralık) web 1.0 için.** Mağaza
  sürümünde herkes için ortak takvim mi: [Kemal].
- **Pul koleksiyonu:** kazanma, yer ve yazı kapandı (Kemal, 15 Kasım akşam; 8.1). Açık kalan: her
  pulun tasarımı (her biri ayrı çalışılır; ilk pullar hangi aylardan başlar ve konuları [Kemal]);
  4. pulun ne kadar büyük ve süslü olacağı tasarımla birlikte. Eski 18 adaylık nesne listesi düştü.
  İlk pullar: **kapandı (Kemal, 7 Aralık): Ocak 2027'den başlar**; onaylı 12 pul bir yıl ileri alındı (8.1).
  Eksik pulların tasarımı İllüstratör'de (sonraki iş).
- **Puan sayıları:** formül a seçildi (16 Kasım, 8.3); **kapandı (7 Aralık):** taban 2000, hamle başı 2,
  dakikada 30, en az 200 (KKM → Oyunlar → Ayarlar).
- **Kaybetme:** el ne zaman kaybedilmiş sayılır? Şimdilik yalnız eli bırakınca (8.3). Adaylar:
  yalnız eli bırakınca (şu anki) · Spider ve klasik solitaire'de yapılacak hamle kalmayınca da
  (o an "yeniden dene" kutusu çıkar). **Kapandı (7 Aralık): yalnız eli bırakınca.**
- **Seri oyun ve zorluk başına mı:** şimdilik evet (öneri; en iyi puan gibi). Aday: tek seri,
  hangi oyun oynanırsa oynansın sürer. **Kapandı (7 Aralık): ayrı.**
- **Eli bırakma sorusunun metni:** 1 Aralık'ta yazıldı ("Bu eli bırakıp yeni oyuna geçmek istiyor
  musun? Serin biter."); **kapandı (7 Aralık): olduğu gibi** (2. bölüm).
- ~~**El sonu reklamı:** birkaç elde bir (Kemal, 15 Kasım); kaç elde bir ve ilk kaç oyunda hiç
  yok: [Kemal]. Reklamsız satın alınınca ipucu reklamsız mı: [Kemal].~~ **Kapandı (Kemal, 9 Aralık):** el sonu
  reklamı ve reklamsız satın alma yok; yalnız isteğe bağlı ödüllü reklam (5. bölüm).
- **Günlük mücadelede dağıtım:** aynı gün aynı zorlukta herkese aynı dağıtım (8.1). Kemal 15 Kasım'da
  "bunu yap" dedi; 8. paketle kodda. Kapandı.
- **Günlük mücadelede önceki aylar:** takvim en çok Ocak 2026'ya kadar (Kemal 15 Kasım). Kapandı.
- **Günlük elde "Yeni el":** aynı günün elini baştan dağıtır (eli bırakma sorusuyla). Kemal
  15 Kasım: şu anki davranış kalır. Kapandı.
- **Spider'da kendiliğinden bitirme:** Spider'da "Bitir" yok; tam diziler zaten kendiliğinden
  kalkıyor. Kemal 15 Kasım: önerilen hâl kalıcı. Kapandı. 5 Aralık'ta değişti (soru 16): Spider'da
  "Otomatik çöz" var, yalnız oyun çözümü bulursa (1.3).
- **Kart köşesindeki harfler:** dile göre değişsin mi (öneri: değişir). İskelette iki dilde de
  A, J, Q, K; harfler metin dosyasında, karar gelince yalnız orası değişir. 5. pakette de böyle
  kaldı (Türkçe harfler belgede yazılı değil). **Kapandı (7 Aralık): iki dilde A, J, Q, K.**
- **Kartın kırmızısı:** kiremit (#F26B6F) krem kartın küçük köşesinde zor okunuyor. Kemal (15 Kasım
  soru turu): Sürek Kulübü destesi çizilince karar verilecek; o zamana kadar kiremidin koyusu
  (#B8383D) kalır. **Kapandı (7 Aralık) 1.0 için: #B8383D.**
- **Reklam sayıları ve fiyat:** ~~reklam sıklığı~~ (9 Aralık: zorunlu reklam yok, soru düştü), bir izlemede kaç
  ipucu ve günlük sınır: **kapandı (Kemal, 28 Aralık; 5. bölüm).** Fiyatlar: [Kemal].
- **Ödüllü reklamın bu oyundaki karşılığı (9 Aralık'tan açık):** **Kapandı (Kemal, 9 Aralık): "Ek ipucu, ek geri al
  ve kilitli paketi bir el deneme";** günlük ödülü ikiye katlama ve ikinci şans bu oyunda yok (5. bölüm). Soru: üç oyunun ortak listesindeki "günlük ödülü ikiye
  katla" ve "bölümde ikinci şans" Cards Club'da neye karşılık gelsin? Adaylar: ipucu, geri al ve kilitli paket
  denemesiyle sınırlı kalsın (önerilen; solitaire'de bölüm ve "ikinci şans" yok) · kulüp etkinliğinde kazanılan
  karenin ikiye katlanması · başka [Kemal].
- **Deste ve masa paketlerinin satışı (9 Aralık'tan açık):** 9 Aralık kararı "ücretsiz + yalnız ödüllü reklam" ve
  "reklamsız paket yok" diyor; deste ve masa paketlerinin satılıp satılmayacağını açıkça söylemiyor. Adaylar: paket
  satışı da yok, paketler oynayarak ya da ödüllü reklamla açılır (önerilen; kararın "yalnız" sözüne uyar) · paketler
  yine satılır, yalnız reklamsız paket kalktı. ~~Karar gelene kadar 5. bölümdeki "Paketler" maddesi olduğu gibi
  durur.~~ **Kapandı (Kemal, 9 Aralık): "Evet, kozmetik paketler satılabilir";** deste ve masa paketleri satın alma
  olarak kalır, fiyat [Kemal] (5. bölüm).
- **Oyunun adı:** **kapandı** (Kemal, 15 Kasım gece): Düzada Cards Club; tanıtıcı satır "Solitaire ·
  Spider". ~~Oyun logosu ertelendi.~~ Logo seçildi (Kemal, 22 Aralık 2026).
- **Sonraki masalar:** 3.3'teki adaylar hangi sırayla paket olur.
- **Açılıştaki Sürek Kulübü izi:** **cevaplandı (Kemal, 1 Aralık): konmasın** (2, 8.4).
- **Varsayılan kart arkası: kapandı (Kemal, 22 Aralık 2026): lacivert** (Lacivert · çizgi, oyundaki gibi). Eski soru (8 Aralık,
  Sürek kalkınca): ilk açılışta hangi arka gelsin? Adaylar: Lacivert · çizgi
  (önerilen, şu anki; marka laciverti, Sürek'in lacivert-kiremit hâline en yakın) · Sade deste · başka bir renk geçişli arka.
- **Bal sarısı arka: kapandı (Kemal, 22 Aralık 2026): kalktı** (önce "kalsın", aynı gün arkaları tek tek elerken "silinsin"). Eski soru (8 Aralık): bal sarısı marka kitinde yok, uyumlu ton olarak kondu (#E2B04A → #B47B26). Adaylar:
  kalsın (önerilen) · kitteki Sessiz Bej'e dönsün · arka kalksın.

1 Aralık (referans oyunla karşılaştırma; sorular Kems Ajans `oneriler/cards-club-referans-karsilastirma-01-12-2026.md`)
kapananlar: **cevaplandı (Kemal, 1 Aralık): on sorunun hepsinde önerilen seçenek.** 1 takvimin
üstünde ayın pulu · 2 yuvarlak günler · 3 oyun ve zorluk tek satır, altında "Oyna" · 4 ana ekranda iki
kart yan yana, simgeli · 5 düğmeler başparmak hizasında, gri kutu kalkar · 6 "Devam et" yalnız yarım
el varken · 7 pulun altında ay adı ve süren ayın ilerlemesi (bu yedisi `ajans/takvim-ana-ekran`;
2, 8.1) · 9 masada puan ortada büyük, sağda küçük "En iyi" · 10 Özelleştirme sayfası (Masa · Kartın
önü · Kartın arkası). 9 ve 10 ayrı PR'da. 8 (kartpostal etkinliği ekranı) ertelendi: Kemal'in yeni
fikriyle (kartpostal yerine kart arkaları) ayrıca tasarlanıyor.

## 8. Örnek oyundan gelenler (Kemal, 15 Kasım)

Kemal'in gösterdiği örnek Spider oyunundan yalnız oynanış şekli alınır. Örneğin adı, görseli, kupa
çizimleri ve metinleri bu belgeye, depoya ve oyuna girmez. Ödül ve resim görselleri bizim
tasarımımızdır; görsel üretimi Kemal onayıyla.

### 8.1 Günlük mücadele

- Her gün bir el (Kemal). Kazanınca takvimde o güne yıldız konur.
- **Oyun ve zorluğu oyuncu seçer** (Kemal, 15 Kasım): günün elini oyuncu kendi seçtiği oyun
  (Spider ya da klasik solitaire) ve zorlukla (1/2/4 renk; 1/3 kart) oynar.
- Öneri (Kemal'in onayı yok): günün eli seçilen zorluğa göre o günün elidir; aynı gün aynı oyun ve
  zorlukta herkese aynı dağıtım gelir. Başka gün ya da başka zorlukta dağıtım başkadır.
- **Geçmiş günler sonradan oynanabilir** (Kemal, 15 Kasım): takvimde geçmiş bir güne dokununca o
  günün eli açılır. Sonradan kazanılan geçmiş gün de yıldız alır (öneri; aylık ödül bütün günleri
  istediği için).
- **Pul koleksiyonu (Kemal, 15 Kasım akşam; aylık rozetin yerine):**
  - **Kazanma:** her ay bir pul. Ay, bütün günleri yıldızlanınca tamamlanır (15 Kasım kuralı
    sürüyor). Bir çeyreğin (Ocak–Mart, Nisan–Haziran, Temmuz–Eylül, Ekim–Aralık) üç aylık pulu
    toplanınca daha büyük ve süslü bir **4. pul** gelir: "3+1 pul serisi". Geçmiş günler sonradan
    oynanabildiği için geçmiş bir ayın ve çeyreğin pulu da sonradan tamamlanabilir.
  - **Görünüm:** gerçek posta pulu gibi (tırtıklı kenar). **Her pul ayrı tasarlanır**, tek şablon
    yok; hepsine tek tek çalışılır. Yalnız künyedeki nesne, yer ve simgeler; örnek oyunun kupası
    kopyalanmaz. Görsel üretimi Kemal onayıyla; tasarlanmamış pul yer tutucuyla durur.
  - **Yer:** Ben → Ödüller'de "Pul koleksiyonu" kartı; dokununca ayrı sayfa açılır (öneri: her yıl
    bir satır, çeyrek başına 3 pul + 4. pul; kazanılmamış pul soluk, gelecek aylar kilitli).
  - **Yazı:** pul yazısız; çeyrek ve yıl pulun altında, sayfada yazar.
  - **Eski rozetler:** telefonda yalnız yıldızlı günler saklandığı için pullar da bu listeden
    hesaplanır; tamamlanmış her ay kendi pulu olur, kazanılan hiçbir şey kaybolmaz (öneri, Oyun
    Tasarımcısı 15 Kasım).
  - Eski öneri ("her ay bir Düzada nesnesi", 18 adaylık liste) düştü.
  - **Pul koleksiyonu bütün oyunların ortak ödül sistemi** (Kemal, 15 Kasım): tasarım dili, 3+1 seri
    ve koleksiyon sayfası oyunlar arasında aynı. Ortak kurallar Kems Ajans deposunda
    `docs/pul-koleksiyonu.md`. Bu oyunda bir ay, ayın bütün günleri yıldızlanınca kazanılır.
  - **Yapılan (`ajans/pul-koleksiyonu`, 15 Kasım):** Ben → Ödüller'de "Pul koleksiyonu" kartı (son
    üç pul, kaç pul ve büyük pul toplandığı); dokununca sayfa: yıl başına bir bölüm (koleksiyon Ocak
    2026'dan başlıyordu; **7 Aralık'tan beri Ocak 2027'den**, aşağıda), her çeyrekte üç aylık pul ve yanında büyük pul, altında çeyrek
    ve yıl (ay adları dile göre). Pullar kodla çizilmiş yer tutucu: tırtıklı kenar, krem zemin,
    lacivert ince çizgi, yazısız; büyük pul daha büyük, çift çerçeveli, köşeleri süslü. Kazanılmamış
    pul soluk; gelecek ayların pulu çok soluk ve kilitli. Takvimin altında ve günlük elin oyun
    sonunda "Bu ayın pulu kazanıldı", çeyrek de tamamsa "Çeyreğin büyük pulu kazanıldı". Pul kodu
    oyundan bağımsız `src/pul/` klasöründe (başka oyuna kopyalanabilir; `src/pul/BENIOKU.md`); bu
    oyuna özgü tek girdi kazanılan aylar (`src/oyun/gunluk.ts` → `tamamlananAylar`). Pul görselleri
    `src/pul/pullar.ts`'e anahtarla eklenir: `"2027-01"` aylık pul, `"2027-Q1"` çeyreğin büyük pulu;
    görseli olmayan pul yer tutucuyla çizilir.
  - **Pullar Ocak 2027 ile başlar (Kemal, 7 Aralık 2026; 1.0):** "çizilenler bir sene sonraya ötelenir,
    yalnız yıl değişsin". Onaylı 12 pulun görseli aynı, anahtarı ve dosya adı bir yıl ileri: 2026-AA →
    2027-AA, 2026-Qn → 2027-Qn, 2027 → 2028 (`public/pullar/`). Koleksiyon sayfası 2027'den başlar;
    7 Aralık 2026'da 2027'nin bütün pulları kilitli, ilk pul Ocak 2027'de kazanılabilir. Takvim yine Ocak
    2026'ya kadar geri gider ve 2026 günlerine yıldız konur, ama 2026'da bir ayı tamamlamak pul getirmez:
    takvimin üstündeki pul o aylarda kilitli boş çerçevedir, takvimin altında yalnız "Ay tamamlandı" yazar,
    oyun sonunda pul satırı çıkmaz (`src/oyun/gunluk.ts` → `PUL_ILK_YIL`, `pulAylari`). 2026 ayı tamamlanmış
    eski telefonlarda yıldızlar durur, o aylar pul sayılmaz; bozulan bir şey yok. Büyük pulla açılan doku ve
    hareket (ahşap, keten, damga) da yalnız 2027'den sonraki büyük pullarla açılır.
    Soluk pul ve açılış (Kemal, 1 Aralık 2026): kazanılmamış pulda kenar (tırtık, kâğıt) her durumda
    tam ve net, soluk olan yalnız resim (neredeyse tek renk, çok düşük kontrastlı siluet; sürpriz).
    Pul kazanılınca onu ilk gösteren ekranda (takvimdeki ayın pulu ya da Pul koleksiyonu) bir kez
    ~1 sn açılış: soluktan renkliye, hafif büyüyüp yerine oturur; ses yok; "hareketi azalt" açıksa
    yalnız yumuşak geçiş (`src/pul/acilis.ts`).
- **Günlük mücadele eli puan serisine sayılır** (Kemal, 15 Kasım soru turu): kazanınca serinin
  aşaması artar, kaybedince seri biter (8.3). Önceki öneri ("ayrı tutulsun") düştü.
- Takvim Mücadeleler sekmesinde; ana ekranın üstünde günün kartı. Günün kartı (ve üstündeki "Oyna")
  takvimi bugün seçili açar; günün eli takvimdeki "Oyna"dan başlar (Kemal, 1 Aralık 2026).
- **Yapılan (8. paket, `ajans/gunluk-mucadele`; Kemal, 15 Kasım: "Günlük mücadeleye başla"):**
  - Dağıtım: tarih, oyun ve zorluktan türeyen sabit karıştırma; aynı gün, aynı oyun ve zorlukta
    her telefonda aynı el, başka gün ya da zorlukta başka el (yukarıdaki öneri, Kemal "bunu yap").
  - Takvim (Mücadeleler): ayın adı, "yıldız/gün sayısı", Pazartesi'den başlayan haftalar, gün
    kısaltmaları dile göre; kazanılan günde yıldız (kodla çizilir; örnek oyunun kupası
    kopyalanmaz), bugün vurgulu, gelecek günler soluk ve dokunulmaz, önceki aylara ok. Takvim en
    çok Ocak 2026'ya kadar geri gider; o ayda geri ok soluk ve kapalı (Kemal, 15 Kasım). **8 Aralık 2026'dan beri
    (Kemal) oyun ve takvim Ocak 2027 ile başlar:** takvim Ocak 2027'den geriye gitmez; bugün 2027'den önceyse
    Ocak 2027 "Yakında" rozetiyle görünür, günleri oynanmaz, yıldız konmaz, altta "Günlük mücadele 1 Ocak 2027
    tarihinde başlar."; ana ekrandaki kartta "Ocak 2027 · Yakında". 2026'nın yıldızları okunurken yok sayılır.
    Deneme anahtarı açıkken 2027'nin günleri bugünü beklemeden oynanır, takvim Aralık 2027'ye kadar gider. Altta
    seçili gün için oyun ve zorluk seçimi ve "Oyna".
  - Masada başlığın yanında küçük yıldızlı tarih işareti; kazanınca oyun sonunda "Günün yıldızı"
    ve "Takvime dön".
  - Aylık ödül: ayın bütün günleri yıldızlanınca Ben → Ödüller → Aylık ödüller'de
    "[YER TUTUCU: ayın ödülü]" rozeti. 15 Kasım akşam kararıyla pul koleksiyonuna dönüştü
    (`ajans/pul-koleksiyonu`; yukarıda).
  - Günlük yarım el kaldığı yerden devam eder, normal yarım elden ayrı saklanır.
  - Seri: günlük el normal elle aynı seriye (oyun ve zorluk başına) sayılır; kazanınca aşama
    artar, bırakınca seri biter.

### 8.2 Kulüp etkinliği (kart arkası)

**Kemal'in kararları (1 Aralık 2026; tasarım önerisi Kems Ajans
`oneriler/cards-club-kart-arkasi-etkinligi-01-12-2026.md`).** Eski "Kartpostal etkinliği" bunun yerine
geçti; aşağıda eski kararlar "değişti" diye işaretli.

- **Ad:** "Kulüp etkinliği" / "Club event". Etkinlikler ekranda yalnız sırasıyla anılır ("Kulüp
  etkinliği 1, 2…"); kendi adı yok.
- **Ne açar:** her etkinlik bir **kart arkası** açar (eskiden kartpostal resmi; değişti, Kemal 1 Aralık).
  Izgara bitince arka Özelleştirme → Kartın arkası'nda kilitsiz olur ve Ben → Ödüller → "Kart arkaları"
  kartında görünür (Kartpostal koleksiyonu bu karta dönüştü; Kemal 1 Aralık).
- **Sıra:** önce yedi kartpostal yeri (aşağıdaki sırayla), sonra 4.2'deki 12 paket deste (beş mahallenin
  ikişer destesi, sonra iki renk destesi). Yedi yerin adı Kemal'in 15 Kasım seçimi olduğu için etkinlik
  kartının altında küçük "konu" satırı olarak görünür; destelerin adı [Kemal], konu satırı boş. 12
  destenin kendi sırası 4.2'deki yazılış sırası (onaylı 7 Aralık). **Değişti (Kemal, 1 Ocak 2027: hazır olana kadar görünmez):**
  oyuncuya yalnız kart arkası çizilmiş etkinlikler gelir: 1, 2, 8, 9, 10, 11, 12, 13, 18, 19. Ekranda 1'den 10'a atlamadan
  numaralanır. 3–7 ve 14–17'nin çizimi gelince görsel `src/kart/etkinlikArkalari.tsx`'e bağlanır ve katalogda `oyunda: true` yapılır;
  etkinlik sıranın sonuna eklenir, süren oyuncuların sırası kaymaz (`src/oyun/etkinlik.ts` → OYNANIS_SIRASI). On etkinlik bitince
  "Sıradaki etkinlik yakında" yazar. **Eski kayıt (1.0.4 ve öncesi):** çizilmemiş etkinlikte açılan kareler, yarım el, bitmişse
  açılan arka ve seçili arka, aynı sırada artık oynanan etkinliğe taşınır (3 → 8, 4 → 9…); kare sayısı, zorlukları ve süre korunur.
  1. İskele ve The Imperial Kemsköy
  2. Liman ve Deniz Feneri
  3. Dirlik Stadı
  4. Küçükçetmi Çiftliği
  5. Merkez ve Belediye
  6. Ada Tepesi ve sırtlar (Kuzey Sırtı, Çetmi Sırtı)
  7. Sahil Yolu ve Güney Burnu
- **Izgara:** 4 sütun × 5 satır = 20 kare (Kemal). Kazanılan el bir kare açar; kaybedince ya da el
  bırakılınca kare kapalı kalır, başka ceza yok (puan serisi her elde olduğu gibi biter, 8.3).
- **Zorluk ve renk:** karelerde Spider ve klasik solitaire karışık; renk zorluğu söyler: kolay krem
  #F3EFE8, orta Sessiz Bej #BBA591, zor kiremit #F26B6F; renk ayrımı zor olan oyuncu için karede 1, 2, 3
  nokta da (Kemal). **Zorluğun oyun karşılığı (Kemal, 1 Aralık):** kolay Spider 1 renk ya da klasik
  1 kart, orta Spider 2 renk, zor Spider 4 renk ya da klasik 3 kart. Etkinlik ekranında kare seçilince
  ve (i) "Nasıl çalışır"daki renk listesinde bu karşılık yazar. Bir ızgarada kaç kolay, orta, zor kare
  olduğu Kemal onaylı (7 Aralık): 10 kolay, 6 orta, 4 zor = 20 (`src/oyun/ayarlar.json` → etkinlik,
  KKM → Oyunlar → Ayarlar; toplam 20 değilse test düşer). Karelerin yeri etkinlik numarasından türer; her telefonda aynı ızgara. Dağıtım her elde yeni.
- **Süre:** her etkinlik 14 gün (Kemal). Etkinlik günlük değil: ızgarayı bitiren beklemeden sıradakine
  geçer, sıradakinin 14 günü o an başlar; bitmezse 14 gün dolunca sıradaki başlar. Önceki bitmeden
  (ya da süresi dolmadan) sonraki kilitli: "Önce bu etkinliği bitir" (15 Kasım kuralı sürüyor).
- **Süresi biten etkinlik (Kemal, 1 Aralık; throwback yerine):** geçmiş etkinlikler süresiz açık kalır,
  yalnız bedeli iki kat: 14 gün bitince kalan her kare iki kazanılmış el ister. Örnek: 20 karenin 12'si
  açıldıysa kalan 8 kare 16 el. Hiç başlanmamış geçmiş etkinlik 20 × 2 = 40 el. Süresi içinde açılan
  kareler açık kalır. **Cevaplandı (Kemal, 1 Aralık):** eski "etkinlik süresi bitince yarım resim ne
  olur: [Kemal]" sorusu bu kuralla kapandı: süre bitince kalan kare × 2 el; açılmış kareler açık kalır;
  başlanmamış geçmiş etkinlik 40 el.
- **İki katın ızgaradaki gösterimi: cevaplandı (Kemal, 1 Aralık): A.** Süresi biten etkinlikte kalan
  her kare ince lacivert çizgiyle ikiye bölünür; her kazanılan el bir yarıyı açar. Sayaç "8 / 16 el ·
  iki kat".
- **İlk etkinliğin başlangıcı (Kemal onaylı, 7 Aralık; 1.0):** oyuncu oyunu ilk açtığında ilk etkinlik
  başlar (herkes için uydurma bir tarih yerine). Yayın sürümünde ortak bir takvim
  istenirse yalnız bu kural değişir.
- **Ekranlar:** ana ekranda ve Mücadeleler'de Kulüp etkinliği kartı (kalan gün, x/20, "Oyna"); dokununca
  etkinlik ekranı. Etkinlik ekranı (yerleşimi 2.0'da, 1 Ocak 2027): üstte geri, "Kulüp etkinliği", (i); altında süren etkinliğin bitişine
  kalan süre (gün ve saat; son gün saat ve dakika); ortada yana kaydırılan kartlar: bitmiş etkinlik
  (açılmış arka, "Kullan" ya da "Kullanılıyor"), süren etkinlik (arkanın üstünde 4×5 kilitli renkli
  kare; kare seçilince zorluk, oyun ve "Oyna"), süresi biten etkinlik (aynı ızgara, iki kat bedel,
  "x / y el · iki kat"), sıradaki (soluk, kilitli, "Önce bu etkinliği bitir"); altında noktalar. (i)
  "Nasıl çalışır": dört kısa madde ve renklerin anlamı, Türkçe ve İngilizce, düz metin. Masada bilgi
  satırında küçük etkinlik işareti; kazanınca oyun sonunda "Kare açıldı" (geçmiş etkinlikte "Karenin
  yarısı açıldı"), son karede "Kart arkası açıldı", "Şimdi kullan" ve "Etkinliğe dön". Etkinlik yarım
  eli ayrı saklanır; başka bir karenin yarım eli varken yeni kare seçilirse eli bırakma sorusu çıkar.
- **Görseller:** kart arkalarını İllüstratör taslak çizer, Kemal Canva'da seçip onaylar (Kemal). O
  zamana kadar etkinlik görünmez (1 Ocak 2027; numaralı yer tutucu çizim kalktı). **22 Aralık 2026:** 8, 9 (Liman), 10, 11 (İskele), 12, 13 (Çiftlik) ve 19. etkinliğin (Renk 2) görseli girdi;
  aynı gün 1 (İskele), 2 (Liman) ve 18 (Renk 1) de girdi (şimdilik onaylı, ikinci tur çıkışa yakın); 3–7 ve 14–17 çizim bekliyor. Kart arkaları yazısız; yalnız künyedeki öğeler (4.2). Görsel üretimi Kemal onayıyla.
- Eski kararlar: "Resimler Düzada kartpostalları" (Kems'in önerisi, Kemal seçti, 15 Kasım) **değişti
  (Kemal, 1 Aralık):** resim kart arkası; yedi yer kart arkalarının ilk yedi konusu oldu. "Biten resim
  koleksiyona girer" **değişti (Kemal, 1 Aralık):** Ödüller → Kart arkaları. "Kartpostallar yazısız"
  kart arkaları için de geçerli. "Kare sayısı, etkinlik süresi web denemesinde ayarlanabilir" **değişti
  (Kemal, 1 Aralık):** kare 20, süre 14 gün Kemal'in; renk ve zorluk eşleşmesinin oyun tarafı ve kare
  dağılımı yine ayar dosyasında (onaylı 7 Aralık).
- **Yapılan (`ajans/kulup-etkinligi`, 1 Aralık):** yukarıdakilerin hepsi; kurallar `src/oyun/etkinlik.ts`
  (testleri `testler/etkinlik.test.ts`), ekranlar `src/ekranlar/Etkinlik.tsx`. Deneme yolları (yalnız
  geliştirmede): `?deneme=etkinlik`, `?deneme=etkinlik-gecmis`, `?deneme=etkinlik-kazan`.

### 8.3 Puan ve en iyi puan

- Süre ve hamleye göre çarpanlı puan; "tüm zamanların en iyisi" saklanır ve ana ekranda görünür
  (Kemal).
- **Puan kazandıkça birikir** (Kemal, 15 Kasım):
  - El kazanılınca puan bir sonraki ele taşınır ve aşama bir artar (Aşama 1, 2, 3…). Yüksek aşama
    daha çok puan getirir.
  - Kaybedince ya da el yarımken yeni oyuna geçince seri biter, puan sıfırdan başlar ve Aşama 1'e
    döner. El yarımken yeni oyuna geçmeden önce onay sorusu çıkar (2. bölüm, "Eli bırakma").
  - **En iyi puan = en yüksek seri puanı** (Kemal, 15 Kasım).
- Aşama başına artış, süre ve hamlenin payı ve formül: [Kemal] (uydurma sayı yok). **Ajans puan
  paketi (yol haritası 6) yapılırken 2-3 aday getirir, Kemal seçer** (Kemal, 15 Kasım soru turu).
- **Formül: a (Kemal 16 Kasım).** Çarpanlı taban, aşama çarpanlı: her el bir tabandan başlar; her
  hamle ve geçen süre tabandan düşer, kazanılan el bir alt sınırın altına inmez; sonuç aşamayla
  çarpılır (Aşama 2'de iki katı). Kodda tek yerde: `src/kart/puan.ts`; sayılar
  `src/oyun/ayarlar.json` → puan (KKM → Oyunlar → Ayarlar). **Formül Kemal onaylı, sayılar deneme
  varsayılanı** (Kemal onaylamadı): taban 2000, her hamle 2, her dakika 30 puan, en az 200.
  - **Örnek el:** Spider, 200 hamle, 15 dakika: Aşama 1'de 1150, Aşama 2'de 2300, Aşama 3'te 3450
    (üç elin serisi 6900). Klasik solitaire, 120 hamle, 5 dakika, Aşama 1: 1610.
  - Tarihçe: 15 Kasım'daki puan paketinde öbür adaylar b · hamle başı puan ve c · bonuslu sabit
    puandı (`?puan=b` / `?puan=c` ile denenirdi); 16 Kasım'da kalktılar.
- **Kodda duranlar (6. paket; öneri, Kemal'in onayı yok):** masanın üst satırında "Puan" ve
  "Aşama"; puan, biriken seri puanı ile bu elin "şimdi bitse" puanının toplamıdır. Seri de en iyi
  puan gibi oyun ve zorluk başına ayrı tutulur (soru, 7). Oyun sonunda bu elin puanı, seri puanı,
  yeni aşama ve seri en iyiyi geçtiyse "Yeni en iyi" işareti. Oyun seçiminde her kartın altında
  seçili zorluğun en iyi puanı. Seri ve en iyi puan telefonun tarayıcısında saklanır.
- **Kaybetme:** belgede kaybetmenin tanımı yok (ör. Spider'da hamle kalmayınca). Şimdilik seriyi
  yalnız eli bırakmak bitirir; tanım Kemal'e soruldu (7).
- **En iyi puan oyun ve zorluk başına ayrı** (Kemal, 15 Kasım soru turu): ör. 1 renk Spider ile
  4 renk Spider'ın en iyi puanı ayrı saklanır.
- **Günlük mücadele eli seriye sayılır** (Kemal, 15 Kasım soru turu; 8.1): kazanınca aşama artar,
  kaybedince seri biter.
- Kaldığı yerden devam (1.3): uygulama kapanınca seri bitmez; yarım el "devam et" ile sürer (öneri;
  eli bırakmak yalnız "yeni oyun" ya da "yeni el" ile olur). 7. paketle geldi: sayfa kapanınca
  yarım el artık kaybolmuyor.
- Ayarlarda "her hamlede puanı göster" (Kemal): açıksa masanın bilgi satırında puan görünür.
- Masada puan ortada büyük, sağda küçük "En iyi" (Kemal, 1 Aralık; 2. bölüm, Masa).

### 8.4 Ana ekran ve Ben sekmesi

Ayrıntı 2. bölümde (alt sekmeler, ana ekran, Ben sekmesi, ayarlarda titreşim ve "her hamlede puanı
göster"). "Yardım", "oyun hakkında" ve "gizlilik" metinleri 1 Aralık'ta kısa düz metin olarak yazıldı
(Kemal: ekranda yer tutucu kalmasın): yardım oyunun düğmelerini anlatır, oyun hakkında yalnız olgu
(Kems Company'nin oyunu, Düzada evreninde, web denemesi), gizlilik yalnız gerçek olan (veriler
cihazda, reklam ve satın alma yok). Kurgu ve slogan yok; Kemal değiştirebilir. Telefon uygulaması
adımında gizlilik metni mağaza kurallarına göre yeniden yazılır (6. bölüm). **8 Aralık (çıkışa hazırlık):** "Oyun hakkında"
ve "Gizlilik" tek **Hakkında** sayfasında (Ayarlar'dan ve Ben'den): ad, Kems Company, sürüm, destek e-postası, Gizlilik
politikası, Kullanım koşulları, KVKK aydınlatma metni, Lisanslar ve emeği geçenler (sayfa içinde açılır kapanır).
Hukuki metinler taslak ("TASLAK · hukuki kontrol bekliyor"), içerik yalnız oyunun gerçekten yaptığı
(`docs/cikis-hazirlik.json` → veriler); herkese açık hâlleri `public/gizlilik.html`, `kosullar.html`, `kvkk.html`
(aynı yazılardan üretilir: `npm run hukuk`). **25 Aralık 2026:** "Web adresinde aç" gizlilik ve KVKK için
kems.company sayfasını açar (Kemal); kullanım koşulları `kosullar.html`'de kalır. Açılıştaki kulüp izi
**cevaplandı (Kemal, 1 Aralık): konmasın**; açılışın alt satırında yalnız Kems Company ve sürüm (22 Aralık 2026, Kemal: üstlerinde "Düzada Games" imzası da var). Derleme, dil dosyalarında
`[YER TUTUCU` ya da `[PLACEHOLDER` kalırsa uyarı yazar.
"Nasıl oynanır" (7. paket; Kems'in işi, 15 Kasım): Spider ve klasik solitaire'in standart
kurallarının kısa özeti ve iki oyunda ortak üç madde (dokunarak taşıma, geri al ve ipucu, puan).
Kurgu değil, kural anlatımıdır; Türkçesi ve İngilizcesi metin dosyalarında. **Taslak, Kemal
onaylayacak.**

## Kemal'e sorular

15 Kasım soru turunda sekiz sorunun hepsi cevaplandı (kayıt: `docs/soru-cevap/kart-oyunu-1.md`).
Açık kalanlar sayı ya da seçim; web denemesinde ve ilgili paket gelince sorulur:

1. Kart oyunu: Bir elde kaç ücretsiz geri al hakkı olsun? Neden: geri al sınırlı (15 Kasım); sayı
   uydurulmaz, kodda yalnız deneme varsayılanı var. Nasıl denenir: adres sonuna `?geriAlHak=` ve
   bir sayı. Adaylar: web denemesinde birkaç sayıyı deneyip seçerim (önerilen) · şimdi ben söylerim.
   **Cevaplandı (7 Aralık): 3.**
2. Kart oyunu: Kartpostallarda hangi Düzada yerleri olsun? **Cevaplandı** (15 Kasım soru turu 2.
   set): yedi yer, yazısız (8.2). Sıra da **cevaplandı (Kemal, 1 Aralık):** belgedeki sırayla, kulüp
   etkinliklerinin ilk yedisi.
3. Kart oyunu: Kartpostal etkinliğinde kare sayısı, etkinlik süresi, renk ve zorluk eşleşmesi?
   **Cevaplandı (Kemal, 1 Aralık):** Kulüp etkinliği, 20 kare, 14 gün, renk = zorluk, zorluğun oyun
   karşılığı (8.2). Kare dağılımı da **cevaplandı (7 Aralık): 10 kolay, 6 orta, 4 zor.**
4. Kart oyunu: Aylık ödülde hangi ay hangi Düzada nesnesi ya da simgesi? **Değişti:** rozet yerine
   pul koleksiyonu (Kemal 15 Kasım akşam; 8.1). Kazanma, yer ve yazı cevaplandı; her pulun
   tasarımı ayrı çalışılır, konuları [Kemal].
5. Kart oyunu: Puan hesabı hangi aday olsun? **Cevaplandı** (16 Kasım): a · çarpanlı taban (8.3).
   Sayılar da **cevaplandı (7 Aralık): 2000, 2, dakikada 30, en az 200.**
6. Kart oyunu: Klasik solitaire'de açılan kartlar destenin altına kaç kez dönsün? Neden: deste
   bitince ne olacağı belgede yoktu; şimdilik standart olan sınırsız. Adaylar: sınırsız
   (önerilen) · 3 kart çekmede üç kez, 1 kart çekmede bir kez · ayarlardan seçilsin. **Cevaplandı (7 Aralık): sınırsız.**
7. Kart oyunu: Klasik solitaire'de ipucu hangi sırayla gelsin? Adaylar: temele giden, kapalı
   kartı açan, öbürleri; hamle yoksa desteden çek (önerilen, şu anki) · başka bir sıra. **Cevaplandı (7 Aralık): önerilen.**
8. Kart oyunu: El ne zaman kaybedilmiş sayılsın (seri biter)? Neden: belgede kaybetmenin tanımı
   yok. Adaylar: yalnız eli bırakınca (önerilen, şu anki) · yapılacak hamle kalmayınca da. **Cevaplandı (7 Aralık): önerilen.**
9. Kart oyunu: Seri her oyun ve zorlukta ayrı mı sürsün? Adaylar: ayrı, en iyi puan gibi
   (önerilen, şu anki) · tek seri, oyun değişse de sürer. **Cevaplandı (7 Aralık): ayrı.**
10. Kart oyunu: Eli bırakma sorusunun metni ne olsun? **Yazıldı** (1 Aralık, Kemal: ekranda yer
   tutucu kalmasın): "Bu eli bırakıp yeni oyuna geçmek istiyor musun? Serin biter." (2). **Cevaplandı (7 Aralık): olduğu gibi.**
11. Kart oyunu: "Nasıl oynanır" metni uygun mu? Neden: standart kuralların kısa özeti olarak
   ajans yazdı (7. paket). Adaylar: olduğu gibi kalsın (önerilen) · düzeltmelerimi yazarım. **Cevaplandı (7 Aralık): olduğu gibi.**
12. Kart oyunu: Masadaki dördüncü düğme "Ana ekran" olsun mu (eli bırakmadan çıkar)? Adaylar:
   "Ana ekran" (önerilen, şu anki) · "Menü" adıyla küçük bir menü açılsın. **Cevaplandı (7 Aralık): "Ana ekran".**
13. Kart oyunu: Günlük mücadele takviminde ne kadar geriye gidilebilsin? **Cevaplandı:** takvim en
   çok Ocak 2026'ya kadar (Kemal 15 Kasım).
14. Kart oyunu: Günlük elde masadaki "Yeni el" ne yapsın? **Cevaplandı:** aynı günün elini baştan
   dağıtır, şu anki davranış kalır (Kemal 15 Kasım).
15. Kart oyunu: Spider'da da "Bitir" düğmesi olsun mu? **Cevaplandı:** olmasın; önerilen hâl
   kalıcı (Kemal 15 Kasım).
16. Kart oyunu: Spider'da da "Otomatik çöz" olsun mu (Kemal 5 Aralık: "çözüm artık kesinse")?
   **Cevaplandı** (Kemal 5 Aralık: "Hayır, çözüm kesine yakınsa konsun"): oyun çözümü bulursa düğme çıkar
   (1.3). Soru şuydu:
   Spider'da bütün kartlar dağıtılmış ve açık olsa da el kilitlenebilir; düğme ancak oyun çözümü önceden
   bulursa çıkabilir. Adaylar: Spider'da yok, 15 Kasım kararı kalır (önerilen, şu anki) · oyun son
   hâlde çözümü arasın, bulursa düğme çıksın (daha büyük iş, ayrı PR).
17. Kart oyunu: Klasik 1 kart çekmede deste bitmeden de "Otomatik çöz" çıksın mı? **Cevaplandı** (Kemal
   5 Aralık: "Evet, erken çıksın"): 1 kart çekmede sütunlar açılınca çıkar; 3 kart çekmede eski koşul (1.3).
   Soru şuydu: 1 kart çekmede
   sütunlardaki bütün kartlar açıksa deste dolu olsa da el her zaman çözülür (her kart sırayla gelir); 3
   kart çekmede bu kesin değil. Adaylar: hayır, deste ve açılanlar bitince (önerilen, şu anki; Kemal'in
   "tüm kartlar dağıtılmış ve açıksa" sözü) · evet, 1 kart çekmede deste dolu iken de.
