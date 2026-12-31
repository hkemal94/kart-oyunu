// Android paketinin bilgisayarda denetimi (24 Aralık 2026; DK Lite'taki yöntem): oyun kendini telefon uygulamasında sansın
// diye Android köprüsü taklit edilir. Gerçek telefonun yerine geçmez. Bakılanlar: geri tuşu ve çıkış, arka planda süre ve
// titreşim, meşgul sayfada kısa sürükleme, internetsiz açılış, kapatılan oyunda yarım el, büyük yazı, kamera deliği ve alt çubuk payı, web'i anlatan yazılar.
// Çalıştırma: npm run build:magaza, npx vite preview --port 4173, node araclar/telefon-denetimi.cjs
//   (ADRES=… başka adres, CIKTI=klasör: görüntüleri kaydeder). Playwright bilgisayarda kurulu olmalı.
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const ADRES = process.env.ADRES || 'http://localhost:4173/';
const CIKTI = process.env.CIKTI;
const UST = 34, ALT = 24; // kamera deliği ve alt çubuk payı

const kart = (takim, deger) => ({ id: `7-${takim}-${deger}`, takim, deger, acik: true });
const YARIM = () => ({
  surum: 1, oyun: 'spider', zorluk: 1, saniye: 65,
  masa: { sutunlar: [Array.from({ length: 12 }, (_, i) => kart('maca', 13 - i)), [kart('maca', 1)], ...Array.from({ length: 8 }, () => [])], deste: [], tamamlanan: Array(7).fill('maca'), hamle: 9 },
});

// Sayfada, oyundan önce çalışır: Android köprüsü ve App eklentisinin taklidi
function taklit(kayit) {
  if (!localStorage.getItem('taklit')) {
    localStorage.setItem('taklit', '1');
    for (const [a, v] of Object.entries(kayit)) localStorage.setItem(`kartOyunu.${a}`, JSON.stringify(v));
  }
  const g = (window.TAKLIT = { cikis: 0, titresim: 0, dinleyen: {} });
  const cevap = { App: { exitApp: async () => { g.cikis++; } } };
  window.androidBridge = { postMessage() {} };
  let sira = 0;
  window.Capacitor = {
    PluginHeaders: [{ name: 'App', methods: [{ name: 'exitApp', rtype: 'promise' }, { name: 'addListener', rtype: 'callback' }, { name: 'removeListener', rtype: 'promise' }] }],
    nativePromise: (e, m, o) => (m === 'removeListener' ? (delete g.dinleyen[o.eventName]?.[o.callbackId], Promise.resolve()) : cevap[e][m](o)),
    nativeCallback: async (e, m, o, f) => { const id = String(++sira); (g.dinleyen[o.eventName] ??= {})[id] = f; return id; },
  };
  // MainActivity.java: geri tuşu sayfaya bu olayla gelir
  g.geri = () => window.dispatchEvent(new Event('telefonGeri'));
  let gizli = false;
  Object.defineProperty(document, 'visibilityState', { get: () => (gizli ? 'hidden' : 'visible') });
  g.arkaPlan = (b) => { gizli = b; document.dispatchEvent(new Event('visibilitychange')); };
  navigator.vibrate = () => { g.titresim++; return true; };
}

