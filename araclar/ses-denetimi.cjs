// Ses denetimi (25 Aralık 2026): derlenmiş oyunu tarayıcıda oynar; sekiz anın her birinde hangi ses dosyasının çalındığına bakar. Sesin
// nasıl duyulduğunu göremez; gerçek telefonun yerine geçmez (Android'de sessiz telefon ve ses odağı: araclar/android/oyun-akisi.mjs).
// Çalıştırma: npm run build, npx vite preview --port 4173, node araclar/ses-denetimi.cjs   (ADRES=…)
const { chromium } = require('playwright');
const ADRES = process.env.ADRES || 'http://localhost:4173/';
const k = (takim, deger, acik = true) => ({ id: `${takim}-${deger}`, takim, deger, acik });
const T = ['maca', 'kupa', 'karo', 'sinek'];

(async () => {
  const { denemeMasasi } = await import('../src/kart/deneme.ts');
  const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
  const hatalar = [];
  const bekle = (kosul, yazi) => kosul || hatalar.push(yazi);
  const ac = async ({ yarimEl, ayarlar = {}, sessizYol, ayar = () => {} } = {}) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'tr-TR' });
    if (sessizYol) await c.route('**/sesler/*', sessizYol);
    await c.addInitScript(({ yarimEl, ayarlar }) => {
      if (yarimEl && !sessionStorage.k) localStorage.setItem('kartOyunu.yarimEl', JSON.stringify(yarimEl));
      sessionStorage.k = 1;
      if (!localStorage.getItem('kartOyunu.ayarlar')) localStorage.setItem('kartOyunu.ayarlar', JSON.stringify(ayarlar));
      // Hangi dosyanın çaldığı: indirilen veri → çözülen ses → çalan kaynak
      window.calan = [];
      window.baglamlar = [];
      const ad = new WeakMap();
      const f = window.fetch;
      window.fetch = async (u, ...x) => {
        const r = await f(u, ...x), a = r.arrayBuffer.bind(r);
        r.arrayBuffer = async () => { const v = await a(); ad.set(v, String(u)); return v; };
        return r;
      };
      const coz = BaseAudioContext.prototype.decodeAudioData;
      BaseAudioContext.prototype.decodeAudioData = async function (v, ...x) { window.baglamlar.includes(this) || window.baglamlar.push(this); const u = ad.get(v), s = await coz.call(this, v, ...x); ad.set(s, u); return s; };
      const basla = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...x) { window.calan.push(/sesler\/(\w+)-/.exec(ad.get(this.buffer))[1]); return basla.apply(this, x); };
    }, { yarimEl, ayarlar });
    await c.addInitScript(ayar);
    const p = await c.newPage();
    p.setDefaultTimeout(5000);
    p.on('pageerror', (e) => hatalar.push(`sayfa hatası: ${e.message}`));
    await p.goto(ADRES);
    await p.locator('.acilis .dugme.ana').click();
    await p.waitForTimeout(700); // dosyalar iner
    return p;
  };
  const al = async (p, ms = 500) => { await p.waitForTimeout(ms); return p.evaluate(() => window.calan.splice(0)); };
  const el = (oyun, zorluk, masa) => ({ surum: 1, oyun, zorluk, saniye: 5, hak: { elBasi: 3, kalan: 3 }, masa: { ...masa, hamle: 3 } });
  const devam = async (p) => { await p.locator('.ana-dugmeler .dugme').first().click(); await p.waitForTimeout(500); };
  const kart = (p, id) => p.locator(`[data-kart="${id}"]`).click({ position: { x: 8, y: 8 } });
  const ayni = async (p, ad, beklenen, ms) => { const l = await al(p, ms); bekle(JSON.stringify(l) === JSON.stringify(beklenen), `${ad}: ${l.join(', ') || 'ses yok'} (beklenen ${beklenen.join(', ') || 'sessiz'})`); };

  const acikta = ['maca-1', 'kupa-7', 'sinek-6', 'sinek-12'];
  const deste = T.flatMap((t) => Array.from({ length: 13 }, (_, i) => k(t, i + 1, false))).filter((x) => !acikta.includes(x.id));
  const klasik = { sutunlar: [[k('maca', 1)], [k('kupa', 7)], [k('sinek', 6)], [k('sinek', 12)], [], [], []], temeller: [[], [], [], []], deste, acilan: [], cekme: 1 };
  {
    const p = await ac({ yarimEl: el('klasik', 1, klasik) });
    await devam(p); await al(p);
    await kart(p, 'sinek-6'); await ayni(p, 'kart seçme', ['kaldirma']);
    await kart(p, 'kupa-7'); await ayni(p, 'kart taşıma', ['birakma']);
    await kart(p, 'sinek-12'); await ayni(p, 'kart seçme 2', ['kaldirma']);
    await kart(p, 'maca-1'); await ayni(p, 'geçersiz hamle', ['gecersiz']);
    await p.locator('.deste.klasik').click(); await ayni(p, 'desteden kart', ['deste']);
    await p.locator('.masa-dugmeler .dugme').nth(1).click(); await ayni(p, 'düğme (ipucu)', ['dugme']);
    const y = await p.locator('[data-kart="maca-1"]').boundingBox(), t = await p.locator('.yuva.temel').first().boundingBox();
    await p.mouse.move(y.x + 9, y.y + 9); await p.mouse.down(); await p.mouse.move(y.x + 40, y.y - 20, { steps: 4 }); await p.mouse.move(t.x + 15, t.y + 20, { steps: 4 }); await p.mouse.up();
    await ayni(p, 'temele sürükleme', ['kaldirma', 'birakma']);
    // Ayarlar'dan kapatınca susar, açınca döner; kapatan dokunuş sessiz
    await p.locator('.mola-dugmesi').click(); await p.locator('.mola-ayarlar').click(); await al(p);
    const efekt = p.locator('.ayar-bolum').first().locator('.anahtar').nth(1);
    await efekt.click(); await al(p);
    await p.locator('.kagit-geri').click(); await p.locator('.mola-devam').click(); await p.locator('.deste.klasik').click(); await ayni(p, 'efektler kapalı', []);
    bekle((await p.evaluate(() => window.baglamlar[0]?.state)) === 'suspended', 'efektler kapalıyken ses bağlamı uyumadı');
    await p.context().close();
  }
  {
    const p = await ac();
    await p.locator('.ana-yeni-oyun').click(); await al(p);
    await p.locator('.yeni-oyun .sayfa-alt .dugme').click();
    const l = await al(p, 2600);
    bekle(l[0] === 'dugme' && l.length === 19 && l.slice(1).every((x) => x === 'dagitma'), `Spider dağıtımı: ${l.join(', ')}`);
    await p.locator('.masa .deste').click(); await ayni(p, 'Spider "Dağıt"', ['dagitma', 'dagitma', 'dagitma', 'dagitma'], 1200);
    await p.context().close();
  }
  {
    const p = await ac({ yarimEl: el('spider', 1, denemeMasasi('kazan').masa) });
    await devam(p); await al(p);
    const id = denemeMasasi('kazan').masa.sutunlar[1][0].id, y = await p.locator(`[data-kart="${id}"]`).boundingBox();
    await p.mouse.dblclick(y.x + 8, y.y + 8); await ayni(p, 'son hamle', ['kaldirma', 'kazanma'], 1500);
    await p.context().close();
  }
  {
    const p = await ac({ yarimEl: el('spider', 2, denemeMasasi('dizi').masa) });
    await devam(p); await al(p);
    await kart(p, '3-kupa-1'); await kart(p, '3-kupa-2'); await ayni(p, 'dizi tamamlanınca', ['kaldirma', 'seri'], 900);
    await p.context().close();
  }
  // Ses dosyası inmezse, bozuksa ya da tarayıcıda ses yoksa oyun aynen açılır ve oynanır; efektler kapalıysa dosya hiç inmez
  for (const [ad, x] of [['dosya yok', { sessizYol: (r) => r.fulfill({ status: 404 }) }], ['bağlantı kopuk', { sessizYol: (r) => r.abort() }], ['bozuk dosya', { sessizYol: (r) => r.fulfill({ status: 200, body: 'x' }) }], ['Web Audio yok', { ayar: () => { delete window.AudioContext; } }], ['efektler kapalı', { ayarlar: { ses: false }, sessizYol: (r) => { hatalar.push('efektler kapalıyken dosya indi'); return r.abort(); } }]]) {
    const p = await ac({ ...x, yarimEl: el('klasik', 1, klasik) });
    await devam(p); await p.locator('.deste.klasik').click(); await p.waitForTimeout(400);
    bekle(/4/.test(await p.locator('.masa-sayaclar').innerText()), `${ad}: hamle sayılmadı`);
    await ayni(p, ad, []);
    await p.context().close();
  }
  await b.close();
  if (hatalar.length) { console.error(`ses-denetimi: ${hatalar.length} sorun\n  - ` + hatalar.join('\n  - ')); process.exit(1); }
  console.log('Ses denetimi: hepsi doğru.');
})();
