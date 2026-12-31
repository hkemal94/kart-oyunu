// Haklar, reklam kutusu ve mücadele ödülleri ekranda (28 Aralık 2026): derlenmiş oyunu tarayıcıda telefon boyunda oynar. "telefon"da Android
// köprüsü ve AdMob taklit edilir (gerçek reklam yok); gerçek telefonun yerine geçmez.
//   npm run build:magaza, npx vite preview --port 4173, TUR=telefon node araclar/reklam-ekran-denetimi.cjs
//   npm run build,        npx vite preview --port 4173, TUR=web     node araclar/reklam-ekran-denetimi.cjs   (ADRES=…, CIKTI=klasör)
const { chromium } = require('playwright');
const path = require('node:path');
const ADRES = process.env.ADRES || 'http://localhost:4173/';
const TUR = process.env.TUR || 'telefon';
const CIKTI = process.env.CIKTI;
const T = ['maca', 'kupa', 'karo', 'sinek'];
const k = (takim, deger, acik = true) => ({ id: `${takim}-${deger}`, takim, deger, acik });
const acikta = ['maca-1', 'kupa-7', 'sinek-6', 'sinek-12'];
const deste = T.flatMap((t) => Array.from({ length: 13 }, (_, i) => k(t, i + 1, false))).filter((x) => !acikta.includes(x.id));
const klasik = { sutunlar: [[k('maca', 1)], [k('kupa', 7)], [k('sinek', 6)], [k('sinek', 12)], [], [], []], temeller: [[], [], [], []], deste, acilan: [], cekme: 1 };
const el = (oyun, zorluk, masa, ek = {}) => ({ surum: 1, oyun, zorluk, saniye: 5, hak: { elBasi: 3, kalan: 3 }, masa: { ...masa, hamle: 3 }, ...ek });

function taklit({ kayit, telefon, avrupa, internetYok }) {
  if (!localStorage.getItem('taklit')) {
    localStorage.setItem('taklit', '1');
    for (const [a, v] of Object.entries(kayit)) localStorage.setItem(`kartOyunu.${a}`, JSON.stringify(v));
  }
  window.baglamlar = [];
  const B = window.AudioContext;
  window.AudioContext = class extends B { constructor(...x) { super(...x); window.baglamlar.push(this); } };
  if (!telefon) return;
  const g = (window.TAKLIT = { istek: [], acik: null, sessiz: false, form: 0, internetYok, onay: { status: avrupa ? 'REQUIRED' : 'NOT_REQUIRED', isConsentFormAvailable: !!avrupa, canRequestAds: !avrupa, privacyOptionsRequirementStatus: avrupa ? 'REQUIRED' : 'NOT_REQUIRED' } });
  const dinleyen = {};
  const haber = (ad) => Object.values(dinleyen[ad] ?? {}).forEach((f) => f({}));
  const formla = async () => { g.form++; return (g.onay = { ...g.onay, status: 'OBTAINED', canRequestAds: true }); };
  const cevap = {
    App: { exitApp: async () => {} },
    TelefonSesi: { sessizMi: async () => ({ sessiz: g.sessiz }) },
    AdMob: {
      initialize: async (o) => { g.sinif = o.maxAdContentRating; },
      requestConsentInfo: async () => { if (g.internetYok) throw new Error('internet yok'); return g.onay; },
      showConsentForm: formla, showPrivacyOptionsForm: formla,
      // Sırayla yükleme (30 Aralık 2026): aynı anda kaç istek yolda ve reklam ekrandayken istek geldi mi, sayılır.
      prepareRewardVideoAd: async (o) => {
        g.istek.push(o);
        if (g.acik) g.gosterimdeIstek = (g.gosterimdeIstek ?? 0) + 1;
        g.yolda = (g.yolda ?? 0) + 1;
        g.enCokYolda = Math.max(g.enCokYolda ?? 0, g.yolda);
        await new Promise((r) => setTimeout(r, g.gecikme ?? 30));
        g.yolda--;
        return { adUnitId: o.adId };
      },
      // red: eklenti reklamı tablosunda bulamaz (yüklenirken kaybolmuş); reklam ekranı hiç açılmaz.
      showRewardVideoAd: () => new Promise((tamam, red) => {
        g.gosterim = (g.gosterim ?? 0) + 1;
        if (g.red) return red(new Error('No Reward Video Ad can be shown. It was not prepared or maybe it failed to be prepared.'));
        haber('onRewardedVideoAdShowed');
        g.acik = { tamam, red };
      }),
    },
  };
  // Reklam: ödül kazanılır, sonra kapanır; ya da yarıda kapanır
  g.bitir = (odul) => { const a = g.acik; g.acik = null; if (odul) a.tamam({ type: 'x', amount: 1 }); else a.red(new Error('kapandı')); setTimeout(() => haber('onRewardedVideoAdDismissed'), 50); };
  window.androidBridge = { postMessage() {} };
  let sira = 0;
  const y = (name, rtype = 'promise') => ({ name, rtype });
  window.Capacitor = {
    PluginHeaders: Object.entries(cevap).map(([name, m]) => ({ name, methods: [...Object.keys(m).map((a) => y(a)), y('addListener', 'callback'), y('removeListener')] })),
    nativePromise: (e, m, o) => (m === 'removeListener' ? (delete dinleyen[o.eventName]?.[o.callbackId], Promise.resolve()) : cevap[e][m](o)),
    nativeCallback: async (e, m, o, f) => { const id = String(++sira); (dinleyen[o.eventName] ??= {})[id] = f; return id; },
  };
  navigator.vibrate = () => true;
}

