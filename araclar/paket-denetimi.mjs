// Derlenen pakete (dist/) girmemesi ve girmesi gerekenler (24 Aralık 2026; DK Lite'taki yöntem). Her derlemenin sonunda çalışır:
//   1. İç not yok: ayar dosyalarındaki "_aciklama", "aciklama", "not" yazıları, "DENEME", "YER TUTUCU", "[Kemal]"
//      (vite.config.ts → pakettenCikar). Veri sorumlusunun adı hukuki metinlerde geçer, sayılmaz.
//   2. Eski tarayıcı uyarısı yerinde: index.html oyundan önce bakar, uyarı sayfası eski yazımla kalmış.
//   3. `magaza` yazılırsa (telefon uygulaması): web sürümünü anlatan yazı ve deneme girişinin yazıları yok, reklam kodu yok.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(KOK, 'dist');
const oku = (yol) => readFileSync(join(KOK, yol), 'utf8');
const sorunlar = [];

function dosyalar(klasor) {
  return readdirSync(klasor).flatMap((ad) => {
    const yol = join(klasor, ad);
    if (statSync(yol).isDirectory()) return dosyalar(yol);
    return /\.(js|html|css|json|webmanifest|svg|txt)$/.test(ad) ? [yol] : [];
  });
}

// Kaynaktaki notların kendisi de aranır: yeni bir not başka sözle yazılsa da yakalansın.
const aranan = [];
for (const d of ['ayarlar', 'kozmetikler'])
  JSON.parse(oku(`src/oyun/${d}.json`), (ad, x) => {
    if (['_aciklama', 'aciklama', 'not'].includes(ad) && typeof x === 'string' && x.length > 12) aranan.push(x.slice(0, 40));
    return x;
  });
if (aranan.length < 10) sorunlar.push('ayar dosyalarında not bulunamadı; bu denetim boşa çalışıyor');
if (process.argv.includes('magaza')) {
  for (const dil of ['tr', 'en', 'pt'])
    for (const [k, y] of Object.entries(JSON.parse(oku(`src/metinler/${dil}.json`))))
      if (/^deneme\.kod|^masa\.reklam\.yerTutucu$|^ben\.hakkinda\.yerTutucu$|^ayar\.titresim\.not$/.test(k)) aranan.push(y);
  aranan.push('ca-app-pub-', 'googlesyndication', 'plugins.AdMob');
}
const kacis = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ARANAN = new RegExp(`${aranan.map(kacis).join('|')}|(?<!VITE_)DENEME|YER TUTUCU|PLACEHOLDER|Kemal(?! Gündoğdu)`, 'g');
for (const yol of dosyalar(DIST)) {
  const ic = readFileSync(yol, 'utf8');
  for (const m of ic.matchAll(ARANAN))
    sorunlar.push(`pakette olmamalı: ${yol.slice(KOK.length + 1)}: …${ic.slice(Math.max(0, m.index - 20), m.index + 50).replace(/\s+/g, ' ')}…`);
}

const giris = readFileSync(join(DIST, 'index.html'), 'utf8');
if (!giris.includes("location.replace('tarayici-guncelle.html')") || !/<body>\s*<script>/.test(giris)) sorunlar.push('index.html: eski tarayıcı bakışı yok');
const betik = readFileSync(join(DIST, 'tarayici-guncelle.html'), 'utf8').split('<script>')[1] ?? '';
if (!betik || /=>|`|\b(const|let|class|async)\b|\?\.|\?\?/.test(betik)) sorunlar.push('tarayici-guncelle.html: betik eski yazımla değil');

if (sorunlar.length) {
  console.error(`paket-denetimi: ${sorunlar.length} sorun\n  ` + sorunlar.slice(0, 20).join('\n  '));
  process.exit(1);
}
console.log('Pakette iç not yok; eski tarayıcı uyarısı yerinde');
