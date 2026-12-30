// Kenar payı ölçümü (Kemal, 30 Aralık 2026): içerik ekranın kenarına yapışmaz. Sayfa, kâğıt ve pencerelerde yanlarda en az 16,
// oyun masasında (kartlar dahil) yanlarda en az 12; üstte ve altta telefonun çubuk payına ek 12; yanda çentik varsa o da eklenir.
// Her ekranda görünen düğme, kart ve yazı kutularının ekrana uzaklığı ölçülür; paydan küçükse hata yazılır. Zeminler ve kâğıdın
// şeridi bilerek kenardan kenara uzar, ölçülmez. Dört telefon boyu, üç dil; ayrıca çubuk ve çentik payı taklidiyle bir ölçü.
// En dar telefonda en uzun Spider sütunu da ölçülür: açık kartın görünen şeridi ve dokunma alanı.
// tarayici-denetimi.cjs son adım olarak çağırır; tek başına da çalışır:
//   npm run build, npx vite preview --port 4173, node araclar/kenar-olcumu.cjs   (ADRES=…, CIKTI=klasör, BOY=320x568, DIL=tr)
const SAAT = '2027-02-10T10:00:00+03:00';
const SAYFA = 16, MASA = 12, DIKEY = 12;
const BOYLAR = [[320, 568], [360, 640], [390, 844], [430, 932]];
const DILLER = ['tr', 'en', 'pt'];
const CUBUK = { top: 34, bottom: 24, left: 14, right: 14 }; // kamera deliği, alt çubuk ve yan çentik taklidi
const SERIT_EN_AZ = 14; // açık kartın üstten görünen şeridi: köşedeki sayı ve işaret buna sığar (kart eninin yarısı kadar yazı)

const kart = (takim, deger, acik = true, d = 7) => ({ id: `${d}-${takim}-${deger}`, takim, deger, acik });
// Bir hamlede biten Spider (Kazandın için)
const SPIDER_SONU = {
  surum: 1, oyun: 'spider', zorluk: 1, saniye: 65, hak: { elBasi: 3, kalan: 3 },
  masa: { sutunlar: [Array.from({ length: 12 }, (_, i) => kart('maca', 13 - i)), [kart('maca', 1)], ...Array.from({ length: 8 }, () => [])], deste: [], tamamlanan: Array(7).fill('maca'), hamle: 9 },
};
// Hamlesi kalmayan klasik el ("Hamle kalmadı" kâğıdı için; tarayici-denetimi 9. adımdaki elin aynısı)
function kilitliKlasik() {
  const k = (takim, deger, acik) => ({ id: `${takim}-${deger}`, takim, deger, acik });
  const kapali = [k('maca', 1, false), k('kupa', 1, false), k('karo', 1, false), k('sinek', 1, false)];
  const ust = [k('maca', 13, true), k('kupa', 13, true), k('karo', 13, true), k('sinek', 13, true), k('maca', 11, true), k('sinek', 11, true), k('maca', 9, true)];
  const kullanilan = new Set([...kapali, ...ust].map((x) => x.id));
  const kalan = ['maca', 'kupa', 'karo', 'sinek'].flatMap((t) => Array.from({ length: 13 }, (_, i) => k(t, i + 1, false))).filter((x) => !kullanilan.has(x.id));
  const gider = kalan.filter((x) => x.deger === 12 || x.deger === 10 || x.deger === 8);
  const deste = kalan.filter((x) => !gider.includes(x));
  const sutunlar = ust.map((u) => [u]);
  [...kapali, ...gider].forEach((x, i) => sutunlar[i % 7].unshift(x));
  return { surum: 1, oyun: 'klasik', zorluk: 1, saniye: 65, hak: { elBasi: 3, kalan: 3 }, masa: { sutunlar, temeller: [[], [], [], []], deste, acilan: [], cekme: 1, hamle: 9 } };
}

