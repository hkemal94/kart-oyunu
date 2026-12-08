// public/ altındaki hukuki sayfaları yazar (npm run hukuk). Yazı değişince çalıştırılır; testler eskiyse uyarır.
import { writeFileSync } from 'node:fs';
import { HUKUKI_SAYFALAR } from '../src/hukuk/metinler.ts';
import { hukukiSayfaHtml } from '../src/hukuk/sayfa.ts';

for (const s of HUKUKI_SAYFALAR) {
  writeFileSync(new URL(`../public/${s}.html`, import.meta.url), hukukiSayfaHtml(s));
  console.log(`public/${s}.html yazıldı`);
}
