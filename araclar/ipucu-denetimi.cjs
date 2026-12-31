// İpucu ve masa denetimi (24 Aralık 2026): derlenmiş oyunu tarayıcıda telefon boyunda oynar. Gerçek telefonun yerine geçmez.
// Bölümler: 1 ipucu yanarken masanın değiştiği her yol · 2 son hamle ve otomatik çözle biten elde puan, istatistik, günün yıldızı,
// etkinlik karesi · 3 masa hata verirse kayıtlı ele dönüş · 4 günlük mücadelede yarım el varken başka oyun seçimi · 5 iki parmak ·
// 6 geri alınan saat · 7 rastgele eller (klasik 1/3 kart, Spider 1/2/4 renk). Seçmek için BOLUM=1,7
// Çalıştırma: npm run build, npx vite preview --port 4173, node araclar/ipucu-denetimi.cjs   (ADRES=…, EL=oyun başına el, CIKTI=klasör)
const { chromium } = require('playwright');
const ADRES = process.env.ADRES || 'http://localhost:4173/';
const EL = Number(process.env.EL || 60);
const CIKTI = process.env.CIKTI;
const BOLUM = new Set((process.env.BOLUM || '1,2,3,4,5,6,7').split(','));
const T = ['maca', 'kupa', 'karo', 'sinek'];
const k = (takim, deger, acik = true) => ({ id: `${takim}-${deger}`, takim, deger, acik });
const deste = (haric) => T.flatMap((t) => Array.from({ length: 13 }, (_, i) => k(t, i + 1, false))).filter((x) => !haric.includes(x.id));

// Sayfanın içinde çalışan yardımcılar: masayı ve ipucunu React'in durumundan okur
function yardimci() {
  const kancalar = () => {
    const kok = document.getElementById('kok');
    const f = kok[Object.keys(kok).find((x) => x.startsWith('__reactContainer'))]?.stateNode.current;
    const yigin = [f];
    while (yigin.length) {
      const n = yigin.pop();
      if (!n) continue;
      if (typeof n.type === 'function') {
        const l = [];
        for (let h = n.memoizedState; h && typeof h === 'object' && 'next' in h; h = h.next) l.push(h.memoizedState);
        if (l[0]?.sutunlar) return l;
      }
      yigin.push(n.sibling, n.child);
    }
    return null;
  };
  // İpucu ışığı 1,6 sn yanar; yavaş bilgisayarda iş yetişmeden sönmesin diye burada uzun tutulur
  const asil = window.setTimeout;
  window.setTimeout = (f, ms, ...x) => asil(f, ms === 1600 && document.querySelector('.kart-yeri.ipucu, .deste.ipucu') ? 60000 : ms, ...x);
  window.masaOku = () => (document.querySelector('.kart-katmani') ? (kancalar()?.[0] ?? null) : null);
  window.ipucuOku = () => kancalar()?.find((x) => x && typeof x === 'object' && 'sayi' in x && 'ipucu' in x)?.ipucu ?? null;
}