// Sayfanın içinde çalışır: en üstteki katmanda görünen her düğme, kart ve yazı kutusunun ekrana uzaklığı
function olc({ en, boy, cubuk, SAYFA, MASA, DIKEY }) {
  const c = [];
  const kok = document.querySelector('.kagit-katman') || document.querySelector('.deste-katman') || document.querySelector('.kazandin-katman') || document.querySelector('.oyun-sonu') || document.querySelector('.cerceve');
  const masada = kok.classList.contains('cerceve') && !!document.querySelector('.masa');
  const yan = masada ? MASA : SAYFA;
  const SECICI = 'button, a, input, h1, h2, h3, p, li, dt, dd, th, td, small, strong, figcaption, label, [data-kart], .kart, .yuva, .hap, .pul, .sayfa-sag, .gunluk-isaret';
  for (const kayan of kok.querySelectorAll('.kagit-govde, .sayfa-govde')) kayan.scrollTop = kayan.scrollHeight; // kayan içerik sonuna kadar: alt pay orada ölçülür
  let sayi = 0;
  for (const e of kok.querySelectorAll(SECICI)) {
    if (e.closest('.kazanma-katmani, .hareket-kalkani, .gorunmez')) continue;
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    if (!r.width || !r.height || s.visibility === 'hidden' || s.display === 'none') continue;
    sayi++;
    const ad = `${e.tagName.toLowerCase()}.${String(e.className.baseVal ?? e.className).trim().replace(/\s+/g, '.')} "${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 18)}"`;
    // Görünen parça: kırpan atalarla (kayan alan, etkinliğin kaydırmalı şeridi) kesişim. Tamamı kırpılmışsa ölçülmez.
    let [l, t, rr, bb] = [r.left, r.top, r.right, r.bottom];
    for (let a = e.parentElement; a && a !== kok.parentElement; a = a.parentElement) {
      const as = getComputedStyle(a);
      if (as.overflowX === 'visible' && as.overflowY === 'visible') continue;
      const k = a.getBoundingClientRect();
      if (as.overflowX !== 'visible') { l = Math.max(l, k.left); rr = Math.min(rr, k.right); }
      if (as.overflowY !== 'visible') { t = Math.max(t, k.top); bb = Math.min(bb, k.bottom); }
    }
    if (rr - l < 1 || bb - t < 1) continue;
    const sol = l - cubuk.left, sag = en - cubuk.right - rr, ust = t - cubuk.top, alt = boy - cubuk.bottom - bb;
    if (sol < yan - 0.6) c.push(`${ad} soldan ${sol.toFixed(1)} (en az ${yan})`);
    if (sag < yan - 0.6) c.push(`${ad} sağdan ${sag.toFixed(1)} (en az ${yan})`);
    if (ust < DIKEY - 0.6) c.push(`${ad} üstten ${ust.toFixed(1)} (en az ${DIKEY})`);
    if (alt < DIKEY - 0.6) c.push(`${ad} alttan ${alt.toFixed(1)} (en az ${DIKEY})`);
  }
  if (!sayi) c.push('ölçülecek bir şey bulunamadı');
  return [...new Set(c)];
}