(async () => {
  const { denemeMasasi } = await import('../src/kart/deneme.ts');
  const { kareler } = await import('../src/oyun/etkinlik.ts');
  const b = await chromium.launch();
  const hatalar = [];
  const bekle = (kosul, yazi) => { if (!kosul) hatalar.push(yazi); return kosul; };
  const ac = async ({ kayit = {}, dil = 'tr', boy = [390, 844], saat, ...x } = {}) => {
    const c = await b.newContext({ viewport: { width: boy[0], height: boy[1] }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
    if (saat) await c.clock.install({ time: new Date(saat) });
    await c.addInitScript(taklit, { kayit: { ...kayit, ayarlar: { dil } }, telefon: TUR === 'telefon', ...x });
    const p = await c.newPage();
    p.setDefaultTimeout(5000);
    p.on('pageerror', (e) => hatalar.push(`sayfa hatası: ${e.message}`));
    await p.goto(ADRES);
    await p.locator('.acilis .dugme.ana').click();
    await p.waitForTimeout(300);
    return p;
  };
  const devam = async (p) => { await p.locator('.ana-dugmeler .dugme').first().click(); await p.waitForTimeout(500); };
  const dugme = (p, i) => p.locator('.masa-dugmeler .dugme').nth(i); // 0 geri al, 1 ipucu
  const hak = async (p, i) => Number(await dugme(p, i).locator('.hak').innerText());
  const kutu = (p) => p.locator('.oyun-sonu-kutu[data-reklam]');
  const durum = async (p) => ((await kutu(p).count()) ? kutu(p).getAttribute('data-reklam') : null);
  const yaniyor = async (p) => (await p.locator('.oyun-alani .ipucu, .deste.ipucu').count()) > 0;
  const cek = async (p, ad) => { if (CIKTI) { await p.waitForTimeout(400); await p.screenshot({ path: path.join(CIKTI, `${ad}.png`) }); } };
  const desteden = async (p) => { await p.locator('.deste.klasik').click(); await p.waitForTimeout(450); };
  const sn = async (p) => { const [, a, c] = /(\d+):(\d\d)/.exec(await p.locator('.masa-sayaclar').innerText()); return a * 60 + +c; };
  const sureDurur = async (p, ad) => { const s = await sn(p); await p.waitForTimeout(2300); bekle((await sn(p)) === s, `${ad} açıkken elin süresi işledi`); };

  // 1. İpucu: toplam 3; aynı masada bir hak; yeni elde yenilenmez; bitince kutu
  {
    const p = await ac({ kayit: { yarimEl: el('klasik', 1, klasik) } });
    await devam(p);
    bekle((await hak(p, 1)) === 3 && (await hak(p, 0)) === 3, 'başta haklar 3 değil');
    await dugme(p, 1).click(); await dugme(p, 1).click();
    bekle((await yaniyor(p)) && (await hak(p, 1)) === 2, 'aynı masada iki bakış bir hak saymadı');
    await cek(p, `${TUR}-masa-haklar`);
    for (const kalan of [1, 0]) { await desteden(p); await dugme(p, 1).click(); bekle((await hak(p, 1)) === kalan, `ipucu hakkı ${kalan} olmadı`); }
    await p.locator('.mola-dugmesi').click(); await p.locator('.mola-yeni-el').click(); await p.locator('.yeni-el-basla').click(); await p.waitForTimeout(2600); // yeni el artık Mola'da
    bekle((await hak(p, 1)) === 0, 'yeni elde ipucu yenilendi');
    await dugme(p, 1).click(); await p.waitForTimeout(150);
    bekle((await durum(p)) === 'hazir', `ipucu bitince kutu: ${await durum(p)}`);
    await cek(p, `${TUR}-ipucu-kutusu`);
    await sureDurur(p, 'ipucu kutusu');
    // "Hayır, teşekkürler"
    await kutu(p).locator('.ikincil').click();
    bekle((await durum(p)) === null && (await hak(p, 1)) === 0, '"Hayır, teşekkürler" kapatmadı');
    { const s = await sn(p); await p.waitForTimeout(2300); bekle((await sn(p)) > s, 'kutu kapanınca süre yürümedi'); }
    await dugme(p, 1).click();
    if (TUR === 'telefon') {
      await kutu(p).locator('.ana').click(); await p.waitForTimeout(300);
      bekle(await p.evaluate(() => !!window.TAKLIT.acik), 'reklam açılmadı');
      const ses = () => p.evaluate(() => window.baglamlar.map((x) => x.state).join());
      bekle((await ses()) === 'suspended', `reklam açıkken kart sesleri susmadı (${await ses()})`);
      const once = await sn(p);
      await p.waitForTimeout(2600);
      bekle((await sn(p)) === once, 'reklam açıkken elin süresi işledi');
      await p.evaluate(() => window.TAKLIT.bitir(false)); await p.waitForTimeout(400);
      bekle((await durum(p)) !== null && (await hak(p, 1)) === 0 && !(await yaniyor(p)), 'yarıda kapanan reklam ödül verdi ya da kutu kapandı');
      bekle((await ses()) === 'running', `reklam kapanınca kart sesleri dönmedi (${await ses()})`);
      await kutu(p).locator('.ana').click(); await p.waitForTimeout(200);
      await p.evaluate(() => { window.TAKLIT.sessiz = true; window.TAKLIT.bitir(true); }); await p.waitForTimeout(400);
      bekle((await ses()) === 'suspended', 'telefon sessize alındı, reklamdan sonra ses döndü');
      bekle(await p.evaluate(() => window.TAKLIT.istek.length >= 3 && window.TAKLIT.istek.every((o) => o.npa === true) && window.TAKLIT.sinif === 'ParentalGuidance'), 'istekler npa değil ya da içerik sınıfı PG değil');
      await p.waitForTimeout(1200);
      const s2 = await sn(p);
      await p.waitForTimeout(1500);
      bekle((await sn(p)) > s2, 'reklamdan sonra süre yürümedi');
    } else {
      await kutu(p).locator('.ana').click(); await p.waitForTimeout(200);
      bekle(await yaniyor(p), "web'de hak hemen gelmedi");
    }
    bekle((await durum(p)) === null && (await hak(p, 1)) === 0, 'ödül kullanılmadı ya da kutu kapanmadı');
    await p.waitForTimeout(1700);
    await dugme(p, 1).click(); await p.waitForTimeout(100);
    bekle((await yaniyor(p)) && (await durum(p)) === null, 'reklamdan sonra aynı masada ipucu yeniden gösterilmedi');
    await desteden(p); await dugme(p, 1).click(); await p.waitForTimeout(150);
    bekle((await durum(p)) === 'bekle' && /5 dakika/.test(await kutu(p).innerText()), 'ipucu için 5 dakika beklemesi yazmıyor');
    bekle((await kutu(p).locator('.reklam-yeri').count()) === 0, 'bekleme varken ne kazanılacağı da yazıyor');
    await sureDurur(p, 'bekleme kutusu');
    await cek(p, `${TUR}-ipucu-bekle`);
    await p.context().close();
  }
  // 2. Geri al: toplam 3, sonra günde 5; kapatıp açınca yenilenmez
  {
    const p = await ac({ kayit: { yarimEl: el('klasik', 1, klasik), geriAl: { kalan: 1 } } });
    await devam(p);
    await desteden(p); await desteden(p);
    await dugme(p, 0).click(); await p.waitForTimeout(300);
    bekle((await hak(p, 0)) === 0, 'geri al hakkı düşmedi');
    for (let i = 0; i < 5; i++) {
      await dugme(p, 0).click(); await p.waitForTimeout(150);
      if (!bekle((await durum(p)) === 'hazir', `geri al kutusu ${i + 1}: ${await durum(p)}`)) break;
      if (!i) { await cek(p, `${TUR}-geri-al-kutusu`); await sureDurur(p, 'geri al kutusu'); }
      await kutu(p).locator('.ana').click(); await p.waitForTimeout(200);
      if (TUR === 'telefon') { await p.evaluate(() => window.TAKLIT.bitir(true)); await p.waitForTimeout(300); }
      bekle((await hak(p, 0)) === 1, 'reklam bir geri al hakkı vermedi');
      await dugme(p, 0).click(); await p.waitForTimeout(300); await desteden(p);
    }
    await dugme(p, 0).click(); await p.waitForTimeout(150);
    bekle((await durum(p)) === 'doldu', `günde 5'ten sonra kutu: ${await durum(p)}`);
    bekle((await kutu(p).locator('.reklam-yeri').count()) === 0, 'günün hakkı dolmuşken ne kazanılacağı da yazıyor');
    await cek(p, `${TUR}-gun-doldu`);
    await p.reload(); await p.locator('.acilis .dugme.ana').click(); await devam(p);
    bekle((await hak(p, 0)) === 0, 'kapatıp açınca geri al yenilendi');
    await p.context().close();
  }
  // 3. Gösterecek ipucu yoksa hak düşmez, kutu açılmaz
  for (const kalan of [2, 0]) {
    const bos = { sutunlar: Array.from({ length: 10 }, (_, i) => [k(i < 5 ? 'maca' : 'kupa', 3)]).map((s, i) => [{ ...s[0], id: `x${i}` }]), deste: [], tamamlanan: Array(8).fill('maca') };
    bos.tamamlanan = Array(7).fill('maca'); // 91 kart; kalan 13'ün hepsi aynı değerde
    bos.sutunlar[0] = [...Array.from({ length: 3 }, (_, i) => ({ ...k('maca', 3, false), id: `k${i}` })), ...bos.sutunlar[0]];
    const p = await ac({ kayit: { yarimEl: el('spider', 1, bos), ipucu: { kalan } } });
    await devam(p); await dugme(p, 1).click(); await p.waitForTimeout(150);
    bekle((await p.locator('.uyari').count()) === 1 && (await hak(p, 1)) === kalan && (await durum(p)) === null, `ipucu yokken hak ${kalan}: uyarı gelmedi, hak düştü ya da kutu açıldı`);
    await p.context().close();
  }
  // 4. Mücadele ödülleri: gün, ay, etkinlik; bir kez
  {
    const kazan = denemeMasasi('kazan');
    const cift = async (p) => { const y = await p.locator(`[data-kart="${kazan.masa.sutunlar[1][0].id}"]`).boundingBox(); await p.mouse.dblclick(y.x + 8, y.y + 8); };
    const cepler = (p) => p.evaluate(() => ['ipucu', 'geriAl'].map((a) => JSON.parse(localStorage.getItem(`kartOyunu.${a}`) ?? '{"kalan":3}').kalan).join());
    const sonu = async (p) => { for (const s = Date.now() + 30e3; Date.now() < s && !(await p.locator('.kazandin').count()); ) { await p.clock.runFor(500); await p.waitForTimeout(80); } return p.locator('.kazandin').innerText(); };
    const GUN = '2027-01-31';
    const gunler = Array.from({ length: 30 }, (_, i) => `2027-01-${String(i + 1).padStart(2, '0')}`);
    const gunluk = async (ad, yildizlar, beklenen, satir) => {
      const p = await ac({ saat: `${GUN}T10:00:00+03:00`, kayit: { gunluk: { yildizlar }, gunlukYarimEl: el('spider', kazan.renk, kazan.masa, { tarih: GUN }) } });
      await p.locator('.ana-gunluk').click(); await p.locator('.gunluk-oyna').click(); await p.clock.runFor(400);
      await cift(p);
      const y = await sonu(p);
      bekle((await cepler(p)) === beklenen, `${ad}: cepler ${await cepler(p)}, beklenen ${beklenen}`);
      bekle(satir ? y.includes(satir) : !y.includes('Ödül'), `${ad}: oyun sonu yazısı: ${y.replace(/\n/g, ' | ')}`);
      await p.clock.runFor(1500); await cek(p, `${TUR}-odul-${ad}`);
      await p.reload(); await p.waitForTimeout(300);
      bekle((await cepler(p)) === beklenen, `${ad}: kapatıp açınca ödül tekrarlandı`);
      await p.context().close();
    };
    await gunluk('gun', [], '4,4', 'Ödül: 1 ipucu ve 1 geri al hakkı');
    await gunluk('ay', gunler, '7,7', 'Ödül: 4 ipucu ve 4 geri al hakkı');
    await gunluk('ayni-gun', [...gunler, GUN], '3,3', null); // daha önce kazanılmış: geriye dönük ödül yok
    const kare = kareler(1).findIndex((x) => x.oyun === 'spider' && x.oyunZorluk === kazan.renk);
    const an = new Date('2027-01-10T10:00:00+03:00').getTime();
    for (const [ad, acilan, beklenen, satir] of [['etkinlik', [...Array(20).keys()].filter((i) => i !== kare), '6,6', 'Ödül: 3 ipucu ve 3 geri al hakkı'], ['etkinlik-karesi', [], '3,3', null]]) {
      const p = await ac({ saat: an, kayit: { etkinlik: { ilk: an - 86400e3, acilan: { 1: acilan } }, etkinlikYarimEl: el('spider', kazan.renk, kazan.masa, { etkinlik: 1, kare }) } });
      await p.locator('.ana-hap').click(); await p.clock.runFor(300);
      await p.locator('.etkinlik-slayt').first().locator('.etkinlik-izgara > *').nth(kare).click(); await p.locator('.etkinlik-alt .dugme.ana').click(); await p.clock.runFor(400);
      await cift(p);
      const y = await sonu(p);
      bekle((await cepler(p)) === beklenen, `${ad}: cepler ${await cepler(p)}, beklenen ${beklenen}`);
      bekle(satir ? y.includes(satir) : !y.includes('Ödül'), `${ad}: oyun sonu yazısı: ${y.replace(/\n/g, ' | ')}`);
      await p.clock.runFor(1500); await cek(p, `${TUR}-odul-${ad}`);
      await p.context().close();
    }
  }
  // 5. Telefon: reklam yokken sakin yazı, üç dilde ve küçük ekranda taşma yok; Avrupa'da form ve "Gizlilik seçenekleri"
  if (TUR === 'telefon') {
    for (const dil of ['tr', 'en', 'pt'])
      for (const boy of [[320, 568], [390, 844]])
        for (const internetYok of [true, false]) {
          const p = await ac({ dil, boy, internetYok, kayit: { yarimEl: el('klasik', 1, klasik), ipucu: { kalan: 0 } } });
          await devam(p); await dugme(p, 1).click(); await p.waitForTimeout(200);
          bekle((await durum(p)) === (internetYok ? 'yok' : 'hazir'), `${dil} ${boy}: kutu ${await durum(p)}`);
          const tasan = await p.evaluate(() => [...document.querySelectorAll('.oyun-sonu-kutu, .oyun-sonu-kutu *, .masa-dugmeler .dugme')].filter((e) => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || r.bottom > innerHeight || e.scrollWidth > e.clientWidth + 1; }).length);
          bekle(!tasan, `${dil} ${boy}: ${tasan} yazı taşıyor`);
          bekle(!/[{}|]/.test(await kutu(p).innerText()), `${dil}: doldurulmamış yazı`);
          if (boy[0] === 390 || dil === 'pt') await cek(p, `telefon-${internetYok ? 'reklam-yok' : 'hazir'}-${dil}-${boy[0]}`);
          if (internetYok) { await p.evaluate(() => (window.TAKLIT.internetYok = false)); await kutu(p).locator('.ikincil').click(); await desteden(p); }
          await p.context().close();
        }
    for (const avrupa of [true, false]) {
      const p = await ac({ avrupa });
      await p.locator('.ana-ayar').click(); await p.locator('.ayar-kisayol[data-sayfa="hakkinda"]').click(); await p.waitForTimeout(400);
      const satir = p.locator('[data-reklam="gizlilik-secenekleri"]');
      bekle((await satir.count()) === (avrupa ? 1 : 0), `Gizlilik seçenekleri (${avrupa ? 'Avrupa' : 'öbür'}): ${await satir.count()}`);
      if (avrupa) { await satir.scrollIntoViewIfNeeded(); await cek(p, 'telefon-gizlilik-secenekleri'); await satir.click(); await p.waitForTimeout(200); bekle((await p.evaluate(() => window.TAKLIT.form)) === 2, 'gizlilik formu açılmadı'); }
      await p.context().close();
    }
  }
  // 6. İKİ reklam yerinin her biri (30 Aralık 2026): ödül tam bir kez (düğmeye art arda iki kez basılsa da), yarıda kapanınca ve
  // eklenti göstermeyi reddedince hak da günün sayacı da artmaz; reddedilince kutuda "şu an reklam yok" yazar, yerine hemen yenisi
  // istenir ve düğme geri gelir. Reklamlar teker teker yüklenir, reklam ekrandayken yüklenmez.
  if (TUR === 'telefon') {
    for (const [tur, i] of [['ipucu', 1], ['geriAl', 0]]) {
      const p = await ac({ kayit: { yarimEl: el('klasik', 1, klasik), [tur]: { kalan: 0 } } });
      await devam(p);
      if (tur === 'geriAl') { await desteden(p); await desteden(p); }
      const t = () => p.evaluate((tur) => ({ ...window.TAKLIT, acik: !!window.TAKLIT.acik, istek: window.TAKLIT.istek.length, birim: new Set(window.TAKLIT.istek.map((o) => o.adId)).size, sayi: JSON.parse(localStorage.getItem('kartOyunu.reklam') ?? '{}').sayi?.[tur] ?? 0 }), tur);
      const ikiKez = () => p.evaluate(() => { const d = document.querySelector('.oyun-sonu-kutu[data-reklam] .dugme.ana'); d.click(); d.click(); });
      await dugme(p, i).click(); await p.waitForTimeout(300);
      bekle((await durum(p)) === 'hazir', `${tur}: kutu ${await durum(p)}`);
      const bas = await t();
      bekle(bas.enCokYolda === 1, `${tur}: reklamlar teker teker yüklenmedi (aynı anda ${bas.enCokYolda})`);
      // a) Eklenti reddeder.
      await p.evaluate(() => { window.TAKLIT.red = true; window.TAKLIT.gecikme = 500; });
      await ikiKez(); await p.waitForTimeout(150);
      const red = await t();
      bekle(red.gosterim === 1 && !red.acik, `${tur}: reddedilen reklam ${red.gosterim} kez istendi`);
      bekle(red.istek === bas.istek + 1, `${tur}: reddedilen reklamın yerine hemen yenisi istenmedi (${bas.istek} → ${red.istek})`);
      bekle((await durum(p)) === 'yok', `${tur}: reddedilince kutu "${await durum(p)}" (beklenen: yok)`);
      await p.waitForTimeout(700);
      bekle((await durum(p)) === 'hazir' && (await hak(p, i)) === 0 && (await t()).sayi === 0, `${tur}: reddedilince düğme geri gelmedi ya da ödül verildi`);
      // b) Yarıda kapanır.
      await p.evaluate(() => { window.TAKLIT.red = false; window.TAKLIT.gecikme = 30; });
      await ikiKez(); await p.waitForTimeout(250);
      bekle((await t()).gosterim === 2 && (await t()).acik, `${tur}: reklam açılmadı ya da iki kez istendi`);
      await p.evaluate(() => window.TAKLIT.bitir(false)); await p.waitForTimeout(400);
      bekle((await durum(p)) === 'hazir' && (await hak(p, i)) === 0 && (await t()).sayi === 0, `${tur}: yarıda kapanınca ödül verildi ya da sayaç arttı`);
      // c) Sonuna kadar izlenir: hak ve sayaç tam bir artar.
      await ikiKez(); await p.waitForTimeout(250);
      await p.evaluate(() => window.TAKLIT.bitir(true)); await p.waitForTimeout(400);
      const son = await t();
      const kalan = tur === 'ipucu' ? 0 : 1; // ipucu hemen kullanılır
      bekle(son.gosterim === 3 && son.sayi === 1 && (await durum(p)) === null && (await hak(p, i)) === kalan, `${tur}: ödül bir kez gelmedi (gösterim ${son.gosterim}, sayaç ${son.sayi}, hak ${await hak(p, i)})`);
      if (tur === 'ipucu') bekle(await yaniyor(p), 'ipucu: reklamdan sonra ipucu yanmadı');
      bekle(son.gosterimdeIstek === undefined && son.enCokYolda === 1 && son.istek === bas.istek + 3, `${tur}: yükleme sırası bozuk (reklam açıkken ${son.gosterimdeIstek ?? 0}, aynı anda ${son.enCokYolda}, istek ${bas.istek} → ${son.istek})`);
      console.log(`  ${tur}: ${son.birim} ayrı reklam birimi, ${son.istek} istek, aynı anda en çok ${son.enCokYolda}`);
      await p.context().close();
    }
  }
  await b.close();
  if (hatalar.length) { console.error(`reklam-ekran-denetimi (${TUR}): ${hatalar.length} sorun\n  - ` + hatalar.join('\n  - ')); process.exit(1); }
  console.log(`Reklam ekranı denetimi (${TUR}): hepsi doğru.`);
})();