(async () => {
  const { kareler } = await import('../src/oyun/etkinlik.ts');
  const { denemeMasasi, klondikeDenemesi } = await import('../src/kart/deneme.ts');
  const b = await chromium.launch();
  const hatalar = [];
  const bekle = (kosul, yazi) => { if (!kosul) hatalar.push(yazi); return kosul; };
  const ac = async (ad, { kayit = {}, saat, az = false, boy = [390, 844], once } = {}) => {
    const c = await b.newContext({ viewport: { width: boy[0], height: boy[1] }, hasTouch: true, isMobile: true, locale: 'tr-TR', timezoneId: 'Europe/Istanbul', reducedMotion: az ? 'reduce' : 'no-preference' });
    if (saat) await c.clock.install({ time: new Date(saat) });
    await c.addInitScript((o) => {
      if (sessionStorage.getItem('kuruldu')) return;
      sessionStorage.setItem('kuruldu', '1');
      for (const [a, v] of Object.entries(o)) localStorage.setItem(`kartOyunu.${a}`, JSON.stringify(v));
    }, { ipucu: { kalan: 9999 }, geriAl: { kalan: 9999 }, ...kayit }); // haklar toplamdır (28 Aralık 2026); burada tükenmesin
    await c.addInitScript(yardimci);
    if (once) await c.addInitScript(once);
    const p = await c.newPage();
    p.setDefaultTimeout(4000);
    p.hata = [];
    p.on('pageerror', (e) => p.hata.push(e.message));
    await p.goto(ADRES);
    await p.locator('.acilis .dugme.ana').click();
    return p;
  };
  const el = (oyun, zorluk, masa, ek = {}) => ({ surum: 1, oyun, zorluk, saniye: 5, hak: { elBasi: 3, kalan: 3 }, masa: { ...masa, hamle: masa.hamle || 3 }, ...ek });
  const devamEt = async (p) => { await p.locator('.ana-dugmeler .dugme').first().click(); await p.waitForTimeout(400); };
  const dugme = (p, i) => p.locator('.masa-dugmeler .dugme').nth(i).click(); // 0 geri al, 1 ipucu
  // Yeni el artık Mola kâğıdında (30 Aralık 2026): Mola → Yeni el → "Yeni ele başla"
  const yeniElAc = async (p) => { await p.locator('.mola-dugmesi').click(); await p.locator('.mola-yeni-el').click(); await p.locator('.yeni-el-basla').click(); };
  const oku = (p, a) => p.evaluate((x) => JSON.parse(localStorage.getItem(`kartOyunu.${x}`)), a);
  const cift = async (p, id) => { const y = await p.locator(`[data-kart="${id}"]`).boundingBox(); await p.mouse.dblclick(y.x + 8, y.y + 8); };
  const surukle = async (p, id, hedef) => {
    const a = await p.locator(`[data-kart="${id}"]`).boundingBox(), h = await p.locator(hedef).first().boundingBox();
    await p.mouse.move(a.x + 10, a.y + 10); await p.mouse.down();
    await p.mouse.move(h.x + 15, h.y + 20, { steps: 4 }); await p.mouse.up();
  };
  const goruntu = async (p, ad) => { if (CIKTI) await p.screenshot({ path: `${CIKTI}/${ad}.png` }); };
  const isler = [];
  const is = (bolum, ad, f) => { if (BOLUM.has(String(bolum))) isler.push([ad, f]); };

  // 1. İpucu yanarken masa değişir
  const kapali = (haric) => ({ temeller: [[], [], [], []], acilan: [], deste: deste(haric) });
  for (const cekme of [1, 3]) {
    const as = { sutunlar: [[k('maca', 5, false), k('maca', 1)], [k('kupa', 2)], [], [], [], [], []], ...kapali(['maca-5', 'maca-1', 'kupa-2']), cekme };
    const asAcik = { ...as, sutunlar: [[k('maca', 5, false)], [k('kupa', 2)], [], [], [], [], []], acilan: [k('maca', 1)] };
    const ayrik = { sutunlar: [[k('maca', 1)], [k('kupa', 2)], [], [], [], [], []], ...kapali(['maca-1', 'kupa-2']), cekme };
    const yollar = {
      'çift dokunma': [as, (p) => cift(p, 'maca-1')],
      'dokun, sonra temele dokun': [as, async (p) => { await p.locator('[data-kart="maca-1"]').click(); await p.locator('.yuva.temel').first().click({ force: true }); }],
      'temele sürükleme': [as, (p) => surukle(p, 'maca-1', '.yuva.temel')],
      'başka sütuna sürükleme': [as, (p) => surukle(p, 'maca-1', '[data-kart="kupa-2"]')],
      'açılandan temele': [asAcik, (p) => cift(p, 'maca-1')],
      'açılandayken kart çekme': [asAcik, (p) => p.locator('.deste.klasik').click()],
      'yeni el': [as, (p) => yeniElAc(p)],
      'geri al': [ayrik, (p) => dugme(p, 0), async (p) => { await surukle(p, 'maca-1', '[data-kart="kupa-2"]'); await p.waitForTimeout(300); }],
    };
    for (const [ad, [masa, yap, once]] of Object.entries(yollar)) is(1, `${cekme} kart, ipucu sonra ${ad}`, async (baslik) => {
      const p = await ac(baslik, { kayit: { yarimEl: el('klasik', cekme, masa) } });
      await devamEt(p); if (once) await once(p);
      await dugme(p, 1); await p.waitForTimeout(150);
      bekle((await p.locator('.kart-yeri.ipucu, .yuva.ipucu').count()) >= 2, `${baslik}: ipucu yanmadı`);
      if (cekme === 1 && ad === 'çift dokunma') await goruntu(p, 'ipucu-yaniyor');
      const onceki = await p.evaluate(() => JSON.stringify(window.masaOku()));
      await yap(p); await p.waitForTimeout(700);
      bekle((await p.evaluate(() => JSON.stringify(window.masaOku()))) !== onceki, `${baslik}: masa değişmedi`);
      if (cekme === 1 && ad === 'çift dokunma') await goruntu(p, 'ipucu-sonra');
      return p;
    });
  }
  for (const [ad, masa] of [['deste boş', klondikeDenemesi('klasik-bitir').masa], ['deste dolu', klondikeDenemesi('klasik-coz1').masa]]) for (const az of [false, true])
    is(1, `ipucu sonra otomatik çöz (${ad}${az ? ', az hareket' : ''})`, async (baslik) => {
      const p = await ac(baslik, { az, kayit: { yarimEl: el('klasik', 1, masa) } });
      await devamEt(p); await dugme(p, 1); await p.waitForTimeout(100);
      await p.locator('.bitir-dugmesi').click();
      await p.locator('.kazandin').waitFor({ timeout: 15000 });
      return p;
    });

  // 2. Elin sonu ipucuyla: bütün kayıtlar yazılır
  const temeller = T.map((t) => Array.from({ length: 13 }, (_, i) => k(t, i + 1)));
  const birKala = (cekme) => ({ sutunlar: [[k('maca', 13)], [], [], [], [], [], []], temeller: [temeller[0].slice(0, 12), ...temeller.slice(1)], deste: [], acilan: [], cekme });
  const sonlar = {
    'son hamle': ['klasik', 1, birKala(1), (p) => cift(p, 'maca-13')],
    'son hamle 3 kart': ['klasik', 3, birKala(3), (p) => cift(p, 'maca-13')],
    'son kart otomatik çözle': ['klasik', 1, birKala(1), (p) => p.locator('.bitir-dugmesi').click()],
    'otomatik çöz': ['klasik', 1, klondikeDenemesi('klasik-bitir').masa, (p) => p.locator('.bitir-dugmesi').click()],
    'Spider son hamle': ['spider', 1, denemeMasasi('kazan').masa, (p) => cift(p, denemeMasasi('kazan').masa.sutunlar[1][0].id)],
    'Spider otomatik çöz': ['spider', 2, denemeMasasi('coz').masa, (p) => p.locator('.bitir-dugmesi').click()],
  };
  const GUN = '2027-03-10';
  for (const [ad, [oyun, zorluk, masa, yap]] of Object.entries(sonlar)) for (const tur of ['normal', 'günlük', 'etkinlik']) {
    const kare = kareler(1).findIndex((x) => x.oyun === oyun && x.oyunZorluk === zorluk);
    if (tur === 'etkinlik' && kare < 0) continue;
    is(2, `${ad} (${tur})`, async (baslik) => {
      const anahtar = { normal: 'yarimEl', 'günlük': 'gunlukYarimEl', etkinlik: 'etkinlikYarimEl' }[tur];
      const ek = { normal: {}, 'günlük': { tarih: GUN }, etkinlik: { etkinlik: 1, kare } }[tur];
      const simdi = new Date(`${GUN}T10:00:00+03:00`).getTime();
      const p = await ac(baslik, { saat: tur === 'normal' ? undefined : simdi, kayit: { [anahtar]: el(oyun, zorluk, masa, ek), ...(tur === 'etkinlik' ? { etkinlik: { ilk: simdi - 86400e3, acilan: { 1: [] } } } : {}) } });
      const gec = (ms) => (tur === 'normal' ? p.waitForTimeout(ms) : p.clock.runFor(ms));
      if (tur === 'normal') await devamEt(p);
      if (tur === 'günlük') { p.locator('.ana-gunluk').click(); await p.locator('.gunluk-oyna').click(); }
      if (tur === 'etkinlik') { await p.locator('.ana-hap').click(); await gec(300); await p.locator('.etkinlik-slayt').first().locator('.etkinlik-izgara > *').nth(kare).click(); await p.locator('.etkinlik-alt .dugme.ana').click(); }
      await gec(400);
      await dugme(p, 1); await gec(100);
      await yap(p);
      // Sınır tur sayısı değil gerçek süre: yavaş bilgisayarda 60 tur yetmiyor, yanlış kırmızı çıkıyordu (25 Aralık 2026)
      for (const son = Date.now() + 120e3; Date.now() < son && !(await p.locator('.kazandin').count()); ) { await gec(500); await p.waitForTimeout(80); } // kart hareketleri gerçek zamanla akar
      if (!bekle((await p.locator('.kazandin').count()) === 1, `${baslik}: oyun sonu gelmedi`)) return p;
      const a = `${oyun}-${zorluk}`;
      const puan = await oku(p, 'puan.a'), ist = JSON.stringify(await oku(p, 'istatistik'));
      bekle(puan?.enIyi?.[a] > 0, `${baslik}: puan yazılmadı ${JSON.stringify(puan)}`);
      bekle(new RegExp(`"${a}":\\{[^}]*"kazanilan":1\\b`).test(ist), `${baslik}: istatistik yazılmadı ${ist}`);
      bekle((await oku(p, anahtar)) === null, `${baslik}: biten el yarım duruyor`);
      if (tur === 'günlük') {
        bekle((await oku(p, 'gunluk'))?.yildizlar?.includes(GUN), `${baslik}: günün yıldızı yazılmadı`);
        bekle((await p.locator('.gunun-yildizi').count()) === 1, `${baslik}: oyun sonunda yıldız yok`);
      }
      if (tur === 'etkinlik') bekle((await oku(p, 'etkinlik'))?.acilan?.[1]?.includes(kare), `${baslik}: etkinlik karesi açılmadı`);
      if (ad === 'son hamle' && tur === 'günlük') { await gec(1000); await goruntu(p, 'son-hamle-gunluk'); }
      return p;
    });
  }

  // 3. Masa beklenmeyen hata verir: boş ekran yok, kayıtlı el açılır (hata burada bilerek çıkarılır)
  for (const tur of ['kayıtlı', 'kayıtsız']) is(3, `masada hata (${tur})`, async (baslik) => {
    const p = await ac(baslik, { kayit: tur === 'kayıtlı' ? { yarimEl: el('spider', 1, denemeMasasi('uzun').masa) } : {} });
    if (tur === 'kayıtlı') { await devamEt(p); await p.evaluate(() => (window.asil = Element.prototype.animate, Element.prototype.animate = () => { throw new Error('deneme'); })); await p.locator('.deste').click(); }
    else {
      await p.locator('.ana-yeni-oyun').click(); await p.evaluate(() => (window.asil = Element.prototype.animate, Element.prototype.animate = () => { throw new Error('deneme'); }));
      await p.locator('.yeni-oyun .sayfa-alt .dugme').click();
    }
    await p.waitForTimeout(400);
    p.hata.length = 0; // bilerek çıkarılan
    await goruntu(p, `hata-${tur === 'kayıtlı' ? 'kayitli' : 'kayitsiz'}`);
    if (!bekle((await p.locator('.hata-ekrani').count()) === 1, `${baslik}: ekran boş kaldı`)) return p;
    bekle((await p.locator('.hata-ekrani .dugme').count()) === (tur === 'kayıtlı' ? 2 : 1), `${baslik}: düğmeler yanlış`);
    await p.evaluate(() => (Element.prototype.animate = window.asil));
    await p.locator('.hata-ekrani .dugme').first().click(); await p.waitForTimeout(400);
    if (tur === 'kayıtlı') return p;
    bekle((await p.locator('.ana-dugmeler').count()) === 1, `${baslik}: ana ekrana dönmedi`);
    await p.context().close();
  });

  // 4. Günlük mücadele: yarım el varken başka oyun ve zorluk
  is(4, 'günlük seçim', async (baslik) => {
    const p = await ac(baslik, { saat: `${GUN}T10:00:00+03:00`, kayit: { gunlukYarimEl: el('spider', 1, denemeMasasi('uzun').masa, { tarih: GUN }) } });
    const secim = () => p.locator('.gunluk-secim-satiri').innerText(), ana = p.locator('.gunluk-oyna .buyuk-dugme-alt'), sec = (i) => p.locator('.gunluk-secim .secenekler button').nth(i).click();
    const takvim = () => p.locator('.ana-gunluk').click();
    await takvim();
    const once = await secim(), devam = await ana.innerText();
    bekle(/Spider/.test(once) && devam === 'Devam et', `${baslik}: yarım el seçili gelmedi (${once}, ${devam})`);
    await p.locator('.gunluk-secim-satiri').click();
    await sec(3); await p.locator('.gunluk-secim-satiri').click(); // 2 renk; seçince kapanır
    if (!bekle(/2 renk/.test(await secim()) && (await ana.innerText()) === 'Oyna', `${baslik}: zorluk değişmedi (${await secim()})`)) return p;
    await sec(1); bekle(/Klasik/.test(await secim()), `${baslik}: oyun değişmedi`);
    await sec(3); bekle(/3 kart/.test(await secim()), `${baslik}: 3 kart seçilemedi`);
    await goruntu(p, 'gunluk-secim');
    await ana.click(); bekle((await p.locator('.yeni-el-kagidi').count()) === 1, `${baslik}: eli bırakma sorusu çıkmadı`);
    await p.clock.runFor(400); await p.waitForTimeout(500); await goruntu(p, 'gunluk-birak');
    await p.locator('.yeni-el-vazgec').click(); // Vazgeç: el durur
    bekle((await oku(p, 'gunlukYarimEl')) !== null, `${baslik}: Vazgeç deyince el silindi`);
    await p.locator('.sayfa-ust .yuvarlak-dugme').click(); await takvim();
    bekle((await ana.innerText()) === 'Devam et', `${baslik}: ekran yeniden açılınca yarım el seçili gelmedi`);
    await p.locator('.gunluk-secim-satiri').click(); await sec(1); await ana.click(); await p.locator('.yeni-el-basla').click();
    await p.clock.runFor(3000);
    bekle((await p.locator('.deste.klasik').count()) === 1, `${baslik}: yeni seçilen oyun açılmadı`);
    return p;
  });

  // 5. İki parmak: birinci kart tutulurken ikinci karta dokunulur, birinci bırakılır
  const parmak = async (p) => { const c = await p.context().newCDPSession(p); return (tur, n) => c.send('Input.dispatchTouchEvent', { type: tur, touchPoints: n.map(([id, x, y]) => ({ id, x, y })) }); };
  const yer = async (p, id) => { const r = await p.locator(`[data-kart="${id}"]`).boundingBox(); return [r.x + r.width / 2, r.y + 12]; };
  // kupa-9 parmak 1'de; maca-5 parmak 2'de; parmak 1 karo-6'nın üstünde bırakılır. Kupa 9 oraya gidemez, maça 5 gidebilir.
  const ikili = { sutunlar: [[k('kupa', 9)], [k('maca', 5)], [k('karo', 6)], [], [], [], []], ...kapali(['kupa-9', 'maca-5', 'karo-6']), cekme: 1 };
  const sp = (() => {
    const m = structuredClone(denemeMasasi('uzun').masa), hepsi = [...m.sutunlar.flat(), ...m.deste];
    const al = (d) => { const i = hepsi.findIndex((x) => x.deger === d); return { ...hepsi.splice(i, 1)[0], acik: true }; };
    const uc = [al(9), al(5), al(6)];
    const kalan = hepsi.splice(0, hepsi.length - m.deste.length).map((x) => ({ ...x, acik: false }));
    return { ...m, deste: hepsi, sutunlar: [[uc[0]], [uc[1]], [uc[2]], ...Array.from({ length: 7 }, (_, i) => kalan.filter((_, j) => j % 7 === i))] };
  })();
  for (const [oyun, zorluk, masa] of [['klasik', 1, ikili], ['spider', 1, sp]]) is(5, `iki parmak (${oyun})`, async (baslik) => {
    const p = await ac(baslik, { kayit: { yarimEl: el(oyun, zorluk, masa) } });
    await devamEt(p);
    const [A, B, H] = await Promise.all(masa.sutunlar.slice(0, 3).map((s) => yer(p, s[0].id))), dokun = await parmak(p);
    const dizilis = () => p.evaluate(() => window.masaOku().sutunlar.map((s) => s.map((x) => x.id).join()).join('|'));
    const once = await dizilis();
    await dokun('touchStart', [[1, ...A]]);
    await dokun('touchStart', [[1, ...A], [2, ...B]]);
    for (const t of [0.4, 0.8, 1]) await dokun('touchMove', [[1, A[0] + (H[0] - A[0]) * t, A[1] + 20 * t], [2, ...B]]);
    await p.waitForTimeout(100);
    const kayan = await p.evaluate(() => [...document.querySelectorAll('.kart-yeri.tasiniyor')].map((x) => x.dataset.kart));
    await goruntu(p, `iki-parmak-${oyun}`);
    bekle(kayan.length === 1 && kayan[0] === masa.sutunlar[0][0].id, `${baslik}: parmağın altında ${kayan} kayıyor`);
    await dokun('touchMove', [[2, ...B]]); await p.waitForTimeout(100); await dokun('touchEnd', []); // önce birinci, sonra ikinci parmak kalkar
    await p.waitForTimeout(400);
    bekle((await dizilis()) === once, `${baslik}: ikinci parmaktaki kart oynadı`);
    // Tek parmakla sürükleme eskisi gibi
    const B2 = await yer(p, masa.sutunlar[1][0].id);
    await dokun('touchStart', [[3, ...B2]]);
    for (const t of [0.5, 1]) await dokun('touchMove', [[3, B2[0] + (H[0] - B2[0]) * t, B2[1] + 20 * t]]);
    await dokun('touchEnd', []); await p.waitForTimeout(400);
    bekle((await p.evaluate(() => window.masaOku().sutunlar[2].length)) === 2, `${baslik}: tek parmakla sürükleme çalışmadı`);
    // Kart tutulurken öbür parmak Geri al'a basar: bırakılınca hamle olmaz
    const C = await yer(p, masa.sutunlar[0][0].id), g = await p.locator('.masa-dugmeler .dugme').first().boundingBox();
    await dokun('touchStart', [[4, ...C]]); await dokun('touchMove', [[4, C[0] + 30, C[1] + 30]]);
    await p.locator('.masa-dugmeler .dugme').first().dispatchEvent('click'); await p.waitForTimeout(100);
    await dokun('touchMove', [[4, H[0], H[1] + 20]]); await dokun('touchEnd', []); await p.waitForTimeout(400);
    bekle(g && (await dizilis()) === once, `${baslik}: tutarken geri al bozdu`);
    await p.locator(`[data-kart="${masa.sutunlar[1][0].id}"]`).tap({ position: { x: 8, y: 8 } });
    bekle((await p.locator('.kart-yeri.secili').count()) === 1, `${baslik}: sonra karta dokunulamıyor`);
    return p;
  });

  // 6. Saat geri alınmışken biten günlük el: yazılmayan yıldız için "Günün yıldızı" denmez
  is(6, 'geri alınan saat', async (baslik) => {
    const p = await ac(baslik, { saat: `${GUN}T10:00:00+03:00`, kayit: { gunlukYarimEl: el('spider', 1, denemeMasasi('kazan').masa, { tarih: GUN }) } });
    p.locator('.ana-gunluk').click(); await p.locator('.gunluk-oyna').click(); await p.clock.runFor(400);
    await p.clock.setSystemTime(new Date('2027-03-08T10:00:00+03:00'));
    await cift(p, denemeMasasi('kazan').masa.sutunlar[1][0].id);
    for (let i = 0; i < 40 && !(await p.locator('.kazandin').count()); i++) { await p.clock.runFor(500); await p.waitForTimeout(80); }
    bekle((await p.locator('.kazandin').count()) === 1, `${baslik}: oyun sonu gelmedi`);
    const yazildi = !!(await oku(p, 'gunluk'))?.yildizlar?.includes(GUN), diyor = (await p.locator('.gunun-yildizi').count()) === 1;
    await goruntu(p, 'saat-geri');
    bekle(yazildi === diyor, `${baslik}: ekranda yıldız ${diyor ? 'var' : 'yok'}, kayıtta ${yazildi ? 'var' : 'yok'}`);
    return p;
  });

  // 7. Rastgele eller: her adımda ipucu, sonra ışık yanarken rastgele bir iş
  const sayac = {};
  for (const [oyun, zorluk] of [['klasik', 1], ['klasik', 3], ['spider', 1], ['spider', 2], ['spider', 4]]) for (const az of [true, false]) is(7, `rastgele ${oyun} ${zorluk}${az ? '' : ' (hareketli)'}`, async (baslik) => {
    const adet = az ? EL : Math.max(2, Math.round(EL / 15));
    const p = await ac(baslik, { az, boy: [360, 640], once: () => { Element.prototype.setPointerCapture = () => {}; }, kayit: { secim: { oyun, renk: oyun === 'spider' ? zorluk : 1, cekme: oyun === 'klasik' ? zorluk : 1 } } });
    await devamEt(p); await p.waitForTimeout(300); // yarım el yok: büyük düğme son seçilen oyunu (kayıttaki seçim) açar
    const s = await p.evaluate(async ({ adet, az, tohum, oyun }) => {
      let r = tohum;
      const rnd = () => { r = (r + 0x6d2b79f5) >>> 0; let t = r; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      Math.random = rnd; // aynı eller her koşuda
      const uyu = (ms) => new Promise((c) => setTimeout(c, ms));
      const q = (x) => document.querySelector(x);
      const say = { el: 0, ipucu: 0, hamle: 0, geri: 0, yeni: 0, cek: 0, coz: 0, biten: 0, tutmayan: 0, bozuk: [] };
      const bas = (e, tur, x, y) => e.dispatchEvent(new PointerEvent(tur, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, pointerType: 'touch', clientX: x, clientY: y }));
      const dokun = (e, y0) => { const k = e.getBoundingClientRect(); bas(e, 'pointerdown', k.x + 4, k.y + (y0 ?? 4)); bas(e, 'pointerup', k.x + 4, k.y + (y0 ?? 4)); };
      const kart = (id) => q(`[data-kart="${id}"]`);
      const dugme = (i) => document.querySelectorAll('.masa-dugmeler .dugme')[i];
      const adet52 = (m) => { const l = [...m.sutunlar.flat(), ...m.deste, ...(m.temeller?.flat() ?? []), ...(m.acilan ?? [])]; return new Set(l.map((x) => x.id)).size + (m.tamamlanan?.length ?? 0) * 13; };
      const saglam = () => { const m = window.masaOku(); return !!m && adet52(m) === (oyun === 'spider' ? 104 : 52); };
      const durul = async () => { for (let i = 0; i < 400 && q('.hareket-kalkani'); i++) { q('.hareket-kalkani').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); await uyu(5); } };
      const kazanilan = () => Object.values(JSON.parse(localStorage.getItem('kartOyunu.istatistik') ?? '{}').oyunlar ?? JSON.parse(localStorage.getItem('kartOyunu.istatistik') ?? '{}')).reduce((t, x) => t + (x?.kazanilan ?? 0), 0);
      const yeniEl = async () => { q('.mola-dugmesi').click(); await uyu(4); q('.mola-yeni-el').click(); await uyu(4); q('.yeni-el-basla')?.click(); await uyu(az ? 4 : 30); };
      for (; say.el < adet; say.el++) {
        await durul();
        const once = kazanilan();
        for (let adim = 0; adim < 160; adim++) {
          if (q('.oyun-sonu-kutu[data-reklam]') && !q('.hata-ekrani')) { [...document.querySelectorAll('.oyun-sonu-kutu .dugme')].at(-1).click(); await uyu(4); }
          dugme(1)?.click(); await uyu(az ? 3 : 20);
          const ip = window.ipucuOku(), m = window.masaOku();
          if (!m || q('.hata-ekrani')) break;
          if (ip) say.ipucu++;
          const z = rnd();
          const coz = q('.bitir-dugmesi');
          if (coz && z < 0.35) { say.coz++; coz.click(); }
          else if (z > 0.93 && !dugme(0).disabled) { say.geri++; dugme(0).click(); }
          else if (z > 0.92 && z < 0.925) { say.yeni++; await yeniEl(); }
          else if (z > 0.88 && z < 0.92 && q('button.deste') && !q('button.deste').disabled) { say.cek++; q('button.deste').click(); }
          else if (!ip) break; // hamle yok
          else if (ip.tur !== 'tasi') { say.cek++; q('button.deste').click(); }
          else {
            say.hamle++;
            const kaynak = oyun === 'spider' ? m.sutunlar[ip.kaynak][ip.sira] : ip.yer.tur === 'sutun' ? m.sutunlar[ip.yer.no][ip.yer.sira] : ip.yer.tur === 'acilan' ? m.acilan.at(-1) : m.temeller[ip.yer.no].at(-1);
            const no = oyun === 'spider' ? ip.hedef : ip.hedef.tur === 'sutun' ? ip.hedef.no : null;
            // Okunan masa bu arada değiştiyse (ör. "Otomatik çöz" sürerken Spider'da dizi kalkar, kartı ekrandan çıkar) ipucu eski masanındır:
            // adım atlanır. Masa aynıyken kart ekranda yoksa bu gerçek hatadır, deneme durur.
            const bul = (ne, e) => { if (e) return e; if (window.masaOku() !== m) return null; throw new Error(`masa değişmedi ama ${ne} ekranda yok (el ${say.el}, adım ${adim})`); };
            const e = bul('ipucunun kartı', kart(kaynak.id));
            if (e) {
              dokun(e);
              await uyu(0); // ilk dokunuş ekrana yansısın
              const ust = no === null ? null : m.sutunlar[no].at(-1);
              const hedef = bul('ipucunun hedefi', no === null ? kart(kaynak.id) : ust ? kart(ust.id) : [...document.querySelectorAll('.yuva:not(.temel):not(.deste-yuvasi)')][no]);
              if (hedef) dokun(hedef);
            }
            await uyu(az ? 1 : 60);
            if (window.masaOku() === m) say.tutmayan++;
          }
          await uyu(az ? 3 : 30);
          if (!az && rnd() < 0.5) await durul();
          if (!saglam()) { say.bozuk.push(`el ${say.el}, adım ${adim}: ${window.masaOku() ? 'kart sayısı' : 'masa yok'}`); break; }
          const m2 = window.masaOku();
          if (oyun === 'spider' ? m2.tamamlanan.length === 8 : m2.temeller.flat().length === 52) {
            say.biten++;
            for (let i = 0; i < 600 && !q('.kazandin .puanlar > div + div'); i++) { await uyu(20); q('.kazanma-katmani, .kazanma')?.click(); }
            if (!q('.kazandin .puanlar > div + div') || kazanilan() !== once + 1) say.bozuk.push(`el ${say.el}: bitti ama kayıt yok (${once} → ${kazanilan()})`);
            break;
          }
        }
        if (!window.masaOku()) { if (!say.bozuk.length) say.bozuk.push('masa yok'); say.el++; break; }
        if (q('.kazandin .puanlar > div + div')) { document.querySelector('.kazandin .dugme.ana').click(); await uyu(5); } else await yeniEl();
      }
      return say;
    }, { adet, az, tohum: zorluk * 1000 + (az ? 1 : 2) + (oyun === 'spider' ? 77 : 0), oyun });
    sayac[baslik] = s;
    bekle(s.bozuk.length === 0, `${baslik}: ${s.bozuk.slice(0, 3).join('; ')}`);
    return p;
  });

  const calis = async ([ad, f]) => {
    let p;
    try {
      p = await f(ad);
      if (p) {
        bekle((await p.locator('.kart-katmani, .ana-ekran, .sekme-ekrani, .sayfa').count()) > 0, `${ad}: ekran boş`);
        bekle(p.hata.length === 0, `${ad}: ${p.hata[0]}`);
      }
    } catch (e) { hatalar.push(`${ad}: ${e.message.split('\n')[0]}`); }
    await p?.context().close().catch(() => {});
  };
  const toplam = isler.length;
  await Promise.all(Array.from({ length: 5 }, async () => { while (isler.length) await calis(isler.shift()); }));
  await b.close();
  for (const [ad, s] of Object.entries(sayac)) console.log(`${ad}:`, JSON.stringify({ ...s, bozuk: s.bozuk.length }));
  if (hatalar.length) { console.error(`ipucu-denetimi: ${toplam} denemede ${hatalar.length} sorun\n  - ` + hatalar.join('\n  - ')); process.exit(1); }
  console.log(`İpucu denetimi: ${toplam} denemenin hepsi doğru.`);
})();