async function kenarDenetimi(b, ADRES, hatalar, { boylar = BOYLAR, diller = DILLER, CIKTI, yalnizUzun = false } = {}) {
  const bekle = (kosul, yazi) => { if (!kosul) hatalar.push(yazi); return kosul; };
  const ac = async ({ boy, dil, kayit = {}, cubuk }) => {
    const c = await b.newContext({ viewport: { width: boy[0], height: boy[1] }, hasTouch: true, isMobile: true, locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
    await c.clock.install({ time: new Date(SAAT) });
    await c.addInitScript((k) => {
      if (sessionStorage.getItem('kuruldu')) return;
      sessionStorage.setItem('kuruldu', '1');
      for (const [a, v] of Object.entries(k)) localStorage.setItem(`kartOyunu.${a}`, JSON.stringify(v));
    }, { ...kayit, ayarlar: { dil, ...(kayit.ayarlar || {}) } });
    const p = await c.newPage();
    if (cubuk) await (await c.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: { top: cubuk.top, topMax: cubuk.top, bottom: cubuk.bottom, bottomMax: cubuk.bottom, left: cubuk.left, leftMax: cubuk.left, right: cubuk.right, rightMax: cubuk.right } });
    p.on('pageerror', (e) => hatalar.push(`kenar: sayfa hatası: ${e.message}`));
    await p.goto(ADRES);
    return p;
  };
  // Oyunun saati ilerler; kâğıdın ve katmanların belirmesi gerçek zamanla akar
  const gec = async (p, ms = 400) => { await p.clock.runFor(ms); await p.waitForTimeout(380); };
  const tur = async ({ boy, dil, cubuk }) => {
    const sifir = { top: 0, bottom: 0, left: 0, right: 0 };
    const etiket = `${boy.join('x')} ${dil}${cubuk ? ' (çubuk ve çentik payıyla)' : ''}`;
    let sayac = 0;
    const bak = async (p, ad) => {
      const s = await p.evaluate(olc, { en: boy[0], boy: boy[1], cubuk: cubuk ?? sifir, SAYFA, MASA, DIKEY });
      for (const x of s.slice(0, 6)) hatalar.push(`kenar payı · ${etiket} · ${ad}: ${x}`);
      if (s.length > 6) hatalar.push(`kenar payı · ${etiket} · ${ad}: … ${s.length - 6} şey daha`);
      if (CIKTI) await p.screenshot({ path: `${CIKTI}/kenar-${boy[0]}-${dil}${cubuk ? '-cubuk' : ''}-${String(++sayac).padStart(2, '0')}-${ad.replace(/[^a-z0-9ığüşöç]+/gi, '-')}.png` });
    };
    const geri = async (p) => { await p.locator('.sayfa-ust .yuvarlak-dugme').last().click(); await gec(p, 200); };

    const p = await ac({ boy, dil, cubuk, kayit: { yarimEl: SPIDER_SONU } });
    await gec(p); await bak(p, 'açılış');
    await p.goBack(); await gec(p); await bak(p, 'çıkış sorusu');
    await p.locator('.cikis-hayir').click(); await gec(p, 200);
    await p.locator('.acilis .dugme.ana').click(); await gec(p); await bak(p, 'ana ekran');
    await p.locator('.ana-ayar').click(); await gec(p); await bak(p, 'ayarlar');
    for (const s of ['nasil', 'gorunum', 'masa', 'dil', 'hakkinda']) {
      await p.locator(`.ayar-kisayol[data-sayfa="${s}"]`).click(); await gec(p, 200); await bak(p, `ayarlar ${s}`);
      await p.locator('.kagit-geri').click(); await gec(p, 200);
    }
    await p.locator('.kagit-geri').click(); await gec(p, 200);
    await p.locator('.ana-gunluk').click(); await gec(p); await bak(p, 'günlük');
    await p.locator('.gunluk-secim-satiri').click(); await gec(p, 200); await bak(p, 'günlük oyun seçimi');
    await p.locator('.gunluk-etkinlik').click(); await gec(p); await bak(p, 'etkinlik');
    await p.goBack(); await gec(p, 200);
    await geri(p);
    await p.locator('.ana-deste').click(); await gec(p);
    for (const s of ['arka', 'on', 'masa', 'hareket']) { await p.locator(`.ozel-sekmeler [data-sekme="${s}"]`).click(); await gec(p, 200); await bak(p, `deste ${s}`); }
    await geri(p);
    await p.locator('.ana-album').click(); await gec(p);
    for (const s of ['pullar', 'arkalar', 'istatistik']) { await p.locator(`.album [data-sekme="${s}"]`).click(); await gec(p, 200); await bak(p, `albüm ${s}`); }
    await geri(p);
    await p.locator('.ana-dugmeler .dugme').first().click(); await gec(p, 800); await bak(p, 'oyun (son hamle)');
    await p.locator('.mola-dugmesi').click(); await gec(p); await bak(p, 'mola');
    await p.locator('.mola-devam').click(); await gec(p, 200);
    await p.locator('[data-kart="7-maca-1"]').click(); await p.locator('[data-kart="7-maca-2"]').click(); await gec(p, 200);
    for (let i = 0; i < 40 && !(await p.locator('.kazandin').count()); i++) { await p.clock.runFor(500); await p.waitForTimeout(60); const k = p.locator('.kazanma-katmani'); if (i > 2 && (await k.count())) await k.click({ force: true }).catch(() => {}); }
    if (bekle((await p.locator('.kazandin').count()) === 1, `kenar payı · ${etiket}: Kazandın gelmedi`)) { await p.waitForTimeout(800); await bak(p, 'kazandın'); await p.locator('.kazandin-ana').click(); await gec(p); }
    await p.locator('.ana-yeni-oyun').click(); await gec(p); await bak(p, 'yeni oyun');
    await p.locator('.oyun-secenegi').nth(2).click(); await p.locator('.yeni-oyun .sayfa-alt .dugme').click(); await gec(p, 5000); await bak(p, 'oyun spider');
    await p.locator('.masa .deste').click(); await gec(p, 3000); await bak(p, 'oyun spider (dağıtımdan sonra)');
    await p.locator('.mola-dugmesi').click(); await gec(p); await p.locator('.mola-yeni-el').click(); await gec(p); await bak(p, 'yeni el mi');
    await p.locator('.yeni-el-basla').click(); await gec(p, 5000);
    await p.locator('.mola-dugmesi').click(); await gec(p); await p.locator('.mola-ana-sayfa').click(); await gec(p);
    await p.locator('.ana-yeni-oyun').click(); await gec(p);
    await p.locator('.oyun-secenegi').nth(4).click(); await p.locator('.yeni-oyun .sayfa-alt .dugme').click(); await gec(p, 5000); await bak(p, 'oyun klasik');
    await p.locator('.deste.klasik').click(); await gec(p, 600); await bak(p, 'oyun klasik (kart çekilince)');
    await p.context().close();

    // "Hamle kalmadı" kâğıdı
    const q = await ac({ boy, dil, cubuk, kayit: { yarimEl: kilitliKlasik() } });
    await q.locator('.acilis .dugme.ana').click(); await q.locator('.ana-dugmeler .dugme').first().click(); await q.clock.runFor(500);
    for (let i = 0; i < 40 && !(await q.locator('.kalmadi-kagidi').count()); i++) { await q.locator('.deste.klasik').click(); await q.clock.runFor(400); }
    if (bekle((await q.locator('.kalmadi-kagidi').count()) === 1, `kenar payı · ${etiket}: "Hamle kalmadı" çıkmadı`)) { await gec(q); await bak(q, 'hamle kalmadı'); }
    await q.context().close();
  };

  // Turlar dörder dörder birlikte yürür (her biri kendi penceresinde); süre kısalır, ölçülen şey aynı
  const turlar = boylar.flatMap((boy) => diller.map((dil) => ({ boy, dil })));
  if (!yalnizUzun) turlar.push({ boy: [390, 844], dil: 'tr', cubuk: CUBUK });
  for (let i = 0; i < turlar.length; i += 4) await Promise.all(turlar.slice(i, i + 4).map((t) => tur(t).catch((e) => hatalar.push(`kenar payı · ${t.boy.join('x')} ${t.dil}: tur yarıda kaldı: ${e.message.split('\n')[0]}`))));

  // En uzun Spider sütunu (en dar telefon): kartlar pay içinde, açık kartın şeridi okunur ve dokunulur boyda
  const olculer = [];
  // Oyunun kendi "uzun" deneme eli (src/kart/deneme.ts: ileri el, sütunlar uzun; masa düzeni bununla denenir)
  const { denemeMasasi } = await import('../src/kart/deneme.ts');
  const u = denemeMasasi('uzun');
  const uzun = { surum: 1, oyun: 'spider', zorluk: u.renk, saniye: 65, hak: { elBasi: 3, kalan: 3 }, masa: { ...u.masa, hamle: Math.max(9, u.masa.hamle) } };
  for (const boy of boylar.slice(0, 1).concat(boylar.length > 1 ? [boylar[1]] : [])) {
    const p = await ac({ boy, dil: 'tr', kayit: { yarimEl: uzun } });
    await p.locator('.acilis .dugme.ana').click(); await p.locator('.ana-dugmeler .dugme').first().click(); await gec(p, 800);
    const s = await p.evaluate(olc, { en: boy[0], boy: boy[1], cubuk: { top: 0, bottom: 0, left: 0, right: 0 }, SAYFA, MASA, DIKEY });
    for (const x of s.slice(0, 6)) hatalar.push(`kenar payı · ${boy.join('x')} · uzun Spider sütunu: ${x}`);
    const o = await p.evaluate(() => {
      const l = [...document.querySelectorAll('.masa [data-kart]')].map((e) => ({ r: e.getBoundingClientRect(), acik: !(e.matches('.arka') || e.querySelector('.kart.arka')) }));
      const alanK = document.querySelector('.oyun-alani').getBoundingClientRect();
      const gruplar = {};
      for (const k of l) if (k.r.top < alanK.bottom - 1) (gruplar[Math.round(k.r.left)] ??= []).push(k);
      const sutun = Object.values(gruplar).sort((a, c) => c.length - a.length)[0].sort((a, c) => a.r.top - c.r.top);
      const serit = sutun.slice(0, -1).map((k, i) => ({ acik: k.acik, boy: sutun[i + 1].r.top - k.r.top }));
      const acik = serit.filter((x) => x.acik).map((x) => x.boy);
      const alan = document.querySelector('.oyun-alani').getBoundingClientRect();
      return { kart: sutun.length, kartEn: sutun[0].r.width, kartBoy: sutun[0].r.height, acikSerit: Math.min(...acik), kapaliSerit: Math.min(...serit.filter((x) => !x.acik).map((x) => x.boy)), sonAlt: sutun.at(-1).r.bottom, alanAlt: alan.bottom };
    });
    olculer.push({ boy: boy.join('x'), ...o });
    bekle(o.kart >= 12, `uzun sütun ${boy.join('x')}: en uzun sütunda ${o.kart} kart ölçüldü; deneme eli değişmiş olabilir`);
    bekle(o.acikSerit >= SERIT_EN_AZ - 0.5, `uzun sütun ${boy.join('x')}: açık kartın görünen şeridi ${o.acikSerit.toFixed(1)} piksel (en az ${SERIT_EN_AZ}); sayı okunmaz`);
    bekle(o.sonAlt <= o.alanAlt + 0.5, `uzun sütun ${boy.join('x')}: son kart oyun alanından taşıyor (${o.sonAlt.toFixed(0)} > ${o.alanAlt.toFixed(0)})`);
    if (CIKTI) await p.screenshot({ path: `${CIKTI}/kenar-uzun-sutun-${boy[0]}.png` });
    await p.context().close();
  }
  return olculer;
}

module.exports = { kenarDenetimi };

if (require.main === module) {
  (async () => {
    const { chromium } = require('playwright');
    const b = await chromium.launch();
    const hatalar = [];
    const boylar = process.env.BOY ? process.env.BOY.split(',').map((x) => x.split('x').map(Number)) : BOYLAR;
    const diller = process.env.DIL ? process.env.DIL.split(',') : DILLER;
    const o = await kenarDenetimi(b, process.env.ADRES || 'http://localhost:4173/', hatalar, { boylar, diller, CIKTI: process.env.CIKTI });
    await b.close();
    console.log('Uzun Spider sütunu:', JSON.stringify(o));
    if (hatalar.length) { console.error('kenar-olcumu:\n  - ' + hatalar.join('\n  - ')); process.exit(1); }
    console.log('Kenar payı ölçümü: hepsi doğru.');
  })();
}
