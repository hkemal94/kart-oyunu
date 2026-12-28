// Emülatör denemesinin bu oyuna özel ayarı. Başka oyuna taşırken yalnız bu dosya ve oyunun akışı (oyun-akisi.mjs, reklam-akisi.mjs) değişir.
export default {
  uygulama: 'company.kems.cardsclub',
  etkinlik: '.MainActivity',
  // Giriş ekranı gerçekten çizildi mi: ekranda bunların hepsi yazmalı (emülatörün dili İngilizce).
  girisYazilari: ['Start', 'Solitaire · Spider', 'Kems Company'],
  // Paketin içinde kurucusuyla durması gereken, uygulamanın kendi sınıfları (öbürlerini aab-denetimi kendisi bulur).
  siniflar: ['company.kems.cardsclub.MainActivity', 'company.kems.cardsclub.TelefonSesiPlugin'],
  enAzSinif: 9, // ekran, dört eklenti (App, AdMob, TelefonSesi, SystemBars), androidx ve reklam kütüphanesinin sınıfları; daha azsa denetim boşa çalışıyor demektir
  // Oyuncunun kaydına bağlı olmayan, bütün Android sürümlerinde aynı çizilmesi gereken ekranlar (goruntu-karsilastir.mjs).
  ayniEkranlar: ['1-ilk-acilis', '2-ikinci-acilis', '3-ucak-modu', '4-spider-secim'],
  akis: './oyun-akisi.mjs',
  reklam: './reklam-akisi.mjs', // ödüllü reklam: ipucu ve geri al (28 Aralık 2026)
};