(async () => {
  const b = await chromium.launch();
  const hatalar = [];
  const bekle = (kosul, yazi) => { if (!kosul) hatalar.push(yazi); };
  const sayfa = async (c, { yaziZoom, pay } = {}) => {
    const p = await c.newPage();
    p.on('pageerror', (e) => hatalar.push(`sayfa hatası: ${e.message}`));
    if (pay) await (await c.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: { top: UST, topMax: UST, bottom: ALT, bottomMax: ALT } });
    await p.goto(ADRES);
    if (yaziZoom) await p.addStyleTag({ content: `html{-webkit-text-size-adjust:${yaziZoom}%!important;text-size-adjust:${yaziZoom}%!important}` });
    await p.waitForTimeout(400);
    return p;
  };
  const ac = async ({ boy = [360, 640], kayit = {}, dil = 'tr', ...x } = {}) => {
    const c = await b.newContext({ viewport: { width: boy[0], height: boy[1] }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
    await c.addInitScript(taklit, { ...kayit, ayarlar: { dil, ...kayit.ayarlar } });
    const p = await sayfa(c, x);
    return p;
  };
  const geri = async (p) => { await p.evaluate(() => window.TAKLIT.geri()); await p.waitForTimeout(250); };
  const basla = async (p) => { await p.locator('.acilis .dugme.ana').click(); await p.waitForTimeout(150); };
  // Yeni ekran düzeni (30 Aralık 2026): alt sekme çubuğu yok. 1 Günlük, 2 Albüm ana ekrandaki düğmelerden açılır;
  // başka bir sayfadaysa önce sol üstteki geri düğmesiyle ana ekrana dönülür.
  const sekme = async (p, i) => {
    if (await p.locator('.sayfa-ust .yuvarlak-dugme').count()) { await p.locator('.sayfa-ust .yuvarlak-dugme').click(); await p.waitForTimeout(150); }
    if (i) { await p.locator(i === 1 ? '.ana-gunluk' : '.ana-album').click(); await p.waitForTimeout(150); }
  };
  const devamEt = async (p) => { await p.locator('.ana-dugmeler .dugme').first().click(); await p.waitForTimeout(400); };
  const say = (p, s) => p.locator(s).count();
  const cek = async (p, ad) => { if (CIKTI) { await p.waitForTimeout(500); await p.screenshot({ path: path.join(CIKTI, `${ad}.png`) }); } };

  // 1. Geri tuşu: pencere kapanır, masadan ana ekrana (yarım el durur), ana ekrandan açılışa, açılışta soru; yalnız "Evet" kapatır
  {
    const p = await ac({ kayit: { yarimEl: YARIM(), geriAl: { kalan: 0 } } });
    await basla(p); await devamEt(p);
    // Masada: Mola → Ayarlar → alt sayfa; geri tuşu her seferinde bir adım geri gelir, sonunda masa kalır
    await p.locator('.mola-dugmesi').click(); await p.waitForTimeout(200);
    bekle((await say(p, '.mola-kagidi')) === 1, 'mola açılmadı');
    await p.locator('.mola-ayarlar').click(); await p.waitForTimeout(200);
    bekle((await say(p, '.ayar-kagidi')) === 1, 'ayarlar açılmadı');
    await p.locator('.ayar-kisayol[data-sayfa="gorunum"]').click(); await p.waitForTimeout(200);
    await geri(p);
    bekle((await say(p, '.ayar-kagidi .ayar-kisayol')) > 0, 'geri: ayarların alt sayfasından ilk sayfaya dönmedi');
    await geri(p);
    bekle((await say(p, '.ayar-kagidi')) === 0 && (await say(p, '.mola-kagidi')) === 1, 'geri: ayarlar kapanıp mola kalmadı');
    await geri(p);
    bekle((await say(p, '.kagit')) === 0 && (await say(p, '.masa')) === 1, 'geri: mola kapanıp masa kalmadı');
    await p.locator('.mola-dugmesi').click(); await p.waitForTimeout(200);
    await p.locator('.mola-yeni-el').click(); await p.waitForTimeout(200);
    bekle((await say(p, '.yeni-el-kagidi')) === 1, 'yeni el sorusu gelmedi');
    await geri(p);
    bekle((await say(p, '.yeni-el-kagidi')) === 0 && (await say(p, '.masa')) === 1, 'geri: soru kapanıp masa kalmadı');
    if (await say(p, '.mola-kagidi')) await geri(p);
    bekle((await say(p, '.kagit')) === 0 && (await say(p, '.masa [data-kart]')) === 13, 'geri: sorudan sonra el yerinde değil');
    await geri(p);
    bekle((await say(p, '.ana-ekran')) === 1, 'geri: masadan ana ekrana dönmedi');
    await cek(p, 'geri-ana-ekran');
    await devamEt(p);
    bekle((await say(p, '.masa [data-kart]')) === 13, 'geri tuşundan sonra "Oyuna devam et" eli açmadı');
    await geri(p); await geri(p);
    bekle((await say(p, '.acilis')) === 1, 'geri: ana ekrandan açılışa dönmedi');
    await geri(p);
    bekle((await say(p, '.cikis-kagidi')) === 1, 'geri: açılışta çıkış sorusu yok');
    await cek(p, 'geri-cikis-sorusu');
    await geri(p);
    bekle((await say(p, '.cikis-kagidi')) === 0, 'geri: çıkış sorusu kapanmadı');
    await geri(p);
    await p.locator('.cikis-evet').click(); await p.waitForTimeout(300);
    bekle((await p.evaluate(() => window.TAKLIT?.cikis).catch(() => 0)) === 1, '"Evet" uygulamayı kapatmadı');
    await p.context().close();
  }
  // 2. Arka planda süre ve dağıtım titreşimi durur
  {
    const p = await ac();
    await basla(p); await p.locator('.ana-yeni-oyun').click(); await p.locator('.yeni-oyun .sayfa-alt .dugme').click();
    await p.waitForTimeout(500);
    await p.evaluate(() => window.TAKLIT.arkaPlan(true));
    const once = await p.evaluate(() => window.TAKLIT.titresim);
    const sure = () => p.locator('.masa-sayaclar').innerText();
    const s = await sure();
    await p.waitForTimeout(2600);
    const fazla = (await p.evaluate(() => window.TAKLIT.titresim)) - once;
    bekle(once > 0 && fazla === 0, `arka planda ${fazla} titreşim (öncesi ${once})`);
    bekle((await sure()) === s, 'arka planda süre işledi');
    await p.evaluate(() => window.TAKLIT.arkaPlan(false));
    await p.waitForTimeout(1300);
    bekle((await sure()) !== s, 'dönünce süre sürmedi');
    await p.context().close();
  }
  // 2b. Yavaş telefonda kısa sürükleme: sayfa meşgulken bas, kaydır, kalk birikir ve art arda işlenir; yine hamle sayılır
  //     (24 Aralık 2026: dokunuş sanılıyor, kart yalnız seçiliyordu). Hamle eli bitirir, yarım el silinir.
  {
    const p = await ac({ kayit: { yarimEl: YARIM() } });
    await basla(p); await devamEt(p);
    const orta = (id) => p.locator(`[data-kart="${id}"]`).boundingBox().then((r) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 }));
    const a = await orta('7-maca-1'), z = await orta('7-maca-2');
    const o = await p.context().newCDPSession(p);
    void p.evaluate(() => setTimeout(() => { const t = performance.now(); while (performance.now() - t < 300); }, 0));
    await new Promise((r) => setTimeout(r, 30));
    const parmak = (type, q) => o.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [q] : [] });
    await Promise.all([parmak('touchStart', a), parmak('touchMove', { x: (a.x + z.x) / 2, y: (a.y + z.y) / 2 }), parmak('touchMove', z), parmak('touchEnd')]);
    await p.waitForTimeout(1500);
    bekle((await p.evaluate(() => localStorage.getItem('kartOyunu.yarimEl'))) === null, 'yavaş telefonda kısa sürükleme hamle sayılmadı');
    await p.context().close();
  }
  // 3. İnternetsiz: paketin dışına hiçbir istek gitmez (oyun dosyaları paketin içinde)
  {
    const c = await b.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
    await c.addInitScript(taklit, { yarimEl: YARIM() });
    const disari = [];
    await c.route('**', (r) => (r.request().url().startsWith(ADRES) || r.request().url().startsWith('data:') ? r.continue() : (disari.push(r.request().url()), r.abort())));
    const p = await sayfa(c);
    await basla(p); await sekme(p, 1); await sekme(p, 2); await sekme(p, 0); await devamEt(p);
    bekle((await say(p, '.masa [data-kart]')) === 13, 'internetsiz: masa açılmadı');
    bekle(disari.length === 0, `internete istek gitti: ${disari.join(', ')}`);
    // 4. Android oyunu kapatırsa (haber vermeden) son hamle durur
    await p.locator('[data-kart="7-maca-1"]').click(); await p.locator('.sutun-yeri, .yuva').nth(3).click({ timeout: 500 }).catch(() => {});
    await p.waitForTimeout(100);
    const kayit = await p.evaluate(() => localStorage.getItem('kartOyunu.yarimEl'));
    const o = await c.newCDPSession(p);
    await Promise.race([o.send('Page.crash').catch(() => {}), p.waitForTimeout(500).catch(() => {}), new Promise((r) => setTimeout(r, 700))]);
    const y = await sayfa(c);
    bekle((await y.evaluate(() => localStorage.getItem('kartOyunu.yarimEl'))) === kayit, 'kapatılan oyunun yarım eli değişti');
    await basla(y); await devamEt(y);
    bekle((await say(y, '.masa [data-kart]')) === 13, 'kapatılan oyunda yarım el açılmadı');
    await c.close();
  }
  // 5. Ekranlar: taşma, kamera deliği ve alt çubuk payı, web'i anlatan yazı. Telefonun kendi yazı ayarı pakette etkisiz
  //    (MainActivity.java); burada oyunun "Büyük" ayarı denenir. YAZI_ZOOM=130: ayar etkisiz olmasaydı ne olurdu.
  const java = readFileSync(path.join(__dirname, '../android/app/src/main/java/company/kems/cardsclub/MainActivity.java'), 'utf8');
  bekle(/setTextZoom\(100\)/.test(java), 'telefonun yazı boyutu ayarı oyunu etkiliyor (MainActivity.java)');
  bekle(/OnBackPressedCallback\(true\)/.test(java) && java.includes("new Event('telefonGeri')"), 'geri tuşu oyuna haber verilmiyor (MainActivity.java)');
  for (const boy of [[360, 640], [412, 915]]) for (const dil of ['tr', 'en', 'pt']) for (const yaziBoyu of ['normal', 'buyuk']) {
    let p = await ac({ boy, dil, kayit: { yarimEl: YARIM(), geriAl: { kalan: 0 }, ayarlar: { yaziBoyu } }, pay: true, yaziZoom: process.env.YAZI_ZOOM });
    const bak = async (ad) => {
      const s = await p.evaluate(({ UST, ALT, en, boy }) => {
        const c = [];
        const gorunur = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' ? r : null; };
        for (const e of document.querySelectorAll('button, h1, h2, a, input, .masa-bilgi, .hap, .oyun-sonu-kutu, .kazandin-govde, .sayfa-sag, .uyari, .mola-bilgi, .kagit-metin')) {
          const r = gorunur(e); if (!r || e.closest('.hareket-kalkani')) continue;
          const ustte = document.elementFromPoint(r.x + r.width / 2, Math.min(boy - 1, Math.max(0, r.y + r.height / 2)));
          if (!ustte || !(e.contains(ustte) || ustte.contains(e))) continue; // üstünde pencere var
          const ad = `${e.tagName.toLowerCase()} "${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24)}"`;
          if (r.right > en + 1 || r.left < -1) c.push(`${ad} yandan taşıyor`);
          const kayar = e.closest('.ayarlar, .sekme-ekrani, .kagit-govde, .sayfa-govde, .takvim-alani');
          const kaydi = kayar && (kayar.scrollTop > 0 || kayar.scrollHeight > kayar.clientHeight + 1);
          if (r.top < UST - 1 && !(kaydi && kayar.scrollTop > 0)) c.push(`${ad} kamera deliğinin altında (${Math.round(r.top)})`);
          if (r.bottom > boy - ALT + 1 && !kaydi) c.push(`${ad} alt çubuğun altında (${Math.round(boy - r.bottom)})`);
          if (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 2 && !e.querySelector('svg')) c.push(`${ad} yazısı sığmıyor`);
        }
        const yazi = [...document.querySelectorAll('.cerceve *')].filter((e) => !e.closest('.hukuk-metni, [data-reklam]')).flatMap((e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data)).join('\n');
        for (const m of yazi.matchAll(/.*(web s|web'|web v|on the web|vers[ãa]o web|na web|navegador|reklam|\bads?\b|an[úu]ncio|yer tutucu|placeholder|\[|deneme).*/gi)) if (!/Web adresinde|Open on the web|Abrir na web/.test(m[0])) c.push(`yazı: "${m[0].slice(0, 60)}"`);
        return c;
      }, { UST, ALT, en: boy[0], boy: boy[1] });
      for (const x of new Set(s)) hatalar.push(`${boy.join('x')} ${dil} ${yaziBoyu} · ${ad}: ${x}`);
      if (yaziBoyu === 'normal' || process.env.YAZI_ZOOM) await cek(p, `${ad}-${boy[0]}-${dil}`);
    };
    await bak('acilis'); await basla(p); await bak('ana-ekran');
    await sekme(p, 1); await bak('mucadeleler');
    await p.locator('.gunluk-etkinlik').click(); await p.waitForTimeout(200); await bak('etkinlik'); await geri(p);
    await sekme(p, 2); await bak('ben');
    await sekme(p, 0); await p.locator('.ana-yeni-oyun').click(); await p.waitForTimeout(500); await bak('yeni-el-ana'); // yarım el var: önce "Yeni el mi?" sorulur
    await p.locator('.yeni-el-vazgec').click(); await p.waitForTimeout(300);
    await p.locator('.ana-ayar').click(); await p.waitForTimeout(500); await bak('ayarlar');
    for (const s of ['nasil', 'gorunum', 'masa', 'dil']) { await p.locator(`.ayar-kisayol[data-sayfa="${s}"]`).click(); await p.waitForTimeout(250); await bak(`ayarlar-${s}`); await geri(p); }
    await p.locator('.ayar-kisayol[data-sayfa="hakkinda"]').click(); await p.waitForTimeout(250); await bak('hakkinda');
    await p.locator('.hakkinda-satir').last().click(); await p.waitForTimeout(200);
    const lisans = await p.locator('.lisanslar').innerText();
    bekle(!lisans.includes('['), `${dil}: lisanslarda iç not: ${lisans.match(/.*\[.*/)?.[0]}`);
    await geri(p); await geri(p); await geri(p);
    bekle((await say(p, '.kagit')) === 0 && (await say(p, '.ana-ekran')) === 1, 'geri: ayarlar kapanıp ana ekran kalmadı');
    await devamEt(p); await bak('masa');
    await p.locator('.mola-dugmesi').click(); await p.waitForTimeout(500); await bak('mola');
    await p.locator('.mola-yeni-el').click(); await p.waitForTimeout(500); await bak('yeni-el');
    await geri(p); if (await say(p, '.mola-kagidi')) await geri(p);
    // Geri al hakkı biten el: bir hamle, sonra "Geri al" kutusu
    await p.locator('[data-kart="7-maca-1"]').click(); await p.waitForTimeout(300);
    const y = p.locator('.masa-dugmeler .dugme').first();
    if (await y.isDisabled()) { // dokunma hamle yaptırmadıysa sürükle
      const a = await p.locator('[data-kart="7-maca-1"]').boundingBox();
      await p.mouse.move(a.x + 9, a.y + 9); await p.mouse.down(); await p.mouse.move(a.x + 60, a.y + 20, { steps: 5 }); await p.mouse.move(a.x + 40 + a.width, a.y + 20, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(500);
    }
    if (await y.isEnabled()) { await y.click(); await p.waitForTimeout(300); bekle((await say(p, '.oyun-sonu-kutu[data-reklam]')) === 1, 'geri al kutusu gelmedi'); await bak('geri-al-kutusu'); }
    else hatalar.push(`${boy.join('x')} ${dil}: geri al denenemedi`);
    await p.context().close();
    // Yarım el yokken: ana ekran ("Oyna") ve Yeni oyun sayfası
    p = await ac({ boy, dil, kayit: { ayarlar: { yaziBoyu } }, pay: true, yaziZoom: process.env.YAZI_ZOOM });
    await basla(p); await bak('ana-ekran-bos');
    await p.locator('.ana-yeni-oyun').click(); await p.waitForTimeout(400); await bak('yeni-oyun');
    await p.context().close();
  }
  await b.close();
  if (hatalar.length) { console.error(`telefon-denetimi: ${hatalar.length} sorun\n  - ` + hatalar.join('\n  - ')); process.exit(1); }
  console.log('Telefon denetimi: hepsi doğru.');
})();
