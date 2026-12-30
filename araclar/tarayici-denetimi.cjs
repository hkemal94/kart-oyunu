// Oyunun derlenmiş hâlini tarayıcıda telefon boyunda dener (23 Aralık 2026 hata avı; örnek DK Lite'taki telefon-denetimi).
// Gerçek telefonun yerine geçmez. Bakılanlar: oyun sonu kutusu bir kez gelir; arka planda süre durur; gece açık kalan oyun
// sabah yeni günü gösterir; saklama yasakken oyun açılır; bozuk puan kaydı ekrana çıkmaz; dağıtım geçilince titreşim biter;
// Hakkında baştan açılır; Mücadeleler'de kart taşmaz; günlük el sayfa yenilenince kaldığı yerden sürer ve yıldız gelir.
// Ayrıca klasikte "hamle kalmadı" uyarısı ve ayarlar açıkken duran süre.
// Çalıştırma: npm run build, npx vite preview --port 4173, node araclar/tarayici-denetimi.cjs   (ADRES=… başka adres)
// Son adım kenar payını ölçer (araclar/kenar-olcumu.cjs; tek başına da çalışır).
// Playwright bu depoda kurulu değildir; bilgisayarda kurulu olanı kullanır (gerekirse NODE_PATH=$(npm root -g)).
const { chromium } = require('playwright');
const { kenarDenetimi } = require('./kenar-olcumu.cjs');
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
  // Yeni ekran düzeni (30 Aralık 2026): alt sekme çubuğu yok. 1 Günlük, 2 Albüm ana ekrandaki düğmelerden açılır;
  // başka bir sayfadaysa önce sol üstteki geri düğmesiyle ana ekrana dönülür.
  const sekme = async (p, i) => {
    if (await p.locator('.sayfa-ust .yuvarlak-dugme').count()) await p.locator('.sayfa-ust .yuvarlak-dugme').click();
    if (i) await p.locator(i === 1 ? '.ana-gunluk' : '.ana-album').click();
  };
  // Yeni oyun sayfasından el açar (sıra: Spider 1, 2, 4 renk; klasik 1, 3 kart)
  const yeniOyun = async (p, sira = 0) => { await p.locator('.ana-yeni-oyun').click(); await p.locator('.oyun-secenegi').nth(sira).click(); await p.locator('.yeni-oyun .sayfa-alt .dugme').click(); };
  // Puan artık Mola kâğıdında: kâğıt açılır, okunur, kapanır
  const molaYazisi = async (p) => { await p.locator('.mola-dugmesi').click(); const y = await p.locator('.mola-bilgi .mola-satir').first().innerText(); await p.locator('.mola-devam').click(); return y; };
  const devamEt = (p) => p.locator('.ana-dugmeler .dugme').first().click();
  const cek = async (p, ad) => { if (CIKTI) { await p.waitForTimeout(600); await p.screenshot({ path: `${CIKTI}/${ad}.png` }); } }; // önce belirme biter
  const bitir = async (p) => { await p.locator('[data-kart="7-maca-1"]').click(); await p.locator('[data-kart="7-maca-2"]').click(); };

  // 1. Oyun sonu kutusu bir kez gelir (son sıra akarken görünüp kaybolmaz)
  {
    const p = await ac({ saat: null, kayit: { yarimEl: SPIDER_SONU } });
    await basla(p); await devamEt(p);
    const sayim = p.evaluate(() => new Promise((r) => {
      let gelis = 0, vardi = false;
      const t = performance.now();
      const bak = () => {
        const var_ = !!document.querySelector('.kazandin');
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
    const puan = async () => Number((await molaYazisi(p)).match(/[\d.]+/)[0].replace(/\D/g, ''));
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
    // Ana ekranda artık tarih yazmıyor: ana ekranda sabahlayan oyunda Günlük'e basınca yeni gün açılmalı
    if (!takvimde) { await sekme(p, 1); await p.clock.runFor(300); }
    const yazi = await p.locator('.gunluk-secim-ust').innerText();
    bekle(yazi.includes('11 Şubat'), `sabah ${takvimde ? 'takvim' : 'ana ekran'} dünü gösteriyor: ${yazi.replace(/\n/g, ' ')}`);
    await p.context().close();
  }
  // 4. Saklama yasak: oyun yine açılır ve oynanır
  {
    const p = await ac({ once: () => Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Access is denied', 'SecurityError'); } }) });
    const acildi = await basla(p).then(() => true, () => false);
    bekle(acildi, 'saklama yasakken beyaz ekran');
    if (acildi) {
      await yeniOyun(p); await p.clock.runFor(3000);
      bekle((await p.locator('.kart-yeri').count()) === 54, 'saklama yasakken masa açılmadı');
    }
    await p.context().close();
  }
  // 5. Bozuk puan kaydı
  {
    const p = await ac({ kayit: { 'puan.a': { seriler: { 'spider-1': {} }, enIyi: { 'spider-1': 'x' } } } });
    await basla(p); await yeniOyun(p); await p.clock.runFor(3000);
    await p.locator('.mola-dugmesi').click();
    bekle(!(await p.locator('.mola-bilgi').innerText()).includes('NaN'), 'bozuk puan kaydı masada NaN');
    await p.context().close();
  }
  // 6. Dağıtıma dokunup geçince titreşim de biter
  {
    const p = await ac();
    await basla(p); await yeniOyun(p);
    await p.clock.runFor(500);
    await p.locator('.hareket-kalkani').dispatchEvent('pointerdown');
    const once = await p.evaluate(() => window.titresim);
    await p.clock.runFor(2500);
    const fazla = (await p.evaluate(() => window.titresim)) - once;
    bekle(once > 0 && fazla === 0, `dağıtım geçildikten sonra ${fazla} titreşim (öncesi ${once})`);
    await p.context().close();
  }
  // 7. Dar ekran, büyük yazı: Hakkında baştan açılır, Mücadeleler'de kart taşmaz
  for (const boy of [[360, 640], [390, 844], [412, 915]]) for (const dil of ['tr', 'en', 'pt']) for (const yaziBoyu of ['normal', 'buyuk']) {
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
    await sekme(p, 0); await p.locator('.ana-ayar').click(); await p.waitForTimeout(400);
    await p.locator('.kagit-govde').evaluate((e) => e.scrollTo(0, 99999));
    await p.locator('.ayar-kisayol[data-sayfa="hakkinda"]').click();
    await p.waitForTimeout(100);
    await cek(p, `hakkinda-${ad.replace(/ /g, '-')}`);
    bekle((await p.locator('.kagit-govde').evaluate((e) => e.scrollTop)) === 0, `${ad}: Hakkında kaydırılmış açıldı`);
    await p.context().close();
  }
  // 8. Günlük el: yarıda sayfa yenilenir, kaldığı yerden sürer; kazanınca günün yıldızı gelir
  {
    const p = await ac({ kayit: { gunlukYarimEl: { ...SPIDER_SONU, tarih: '2027-02-10' } } });
    await basla(p); await sekme(p, 1); await p.locator('.gunluk-oyna').click(); await p.clock.runFor(500);
    await p.reload();
    await basla(p); await sekme(p, 1); await p.locator('.gunluk-oyna').click(); await p.clock.runFor(500);
    bekle((await p.locator('.kart-yeri').count()) === 13, 'günlük el yenilenince kaldığı yerden açılmadı');
    await bitir(p);
    for (let i = 0; i < 10; i++) await p.clock.runFor(500);
    await p.locator('.kazandin-don').click();
    bekle((await p.locator('.takvim-gun.bugun.yildizli').count()) === 1, 'günün yıldızı gelmedi');
    await p.context().close();
  }
  // 9. Klasik: deste bir tur hamlesiz dönünce uyarı bir kez çıkar; kapatınca oyun sürer; ipucu "kart çek" demez
  {
    const k = (takim, deger, acik) => ({ id: `${takim}-${deger}`, takim, deger, acik });
    const kapali = [k('maca', 1, false), k('kupa', 1, false), k('karo', 1, false), k('sinek', 1, false)];
    const ust = [k('maca', 13, true), k('kupa', 13, true), k('karo', 13, true), k('sinek', 13, true), k('maca', 11, true), k('sinek', 11, true), k('maca', 9, true)];
    const kullanilan = new Set([...kapali, ...ust].map((x) => x.id));
    const kalan = ['maca', 'kupa', 'karo', 'sinek'].flatMap((t) => Array.from({ length: 13 }, (_, i) => k(t, i + 1, false))).filter((x) => !kullanilan.has(x.id));
    // Papazların üstüne gidecek kızlar, on ve sekizler asların yanında kapalı kalır; destede yalnız oynanamayan kartlar
    const gider = kalan.filter((x) => x.deger === 12 || x.deger === 10 || x.deger === 8);
    const deste = kalan.filter((x) => !gider.includes(x));
    const sutunlar = ust.map((u) => [u]);
    [...kapali, ...gider].forEach((x, i) => sutunlar[i % 7].unshift(x));
    for (const cekme of [1, 3]) {
      const p = await ac({ boy: [360, 640], kayit: { yarimEl: { surum: 1, oyun: 'klasik', zorluk: cekme, saniye: 65, hak: { elBasi: 3, kalan: 3 }, masa: { sutunlar, temeller: [[], [], [], []], deste, acilan: [], cekme, hamle: 9 } } } });
      await basla(p); await devamEt(p); await p.clock.runFor(500);
      const tur = Math.ceil(deste.length / cekme) + 1;
      const kutu = p.locator('.kalmadi-kagidi');
      for (let i = 1; i <= tur; i++) {
        bekle((await kutu.count()) === 0, `${cekme} kart: uyarı erken çıktı (${i})`);
        await p.locator('.deste.klasik').click(); await p.clock.runFor(400);
      }
      bekle((await kutu.count()) === 1, `${cekme} kart: bir tur sonunda uyarı çıkmadı`);
      await p.clock.runFor(400);
      await cek(p, `hamle-kalmadi-${cekme}`);
      await p.goBack(); await p.clock.runFor(300);
      bekle((await kutu.count()) === 0, 'geri tuşu uyarıyı kapatmadı');
      for (let i = 0; i < tur; i++) { await p.locator('.deste.klasik').click(); await p.clock.runFor(400); }
      bekle((await kutu.count()) === 0, `${cekme} kart: kapatılan uyarı yeniden çıktı`);
      await p.locator('.masa-dugmeler .dugme').nth(1).click(); await p.clock.runFor(200);
      bekle((await p.locator('.uyari').count()) === 1, 'ipucu hâlâ "kart çek" diyor');
      await cek(p, `hamle-kalmadi-ipucu-${cekme}`);
      await p.context().close();
    }
  }
  // 10. Mola, Ayarlar ve Özelleştirme masanın üstündeyken süre durur; arka planla birlikte de
  for (const no of [0, 1]) {
    const p = await ac({ kayit: { yarimEl: SPIDER_SONU } });
    await basla(p); await devamEt(p); await p.clock.runFor(1000);
    const sure = async () => { const [, dk, s] = (await p.locator('.masa-sayaclar').innerText()).match(/(\d+):(\d+)/); return dk * 60 + +s; };
    // Masadan: Mola → Ayarlar (1); Mola → Ayarlar → Masa düzeni → Deste (0, Özelleştirme)
    await p.locator('.mola-dugmesi').click(); await p.locator('.mola-ayarlar').click();
    if (no === 0) { await p.locator('.ayar-kisayol[data-sayfa="masa"]').click(); await p.locator('.deste-kisayolu').click(); }
    await p.clock.runFor(100);
    const once = await sure();
    await p.clock.runFor(30e3);
    await p.evaluate(() => window.arkaPlan(true)); await p.clock.fastForward(60e3); await p.evaluate(() => window.arkaPlan(false));
    await p.clock.runFor(30e3);
    bekle((await sure()) === once, `üstte ekran açıkken süre işledi (${once} → ${await sure()})`);
    if (no === 0) {
      await p.locator('.ozel-sekmeler [data-sekme="arka"]').click(); await p.clock.runFor(300);
      const satir = await p.evaluate(() => [...document.querySelectorAll('.desteler .ozel-secenek')].map((e) => Math.round(e.getBoundingClientRect().top)));
      bekle(satir.length % satir.filter((t) => t === satir[0]).length === 0, `destelerde boş yer var: ${satir}`);
      await cek(p, 'kart-arkasi');
    }
    // Hepsi kapanır, Mola'dan "Devam et" ile masaya dönülür
    if (no === 0) await p.locator('.ozellestirme .sayfa-ust .yuvarlak-dugme').click();
    while (await p.locator('.kagit-geri').count()) await p.locator('.kagit-geri').click();
    bekle((await sure()) === once, `Mola'ya dönünce süre işledi (${once} → ${await sure()})`);
    await p.locator('.mola-devam').click(); await p.clock.runFor(5000);
    bekle(Math.abs((await sure()) - once - 5) <= 1, `kapanınca süre kaldığı yerden sürmedi (${once} → ${await sure()})`);
    await p.context().close();
  }
  // 11. Kart her yerde masadaki kartın aynısı, desteler iki renkli (Kemal, 30 Aralık 2026): varsayılan ayarda ana ekranın
  //     yelpazesinde ve masada maça ile sinek gerçek siyah (mavi ya da yeşil tonu yok), kupa ile karo kırmızı; mavi ya da yeşil
  //     işaret yok. Deste'de ön yüz ve arka değişince ana ekrandaki kartlar da hemen değişir.
  {
    const renkler = (p, kok) => p.evaluate((kok) => [...document.querySelectorAll(`${kok} .kart.yuz`)].map((e) => {
      const [r, g, b] = getComputedStyle(e).color.match(/\d+/g).map(Number);
      const takim = /(maça|sinek|kupa|karo)/.exec(e.getAttribute('aria-label'))?.[1];
      return { takim, r, g, b, isaret: getComputedStyle([...e.querySelectorAll('svg > path')].at(-1)).fill };
    }), kok);
    const bak = async (p, kok, ad) => {
      const l = await renkler(p, kok);
      bekle(l.length >= 5, `${ad}: kart bulunamadı (${l.length})`);
      for (const k of l) {
        const siyah = k.takim === 'maça' || k.takim === 'sinek';
        if (siyah) bekle(k.r === k.g && k.g === k.b && k.r < 40, `${ad}: ${k.takim} siyah değil (${k.r}, ${k.g}, ${k.b})`);
        else bekle(k.r > 180 && k.g < 80 && k.b < 90, `${ad}: ${k.takim} kırmızı değil (${k.r}, ${k.g}, ${k.b})`);
        bekle(k.isaret === `rgb(${k.r}, ${k.g}, ${k.b})`, `${ad}: ${k.takim} işaretinin rengi kartınkinden ayrı (${k.isaret})`);
      }
      return l;
    };
    const p = await ac({ saat: null });
    await basla(p); await p.waitForTimeout(300);
    const ana = await bak(p, '.ana-ekran', 'ana ekran');
    bekle(new Set(ana.map((k) => k.takim)).size === 4, 'ana ekranın yelpazesinde dört takım yok');
    bekle((await p.locator('.ana-ekran .kart.yuz image, .ana-ekran .kart.dort-renk').count()) === 0, 'ana ekranın kartı varsayılan tarzda değil (resimli ya da dört renkli)');
    bekle((await p.locator('.ana-ekran .kart.arka').getAttribute('class')) === (await (async () => { await devamEt(p); await p.waitForTimeout(3000); return p.locator('.masa .kart.arka').first().getAttribute('class'); })()).replace(/ ?cevir-\S+/g, ''), 'ana ekrandaki kart arkası masadakiyle aynı değil');
    await p.context().close();
    for (const sira of [2, 3]) { // Spider 4 renk ve klasik 1 kart: dört takım da masada
      const q = await ac({ saat: null }); await basla(q); await yeniOyun(q, sira); await q.waitForTimeout(3500);
      await bak(q, '.masa', `masa ${sira}`);
      await q.context().close();
    }
    // Deste'de ön yüz değişince ana ekrandaki kartlar da hemen değişir (klasik resimli: J, Q, K resimli olur)
    const d = await ac({ saat: null });
    await basla(d); await d.locator('.ana-deste').click(); await d.waitForTimeout(300);
    const sekmeler = d.locator('.ozel-sekmeler button');
    for (let i = 0; i < (await sekmeler.count()) && !(await d.locator('.ozel-secenek image').count()); i++) { await sekmeler.nth(i).click(); await d.waitForTimeout(200); }
    await d.locator('.ozel-secenek').filter({ has: d.locator('image') }).first().click(); await d.waitForTimeout(200);
    bekle((await d.evaluate(() => JSON.parse(localStorage.getItem('kartOyunu.ayarlar')).on)) === 'klasik', 'Deste\'de klasik resimli seçilemedi');
    await d.locator('.ozellestirme .sayfa-ust .yuvarlak-dugme').click(); await d.waitForTimeout(300);
    bekle((await d.locator('.ana-ekran .kart.yuz image').count()) === 3, 'Deste\'de ön yüz değişti ama ana ekrandaki kartlar değişmedi');
    await bak(d, '.ana-ekran', 'ana ekran (Deste seçiminden sonra)');
    // "Dört renkli" açıkken: masa dört renkli (karo mavi, sinek yeşil), tanıtım yerleri (ana ekran, açılış) yine iki renkli
    {
      const q = await ac({ saat: null, kayit: { ayarlar: { dortRenk: true } } });
      bekle((await q.locator('.acilis .kart.dort-renk').count()) === 0 && (await q.locator('.acilis .kart.siyah').count()) > 0, 'dört renk açıkken açılıştaki kartlar iki renkli değil');
      await basla(q); await q.waitForTimeout(300);
      bekle((await q.locator('.ana-ekran .kart.dort-renk').count()) === 0, 'dört renk açıkken ana ekrandaki kartlar dört renkli');
      await bak(q, '.ana-ekran', 'ana ekran (dört renk açık)');
      await yeniOyun(q, 3); await q.waitForTimeout(3500);
      const l = await renkler(q, '.masa');
      const karo = l.find((k) => k.takim === 'karo'), sinek = l.find((k) => k.takim === 'sinek'), maca = l.find((k) => k.takim === 'maça'), kupa = l.find((k) => k.takim === 'kupa');
      bekle((await q.locator('.masa .kart.yuz:not(.dort-renk)').count()) === 0, 'dört renk açıkken masada iki renkli kart var');
      bekle(!karo || karo.b > karo.r + 40, `dört renk açıkken karo mavi değil (${JSON.stringify(karo)})`);
      bekle(!sinek || sinek.g > sinek.r + 30, `dört renk açıkken sinek yeşil değil (${JSON.stringify(sinek)})`);
      bekle(!maca || (maca.r === maca.g && maca.g === maca.b && maca.r < 40), `dört renk açıkken maça siyah değil (${JSON.stringify(maca)})`);
      bekle(!kupa || (kupa.r > 180 && kupa.g < 80), `dört renk açıkken kupa kırmızı değil (${JSON.stringify(kupa)})`);
      bekle(!!karo || !!sinek, 'dört renk denemesinde masada karo ya da sinek açık değil');
      await q.context().close();
    }
    await d.context().close();
  }
  // 12. Kenar payı (Kemal, 30 Aralık 2026): her ekranda görünen düğme, kart ve yazı kutuları ekranın kenarından en az pay kadar uzak
  // (sayfa ve kâğıtta yanlarda 16, masada 12; üstte ve altta çubuk payına ek 12). Dört boy, üç dil; çubuk ve çentik taklidiyle bir ölçü;
  // en dar telefonlarda en uzun Spider sütunu. Ölçüm araclar/kenar-olcumu.cjs'te.
  {
    const olculer = await kenarDenetimi(b, ADRES, hatalar, { CIKTI });
    console.log('Uzun Spider sütunu:', JSON.stringify(olculer));
  }
  await b.close();
  if (hatalar.length) { console.error('tarayici-denetimi:\n  - ' + hatalar.join('\n  - ')); process.exit(1); }
  console.log('Tarayıcı denetimi: hepsi doğru.');
})();
