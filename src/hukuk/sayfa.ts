import tr from '../metinler/tr.json' with { type: 'json' };
import en from '../metinler/en.json' with { type: 'json' };
import { bolumler, kapaliTestNotuVar, sayfaBasligi, type HukukiSayfa } from './metinler.ts';

// Herkese açık hukuki sayfalar (public/gizlilik.html, kosullar.html, kvkk.html): tek sayfa düz HTML, Türkçe ve
// İngilizce alt alta, marka renkleri ve yazı tipi. Yazılar oyunla aynı dosyadan (tr.json, en.json). Her dilin sonunda
// imza satırı (marka.imza; 10 Aralık 2026, Kemal).
// Üretmek için: npm run hukuk. testler/hukuk.test.ts dosyaların güncel olduğunu denetler.

type Sozluk = Record<string, string>;

const kacir = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function dilBolumu(s: HukukiSayfa, d: Sozluk, dil: 'tr' | 'en'): string {
  const govde = bolumler(s)
    .map(({ b, m }) => `    <h2>${kacir(d[b])}</h2>\n    <p>${kacir(d[m])}</p>`)
    .join('\n');
  const not = kapaliTestNotuVar(s) ? `    <p class="not">${kacir(d['hukuk.kapaliTest'])}</p>\n` : '';
  return `  <section lang="${dil}" id="${dil}">
    <p class="taslak">${kacir(d['hukuk.taslak'])}</p>
    <h1>${kacir(d[sayfaBasligi(s)])}</h1>
    <p class="alt">${kacir(d['oyun.ad'])} · ${kacir(d['hukuk.sonGuncelleme'])}</p>
${not}${govde}
    <p class="imza">${kacir(d['marka.imza'])}</p>
  </section>`;
}

export function hukukiSayfaHtml(s: HukukiSayfa): string {
  const t = tr as Sozluk;
  const e = en as Sozluk;
  return `<!doctype html>
<!-- Üretilen dosya: elle düzenlenmez. Kaynak src/metinler/tr.json ve en.json; üretici src/hukuk/sayfa.ts (npm run hukuk). -->
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="robots" content="noindex" />
  <title>${kacir(t[sayfaBasligi(s)])} · ${kacir(t['oyun.ad'])}</title>
  <link rel="icon" href="./favicon.ico" sizes="any" />
  <style>
    :root { --lacivert: #0e1c4f; --krem: #f3efe8; --kiremit: #f26b6f; color-scheme: light dark; }
    body { margin: 0; background: var(--krem); color: var(--lacivert); font-family: Poppins, system-ui, sans-serif; line-height: 1.55; }
    main { max-width: 640px; margin: 0 auto; padding: 24px 18px 48px; }
    nav { display: flex; justify-content: flex-end; font-size: 14px; }
    a { color: var(--lacivert); }
    section + section { margin-top: 40px; padding-top: 24px; border-top: 1px solid rgba(14, 28, 79, 0.2); }
    .taslak { display: inline-block; margin: 0 0 12px; padding: 4px 12px; border-radius: 999px; background: var(--kiremit); color: var(--lacivert); font-size: 13px; font-weight: 600; }
    h1 { margin: 0; font-size: 26px; font-weight: 600; }
    .alt { margin: 2px 0 16px; font-size: 13px; opacity: 0.7; }
    h2 { margin: 18px 0 4px; font-size: 16px; font-weight: 600; }
    p { margin: 0; font-size: 15px; overflow-wrap: anywhere; }
    .not { font-weight: 600; }
    .imza { margin-top: 20px; font-size: 13px; opacity: 0.7; }
    @media (prefers-color-scheme: dark) {
      body { background: #070f2c; color: var(--krem); }
      a { color: var(--krem); }
      section + section { border-top-color: rgba(243, 239, 232, 0.2); }
    }
  </style>
</head>
<body>
  <main>
  <nav><a href="#en" lang="en">${kacir(t['hukuk.dilSecimi'])}</a></nav>
${dilBolumu(s, t, 'tr')}
${dilBolumu(s, e, 'en')}
  </main>
</body>
</html>
`;
}
