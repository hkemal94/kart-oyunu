// Oyunun derlenmiş hâlini tarayıcıda telefon boyunda dener (23 Aralık 2026 hata avı; örnek DK Lite'taki telefon-denetimi).
// Gerçek telefonun yerine geçmez. Bakılanlar: oyun sonu kutusu bir kez gelir; arka planda süre durur; gece açık kalan oyun
// sabah yeni günü gösterir; saklama yasakken oyun açılır; bozuk puan kaydı ekrana çıkmaz; dağıtım geçilince titreşim biter;
// Hakkında baştan açılır; Mücadeleler'de kart taşmaz; günlük el sayfa yenilenince kaldığı yerden sürer ve yıldız gelir.
// Çalıştırma: npm run build, npx vite preview --port 4173, node araclar/tarayici-denetimi.cjs   (ADRES=… başka adres)
// Playwright bu depoda kurulu değildir; bilgisayarda kurulu olanı kullanır (gerekirse NODE_PATH=$(npm root -g)).
const { chromium } = require('playwright');
const ADRES = process.env.ADRES || 'http://localhost:4173/';
const CIKTI = process.env.CIKTI; // klasör verilirse görüntü kaydeder
const SAAT = '2027-02-10T10:00:00+03:00';

const kart = (takim, deger) => ({ id: `7-${takim}-${deger}`, takim, deger, acik: true });
// Bir hamlede biten Spider: as, papazdan ikiliye dizinin altına
const SPIDER_SONU = {
  surum: 1, oyun: 'spider', zorluk: 1, saniye: 65, hak: { elBasi: 3, kalan: 3 },
  masa: { sutunlar: [Array.from({ length: 12 }, (_, i) => kart('maca', 13 - i)), [kart('maca', 1)], ...Array.from({ length: 8 }, () => [])], deste: [], tamamlanan: Array(7).fill('maca'), hamle: 9 },
};

