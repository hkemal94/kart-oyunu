// Mağaza derlemesinde gizli deneme girişi kalmış mı (DK Lite #108 ve #110'daki yöntem, docs/deneme-girisi.md; Kemal,
// 13 Aralık 2026: iki aşamalı giriş). `npm run build:magaza` derledikten sonra çalışır: dist/ içindeki kod ve sayfa
// dosyalarında deneme kodu ya da girişin ekrandaki parçaları (kod düğmesi, kod alanı, Aç) kalmışsa hata verir ve
// derleme başarısız sayılır.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(KOK, 'dist');
const KOD_DOSYASI = 'src/oyun/deneme.ts';

const kaynak = readFileSync(join(KOK, KOD_DOSYASI), 'utf8');
const kod = kaynak.match(/export const DENEME_KODU\s*=\s*'([^']+)'/)?.[1];
if (!kod) {
  console.error(`deneme-denetimi: ${KOD_DOSYASI} içinde DENEME_KODU bulunamadı`);
  process.exit(1);
}
// Pakette bulunmaması gerekenler: kodun kendisi ve girişin ekrandaki parçalarının kimlikleri (src/ekranlar/Hakkinda.tsx).
const ARANANLAR = [`"${kod}"`, `'${kod}'`, `\`${kod}\``, '"kod-dugmesi"', '"kod-alani"', '"kod-ac"', '"deneme-alan"'];

function dosyalar(klasor) {
  const liste = [];
  for (const ad of readdirSync(klasor)) {
    const yol = join(klasor, ad);
    if (statSync(yol).isDirectory()) liste.push(...dosyalar(yol));
    else if (/\.(js|html)$/.test(ad)) liste.push(yol);
  }
  return liste;
}

const bulunan = [];
for (const yol of dosyalar(DIST)) {
  const ic = readFileSync(yol, 'utf8');
  for (const a of ARANANLAR) if (ic.includes(a)) bulunan.push(`${yol.slice(KOK.length + 1)}: ${a}`);
}
if (bulunan.length) {
  console.error('deneme-denetimi: mağaza paketinde gizli deneme girişi kalmış:\n  ' + bulunan.join('\n  '));
  process.exit(1);
}
console.log('Mağaza paketinde deneme girişi yok');
