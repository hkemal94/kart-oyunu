// Google Play öne çıkan görsel taslakları (1024 × 500 PNG, saydamsız; 24 Aralık 2026). Oyunun kendi parçalarından kurulur:
// yazı logosu (src/assets/logo-yazi-*.svg) ve oyunun çizdiği kartlar. Yeni yazı ve yeni çizim yok.
//   npm run build:magaza && npx vite preview --port 4620 &   sonra   node araclar/one-cikan-gorsel.cjs
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const ADRES = process.env.ADRES || 'http://localhost:4620/';
const CIKTI = process.env.CIKTI || path.join(__dirname, '../docs/magaza/gorseller/one-cikan');
const logo = (ad) => `data:image/svg+xml;base64,${readFileSync(path.join(__dirname, `../src/assets/logo-yazi-${ad}.svg`)).toString('base64')}`;

// [dosya, zemin, logo, kartlar: { k: 0-3 açılıştaki kart (A♠ K♥ Q♦ J♣) ya da 'arka', x, y, en, aci }]
const yelpaze = [0, 1, 2, 3].map((k) => ({ k, x: 560 + k * 82, y: 128 + Math.abs(k - 1.5) * 26 - 13, en: 168, aci: (k - 1.5) * 10 }));
const siralar = [0, 1, 2, 3].flatMap((k) => [...Array.from({ length: k + 1 }, (_, i) => ({ k: 'arka', x: 500 + k * 122, y: 115 + i * 30, en: 106, aci: 0 })), { k, x: 500 + k * 122, y: 115 + (k + 1) * 30, en: 106, aci: 0 }]);
const TASLAKLAR = [
  ['a-lacivert', '#0E1C4F', 'koyu', yelpaze],
  ['b-krem', '#F3EFE8', 'acik', siralar],
];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: 'tr-TR' });
  await p.goto(ADRES);
  const acik = await p.locator('.acilis .yelpaze .kart').evaluateAll((l) => l.map((e) => ((e.style.transform = ''), e.outerHTML)));
  await p.locator('.acilis .dugme.ana').click();
  await p.locator('.ana-dugmeler .dugme').first().click();
  await p.locator('.oyun-karti .dugme').last().click();
  await p.waitForTimeout(2500);
  const arka = await p.locator('.masa .kart.arka, .masa .kart.gecis').first().evaluate((e) => e.outerHTML);
  await p.setViewportSize({ width: 1024, height: 500 });
  for (const [ad, zemin, l, kartlar] of TASLAKLAR) {
    await p.evaluate(({ zemin, l, kartlar, acik, arka }) => {
      document.body.innerHTML = '';
      const s = document.createElement('div');
      s.style.cssText = `position:fixed;inset:0;background:${zemin};z-index:9999`;
      s.innerHTML = `<img src="${l}" style="position:absolute;left:64px;top:50%;width:370px;transform:translateY(-50%)">`;
      for (const k of kartlar) {
        const d = document.createElement('div');
        d.innerHTML = k.k === 'arka' ? arka : acik[k.k];
        s.append(d);
        const e = d.firstElementChild;
        const en = parseFloat(e.style.width);
        e.style.boxShadow = `0 ${2 * (en / k.en)}px ${8 * (en / k.en)}px rgba(14,28,79,.35)`;
        d.style.cssText = `position:absolute;left:${k.x}px;top:${k.y}px;transform-origin:0 0;transform:translate(${k.en / 2}px,${k.en * 0.71}px) rotate(${k.aci}deg) translate(${-k.en / 2}px,${-k.en * 0.71}px) scale(${k.en / en})`;
      }
      document.body.append(s);
    }, { zemin, l: logo(l), kartlar, acik, arka });
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(CIKTI, `play-one-cikan-1024x500-${ad}.png`) });
  }
  await b.close();
})();