(async () => {
  const b = await chromium.launch();
  const hatalar = [];
  const bekle = (kosul, yazi) => { if (!kosul) hatalar.push(yazi); };
  const ac = async ({ boy = [390, 844], kayit = {}, saat = SAAT, once } = {}) => {
    const c = await b.newContext({ viewport: { width: boy[0], height: boy[1] }, hasTouch: true, isMobile: true, locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
    if (saat) await c.clock.install({ time: new Date(saat) });
    await c.addInitScript((k) => {
      let gizli = false;
      Object.defineProperty(document, 'visibilityState', { get: () => (gizli ? 'hidden' : 'visible') });
      window.arkaPlan = (g) => { gizli = g; document.dispatchEvent(new Event('visibilitychange')); };
      window.titresim = 0;
      navigator.vibrate = () => { window.titresim++; return true; };
      if (sessionStorage.getItem('kuruldu')) return;
      sessionStorage.setItem('kuruldu', '1');
      for (const [a, v] of Object.entries(k)) localStorage.setItem(`kartOyunu.${a}`, JSON.stringify(v));
    }, kayit);
    if (once) await c.addInitScript(once);
    const p = await c.newPage();
    p.on('pageerror', (e) => hatalar.push(`sayfa hatası: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error') hatalar.push(`konsol: ${m.text()}`); });
    await p.goto(ADRES);
    return p;
  };
  const basla = (p) => p.locator('.acilis .dugme.ana').click({ timeout: 3000 });
  const sekme = (p, i) => p.locator('.sekme-cubugu button').nth(i).click();
  const devamEt = (p) => p.locator('.ana-dugmeler .dugme').first().click();
  const cek = (p, ad) => (CIKTI ? p.screenshot({ path: `${CIKTI}/${ad}.png` }) : null);
  const bitir = async (p) => { await p.locator('[data-kart="7-maca-1"]').click(); await p.locator('[data-kart="7-maca-2"]').click(); };

  // 1. Oyun sonu kutusu bir kez gelir (son sıra akarken görünüp kaybolmaz)
  {
    const p = await ac({ saat: null, kayit: { yarimEl: SPIDER_SONU } });
    await basla(p); await devamEt(p);
    const sayim = p.evaluate(() => new Promise((r) => {
      let gelis = 0, vardi = false;
      const t = performance.now();
      const bak = () => {
        const var_ = !!document.querySelector('.oyun-sonu');
        if (var_ && !vardi) gelis++;
        vardi = var_;
        performance.now() - t < 5000 ? requestAnimationFrame(bak) : r(gelis);
      };
      bak();
    }));
    await bitir(p);
    const gelis = await sayim;
    bekle(gelis === 1, `oyun sonu kutusu ${gelis} kez geldi`);
    await p.context().close();
  }
  // 2. Arka planda bir saat: süre ve puan değişmez
  {
    const p = await ac({ kayit: { yarimEl: SPIDER_SONU } });
    await basla(p); await devamEt(p); await p.clock.runFor(1000);
    const puan = async () => Number((await p.locator('.masa-puan').innerText()).replace(/\D/g, ''));
    const once = await puan();
    await p.evaluate(() => window.arkaPlan(true));
    await p.clock.fastForward(3600e3);
    await p.evaluate(() => window.arkaPlan(false));
    await p.clock.runFor(1000);
    await cek(p, 'arka-plandan-donus');
    bekle(once - (await puan()) < 5, `bir saat arka planda: puan ${once} iken ${await puan()} oldu`);
    await p.context().close();
  }
  // 3. Gece açık kalan oyun: sabah yeni gün
  for (const takvimde of [false, true]) {
    const p = await ac({ saat: '2027-02-10T23:30:00+03:00', kayit: { gunluk: { yildizlar: ['2027-02-10'] } } });
    await basla(p);
    if (takvimde) await sekme(p, 1);
    await p.clock.runFor(300);
    await p.evaluate(() => window.arkaPlan(true));
    await p.clock.fastForward(9 * 3600e3);
    await p.evaluate(() => window.arkaPlan(false));
    await p.clock.runFor(300);
    await cek(p, takvimde ? 'sabah-takvim' : 'sabah-ana');
    const yazi = await p.locator(takvimde ? '.gunluk-secim-ust' : '.gunluk-kart').innerText();
    bekle(yazi.includes('11 Şubat'), `sabah ${takvimde ? 'takvim' : 'ana ekran'} dünü gösteriyor: ${yazi.replace(/\n/g, ' ')}`);
    await p.context().close();
  }
  // 4. Saklama yasak: oyun yine açılır ve oynanır
  {
    const p = await ac({ once: () => Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Access is denied', 'SecurityError'); } }) });
    const acildi = await basla(p).then(() => true, () => false);
    bekle(acildi, 'saklama yasakken beyaz ekran');
    if (acildi) {
      await devamEt(p); await p.locator('.oyun-karti .dugme').first().click(); await p.clock.runFor(3000);
      bekle((await p.locator('.kart-yeri').count()) === 54, 'saklama yasakken masa açılmadı');
    }
    await p.context().close();
  }
  // 5. Bozuk puan kaydı
  {
    const p = await ac({ kayit: { 'puan.a': { seriler: { 'spider-1': {} }, enIyi: { 'spider-1': 'x' } } } });
    await basla(p); await devamEt(p); await p.locator('.oyun-karti .dugme').first().click(); await p.clock.runFor(3000);
    bekle(!(await p.locator('.masa-puan').innerText()).includes('NaN'), 'bozuk puan kaydı masada NaN');
    await p.context().close();
  }
  // 6. Dağıtıma dokunup geçince titreşim de biter
  {
    const p = await ac();
    await basla(p); await devamEt(p); await p.locator('.oyun-karti .dugme').first().click();
    await p.clock.runFor(500);
    await p.locator('.hareket-kalkani').dispatchEvent('pointerdown');
    const once = await p.evaluate(() => window.titresim);
    await p.clock.runFor(2500);
    const fazla = (await p.evaluate(() => window.titresim)) - once;
    bekle(once > 0 && fazla === 0, `dağıtım geçildikten sonra ${fazla} titreşim (öncesi ${once})`);
    await p.context().close();
  }
  // 7. Dar ekran, büyük yazı: Hakkında baştan açılır, Mücadeleler'de kart taşmaz
  for (const boy of [[360, 640], [390, 844], [412, 915]]) for (const dil of ['tr', 'en']) for (const yaziBoyu of ['normal', 'buyuk']) {
    const ad = `${boy.join('x')} ${dil} ${yaziBoyu}`;
    const p = await ac({ boy, saat: null, kayit: { ayarlar: { dil, yaziBoyu }, etkinlik: { ilk: Date.now() - 20 * 3600e3, acilan: { 1: Array.from({ length: 12 }, (_, i) => i) } } } });
    await basla(p); await sekme(p, 1);
    const tasma = await p.evaluate(() => {
      const k = document.querySelector('.gunluk-etkinlik').getBoundingClientRect();
      return Math.max(...[...document.querySelectorAll('.gunluk-etkinlik *')].map((e) => e.getBoundingClientRect().right)) - (k.right - 6);
    });
    await p.locator('.gunluk-etkinlik').scrollIntoViewIfNeeded();
    await cek(p, `mucadeleler-${ad.replace(/ /g, '-')}`);
    bekle(tasma <= 0, `${ad}: Mücadeleler'de etkinlik kartı taşıyor`);
    await sekme(p, 2); await p.locator('.ben-satir').nth(2).click(); await p.waitForTimeout(300);
    await p.locator('.ayarlar').evaluate((e) => e.scrollTo(0, 99999));
    await p.locator('.ayar-kisayol').last().click();
    await p.waitForTimeout(100);
    await cek(p, `hakkinda-${ad.replace(/ /g, '-')}`);
    bekle((await p.locator('.ayarlar').evaluate((e) => e.scrollTop)) === 0, `${ad}: Hakkında kaydırılmış açıldı`);
    await p.context().close();
  }
  // 8. Günlük el: yarıda sayfa yenilenir, kaldığı yerden sürer; kazanınca günün yıldızı gelir
  {
    const p = await ac({ kayit: { gunlukYarimEl: { ...SPIDER_SONU, tarih: '2027-02-10' } } });
    await basla(p); await sekme(p, 1); await p.locator('.gunluk-secim .dugme.ana').click(); await p.clock.runFor(500);
    await p.reload();
    await basla(p); await sekme(p, 1); await p.locator('.gunluk-secim .dugme.ana').click(); await p.clock.runFor(500);
    bekle((await p.locator('.kart-yeri').count()) === 13, 'günlük el yenilenince kaldığı yerden açılmadı');
    await bitir(p);
    for (let i = 0; i < 10; i++) await p.clock.runFor(500);
    await p.locator('.oyun-sonu-kutu .dugme').click();
    bekle((await p.locator('.takvim-gun.bugun.yildizli').count()) === 1, 'günün yıldızı gelmedi');
    await p.context().close();
  }
  await b.close();
  if (hatalar.length) { console.error('tarayici-denetimi:\n  - ' + hatalar.join('\n  - ')); process.exit(1); }
  console.log('Tarayıcı denetimi: hepsi doğru.');
})();
