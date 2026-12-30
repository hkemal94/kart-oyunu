// Google Play telefon ekran görüntüleri (24 Aralık 2026; DK Lite'taki yöntem): yedi ekran, iki dil, 1080 × 1920 JPEG
// (360 × 640 telefon, 3 kat yoğunluk). Oyunun gerçek ekranı; üstüne yazı, çerçeve eklenmez. İki dilde aynı eller.
// Mağaza derlemesinden çekilir (web'i anlatan yazı ve deneme girişi yok):
//   npm run build:magaza && npx vite preview --port 4620 &
//   node araclar/magaza-goruntuleri.cjs      (ADRES, CIKTI, DIL=en değiştirilebilir)
const { chromium } = require('playwright');
const path = require('node:path');

const ADRES = process.env.ADRES || 'http://localhost:4620/';
const CIKTI = process.env.CIKTI || path.join(__dirname, '../docs/magaza/gorseller');
// Oyunun takvimi Ocak 2027'de başlar; herkese açık sürüm ondan önce çıkamaz (14 günlük kapalı test). Görüntü "Yakında" yazıp eskimesin.
const GUN = '2027-01-04T10:30:00+03:00';

(async () => {
  const sp = await import('../src/kart/spider.ts');
  const kl = await import('../src/kart/klondike.ts');
  const { tohumluRastgele } = await import('../src/oyun/gunluk.ts');
  // Masadaki eller: gerçek dağıtım, üstüne oyunun kendi ipuçlarıyla oynanmış hamleler (kural dışı masa çıkmaz).
  const spider = () => {
    let masa = sp.spiderDagit(2, tohumluRastgele(232));
    for (let i = 0; i < 30; i++) {
      const ip = sp.ipuclari(masa)[0];
      if (!ip || ip.tur !== 'tasi') { if (masa.deste.length <= 40) break; masa = sp.destedenDagit(masa) ?? masa; continue; }
      masa = sp.tasi(masa, ip.kaynak, ip.sira, ip.hedef) ?? masa;
    }
    return { surum: 1, oyun: 'spider', zorluk: 2, saniye: masa.hamle * 6, hak: { elBasi: 3, kalan: 3 }, masa };
  };
  const klasik = () => {
    let masa = kl.klondikeDagit(1, tohumluRastgele(72));
    for (let i = 0; i < 40; i++) {
      const ip = kl.ipuclari(masa)[0];
      if (!ip) break;
      masa = (ip.tur === 'cek' ? kl.cek(masa) : kl.tasi(masa, ip.yer, ip.hedef)) ?? masa;
    }
    return { surum: 1, oyun: 'klasik', zorluk: 1, saniye: masa.hamle * 5, hak: { elBasi: 3, kalan: 3 }, masa };
  };

  const b = await chromium.launch();
  for (const dil of (process.env.DIL || 'tr,en').split(',')) {
    const sahne = async (ad, yap, yarimEl) => {
      const c = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: dil === 'tr' ? 'tr-TR' : 'en-US', timezoneId: 'Europe/Istanbul' });
      await c.addInitScript(({ dil, yarimEl }) => {
        localStorage.setItem('kartOyunu.ayarlar', JSON.stringify({ dil }));
        if (yarimEl) localStorage.setItem('kartOyunu.yarimEl', JSON.stringify(yarimEl));
      }, { dil, yarimEl });
      const p = await c.newPage();
      await p.clock.setFixedTime(new Date(GUN));
      await p.goto(ADRES);
      await p.locator('.acilis .dugme.ana').click();
      await p.locator('.ana-ekran').waitFor();
      await yap(p);
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(1200);
      await p.screenshot({ path: path.join(CIKTI, `play-1080x1920-${dil}-${ad}.jpg`), type: 'jpeg', quality: 92 });
      await c.close();
    };
    const dugme = (p) => p.locator('.ana-dugmeler .dugme').first().click();
    const sekme = (p, i) => p.locator(i === 1 ? '.ana-gunluk' : '.ana-album').click(); // 1 Günlük, 2 Albüm (alt sekme çubuğu kalktı)
    await sahne('1-ana-ekran', async () => {});
    await sahne('2-oyun-secimi', (p) => p.locator('.ana-yeni-oyun').click());
    await sahne('3-spider', dugme, spider());
    await sahne('4-klasik', dugme, klasik());
    await sahne('5-kulup-etkinligi', async (p) => { await sekme(p, 1); await p.locator('.gunluk-etkinlik').click(); });
    await sahne('6-ozellestirme', async (p) => { await sekme(p, 2); await p.locator('.ben-satir').filter({ hasText: /Özelleştir|Custom/ }).first().click(); await p.locator('.ozellestirme [role=tab]').first().click(); });
    await sahne('7-gunluk-mucadele', (p) => sekme(p, 1));
  }
  await b.close();
})();
