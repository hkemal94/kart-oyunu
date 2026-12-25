// Emülatör denemesinin bu oyuna özel ayarı. Başka oyuna taşırken yalnız bu dosya ve oyunun akışı (oyun-akisi.mjs) değişir.
export default {
  uygulama: 'company.kems.cardsclub',
  etkinlik: '.MainActivity',
  // Giriş ekranı gerçekten çizildi mi: ekranda bunların hepsi yazmalı (emülatörün dili İngilizce).
  girisYazilari: ['Start', 'Solitaire · Spider', 'Kems Company'],
  // Paketin içinde kurucusuyla durması gereken, uygulamanın kendi sınıfları (öbürlerini aab-denetimi kendisi bulur).
  siniflar: ['company.kems.cardsclub.MainActivity', 'company.kems.cardsclub.TelefonSesiPlugin'],
  enAzSinif: 4, // ekran, App ve TelefonSesi eklentileri, androidx sağlayıcısı; daha azsa denetim boşa çalışıyor demektir
  // Oyuncunun kaydına bağlı olmayan, bütün Android sürümlerinde aynı çizilmesi gereken ekranlar (goruntu-karsilastir.mjs).
  ayniEkranlar: ['1-ilk-acilis', '2-ikinci-acilis', '3-ucak-modu', '4-spider-secim'],
  akis: './oyun-akisi.mjs',
  // Kapalı test paketinde reklam yok (Kemal, 6 Aralık 2026). Reklam eklenince bu iki satır kalkar, ödül akışı eklenir.
  yasak: {
    'reklam kodu': /com[./]google[./]android[./]gms[./]ads|com\.google\.android\.gms\.permission|capacitor-community\/admob|AdMob|googlesyndication|doubleclick\.net/,
    'reklam kimliği izni': /permission\.(AD_ID|ACCESS_ADSERVICES_\w+)/,
  },
};
