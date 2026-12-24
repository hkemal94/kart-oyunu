// Aynı ekran bütün Android sürümlerinde aynı çizildi mi (24 Aralık 2026). İlk turda denemeler yeşildi, ama Android 15 ve 16'nın
// görüntülerinde logonun yarısı ikinci kez çiziliyor, oyun seçiminin üstü boş kalıyordu: düğmeler yerinde olduğu için adım
// adım deneme bunu görmez. Burada sürümlerin ekran görüntüleri birbiriyle karşılaştırılır; fark varsa kırmızı.
//   node araclar/android/goruntu-karsilastir.mjs <klasör>   (içinde acilis-api-<n>/cikti/…png)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import AYAR from './deneme-ayari.mjs';

// screencap'in png'si: 8 bit, RGB ya da RGBA, taramasız.
function pngOku(yol) {
  const d = readFileSync(yol);
  const [en, boy, tur] = [d.readUInt32BE(16), d.readUInt32BE(20), d[25]];
  if (d[24] !== 8 || (tur !== 2 && tur !== 6) || d[28]) throw new Error(`beklenmeyen png: ${yol}`);
  const k = tur === 6 ? 4 : 3;
  const parca = [];
  for (let y = 8; y < d.length; y += 12 + d.readUInt32BE(y)) if (d.toString('latin1', y + 4, y + 8) === 'IDAT') parca.push(d.subarray(y + 8, y + 8 + d.readUInt32BE(y)));
  const v = inflateSync(Buffer.concat(parca));
  const s = en * k;
  const o = Buffer.alloc(s * boy);
  for (let y = 0; y < boy; y++)
    for (let x = 0, f = v[y * (s + 1)]; x < s; x++) {
      const a = x >= k ? o[y * s + x - k] : 0;
      const b = y ? o[(y - 1) * s + x] : 0;
      const c = x >= k && y ? o[(y - 1) * s + x - k] : 0;
      const [pa, pb, pc] = [Math.abs(b - c), Math.abs(a - c), Math.abs(a + b - 2 * c)];
      o[y * s + x] = v[y * (s + 1) + 1 + x] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f];
    }
  return { en, boy, k, o };
}
const KARE = 20; // 20 × 20 noktalık karelerin ortalama rengi karşılaştırılır; yazı kenarındaki küçük farklar sayılmaz
function kareler({ en, boy, k, o }) {
  const l = [];
  // Üstteki yirmide bir: kamera deliğinin yeri, Android 13–14'te siyah, sonrasında oyunun zemini.
  for (let y = Math.ceil(boy / 18 / KARE) * KARE; y + KARE <= boy; y += KARE)
    for (let x = 0; x + KARE <= en; x += KARE) {
      const t = [0, 0, 0];
      for (let j = 0; j < KARE; j++) for (let i = 0; i < KARE; i++) for (let r = 0; r < 3; r++) t[r] += o[((y + j) * en + x + i) * k + r];
      l.push(t.map((n) => n / KARE ** 2));
    }
  return l;
}

const KOK = process.argv[2];
const surumler = readdirSync(KOK).filter((a) => a.startsWith('acilis-api-')).sort();
let hata = surumler.length < 2;
if (hata) console.log('::error::karşılaştıracak görüntü yok');
for (const ad of AYAR.ayniEkranlar) {
  const l = surumler.map((s) => [s, join(KOK, s, 'cikti', `${ad}.png`)]).map(([s, y]) => [s, existsSync(y) ? kareler(pngOku(y)) : null]);
  for (const [i, [s, a]] of l.entries())
    for (const [t, b] of l.slice(i + 1)) {
      const fark = a && b && a.length === b.length ? a.filter((r, n) => r.some((x, m) => Math.abs(x - b[n][m]) > 20)).length / a.length : 1;
      const kotu = fark > 0.005;
      hata ||= kotu;
      console.log(`${kotu ? '::error::' : ''}${ad}: ${s} ile ${t} arasında fark %${(fark * 100).toFixed(2)}${kotu ? ' (görüntü bozuk ya da eksik)' : ''}`);
    }
}
process.exit(hata ? 1 : 0);
