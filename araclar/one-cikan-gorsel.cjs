// Google Play öne çıkan görsel (1024 × 500 PNG, saydamsız; Kemal lacivert olanı seçti, 24 Aralık 2026). Oyunun kendi parçalarından kurulur:
// yazı logosu (src/assets/logo-yazi-koyu.svg) ve oyunun çizdiği kartlar. Yeni yazı ve yeni çizim yok.
//   npm run build:magaza && npx vite preview --port 4620 &   sonra   node araclar/one-cikan-gorsel.cjs
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const ADRES = process.env.ADRES || 'http://localhost:4620/';
const CIKTI = process.env.CIKTI || path.join(__dirname, '../docs/magaza/gorseller');
const logo = `data:image/svg+xml;base64,${readFileSync(path.join(__dirname, '../src/assets/logo-yazi-koyu.svg')).toString('base64')}`;
// Açılıştaki dizilişin dört açık kartı (30 Aralık 2026'dan beri A♥ K♦ Q♣ J♥; onaylı görsel eski dört kartla, A♠ K♥ Q♦ J♣, üretilmişti), yelpaze
const kartlar = [0, 1, 2, 3].map((k) => ({ k, x: 560 + k * 82, y: 128 + Math.abs(k - 1.5) * 26 - 13, en: 168, aci: (k - 1.5) * 10 }));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: 'tr-TR' });
  await p.goto(ADRES);
  const acik = await p.locator('.acilis .yelpaze-alani .kart').evaluateAll((l) => [5, 2, 3, 4].map((i) => l[i]).map((e) => (['transform', 'position', 'left', 'top'].forEach((o) => (e.style[o] = '')), e.outerHTML)));
  await p.setViewportSize({ width: 1024, height: 500 });
  await p.evaluate(({ logo, kartlar, acik }) => {
    document.body.innerHTML = '';
    const s = document.createElement('div');
    s.style.cssText = `position:fixed;inset:0;background:#0E1C4F;z-index:9999`;
    s.innerHTML = `<img src="${logo}" style="position:absolute;left:64px;top:50%;width:370px;transform:translateY(-50%)">`;
    for (const k of kartlar) {
      const d = document.createElement('div');
      d.innerHTML = acik[k.k];
      s.append(d);
      const e = d.firstElementChild;
      const en = parseFloat(e.style.width);
      e.style.boxShadow = `0 ${2 * (en / k.en)}px ${8 * (en / k.en)}px rgba(14,28,79,.35)`;
      d.style.cssText = `position:absolute;left:${k.x}px;top:${k.y}px;transform-origin:0 0;transform:translate(${k.en / 2}px,${k.en * 0.71}px) rotate(${k.aci}deg) translate(${-k.en / 2}px,${-k.en * 0.71}px) scale(${k.en / en})`;
    }
    document.body.append(s);
  }, { logo, kartlar, acik });
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(CIKTI, 'play-one-cikan-1024x500.png') });
  await b.close();
})();
