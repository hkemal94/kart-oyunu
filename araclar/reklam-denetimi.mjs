// Reklam kimlikleri doğru pakette mi (28 Aralık 2026; yöntem DK Lite'tan). Derlemeden sonra dist/ içine bakar:
//   node araclar/reklam-denetimi.mjs web     → yalnız Google'ın herkese açık test birimi olabilir
//   node araclar/reklam-denetimi.mjs magaza  → araclar/admob-kimlikleri.mjs'in verdiği birimler, başkası değil; ADMOB_ZORUNLU=1 iken
//                                              (imzalanacak paket) üç gerçek kimlik şart, test kimliği yok
// İkisinde de: gerçek kimlik depodaki hiçbir dosyada yazmaz (depo herkese açık). Çıktıya da yazılmaz.
// Android paketinin kendisine araclar/android/aab-denetimi.mjs bakar.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { admobKimlikleri, TEST_YAYINCI } from './admob-kimlikleri.mjs';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const tur = process.argv[2];
if (tur !== 'web' && tur !== 'magaza') {
  console.error('reklam-denetimi: "web" ya da "magaza" yazılmalı');
  process.exit(1);
}
const KIMLIK = /ca-app-pub-(\d+)[/~]\d+/g;
const sorunlar = [];

const dosyalar = (klasor) =>
  readdirSync(klasor).flatMap((ad) => {
    const yol = join(klasor, ad);
    return statSync(yol).isDirectory() ? dosyalar(yol) : /\.(js|html|css|json)$/.test(ad) ? [yol] : [];
  });
const dist = dosyalar(join(KOK, 'dist')).map((yol) => [yol.slice(KOK.length + 1), readFileSync(yol, 'utf8')]);
const pakette = new Set(dist.flatMap(([, ic]) => [...ic.matchAll(KIMLIK)].map((m) => m[0])));

const { gercek, geriAl, ipucu, sorunlar: kimlikSorunlari } = admobKimlikleri(tur === 'magaza' ? process.env : {});
sorunlar.push(...kimlikSorunlari);
const beklenen = new Set([geriAl, ipucu]);
for (const b of beklenen) if (!pakette.has(b)) sorunlar.push(`${tur} paketinde beklenen reklam birimi yok`);
for (const p of pakette) if (!beklenen.has(p)) sorunlar.push(`${tur} paketinde beklenmeyen reklam kimliği var (${p.includes(TEST_YAYINCI) ? 'Google test' : 'gerçek'})`);
if (gercek && dist.some(([, ic]) => ic.includes(TEST_YAYINCI))) sorunlar.push("mağaza paketinde Google'ın test yayıncısı var");
if (tur === 'magaza')
  for (const a of ['debugGeography', 'testDeviceIdentifiers', 'resetConsentInfo('])
    for (const [yol, ic] of dist) if (ic.includes(a) && !/web-[\w-]+\.js$/.test(yol)) sorunlar.push(`mağaza paketinde onay formu deneme ayarı var: ${a} (${yol})`);

for (const yol of execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: KOK }).toString().split('\0').filter(Boolean)) {
  let ic;
  try {
    ic = readFileSync(join(KOK, yol), 'latin1');
  } catch {
    continue; // silinmiş dosya
  }
  if ([...ic.matchAll(KIMLIK)].some((m) => m[1] !== TEST_YAYINCI)) sorunlar.push(`gerçek AdMob kimliği depodaki bir dosyada yazıyor: ${yol}`);
}

if (sorunlar.length) {
  console.error('reklam-denetimi:\n  ' + sorunlar.join('\n  '));
  process.exit(1);
}
console.log(
  tur === 'web' ? 'Web paketinde yalnız Google test birimi; depoda gerçek kimlik yok'
  : gercek ? 'Mağaza paketinde iki gerçek reklam birimi; test kimliği yok, depoda gerçek kimlik yok'
  : 'Mağaza derlemesi Google TEST birimiyle (gerçek kimlik verilmedi): bu paket imzalanmaz; depoda gerçek kimlik yok',
);
