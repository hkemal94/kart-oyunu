import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tr from './src/metinler/tr.json' with { type: 'json' };
import en from './src/metinler/en.json' with { type: 'json' };
import pt from './src/metinler/pt.json' with { type: 'json' };
import { yerTutucuAnahtarlari } from './src/metinler/yerTutucu.ts';
import { katalogDenetle } from './src/oyun/kozmetikDenetimi.ts';
import { admobKimlikleri } from './araclar/admob-kimlikleri.mjs';

// Derlemede ekrana çıkacak yer tutucu yazıları için uyarı (derlemeyi durdurmaz; 1 Aralık 2026)
function yerTutucuDenetimi(): Plugin {
  return {
    name: 'yer-tutucu-denetimi',
    buildStart() {
      for (const [dil, sozluk] of [['tr', tr], ['en', en], ['pt', pt]] as const) {
        const anahtarlar = yerTutucuAnahtarlari(sozluk);
        if (anahtarlar.length) {
          this.warn(`UYARI: ${dil}.json'da ekrana çıkacak ${anahtarlar.length} yer tutucu var: ${anahtarlar.join(', ')}`);
        }
      }
    },
  };
}

// Kozmetik kataloğu (src/oyun/kozmetikler.json; KKM'den düzenlenir) bozuksa derleme durur (8 Aralık 2026):
// her grupta tek varsayılan, varsayılan oyunda ve baştan açık, kimlikler oyunda çizimi olan öğeler.
function kozmetikDenetimi(): Plugin {
  return {
    name: 'kozmetik-denetimi',
    buildStart() {
      const hatalar = katalogDenetle();
      if (hatalar.length) this.error(`kozmetikler.json hatalı:\n- ${hatalar.join('\n- ')}`);
    },
  };
}

// Hukuki metinlere köşeli iç not ("[hukuki kontrol: …]") girerse derleme durur; oyuncuya görünür (22 Aralık 2026).
// Hukukçuya sorulacaklar docs/hukuki-kontrol.md'de durur. Herkese açık sayfalar da taranır.
function hukukiNotDenetimi(): Plugin {
  return {
    name: 'hukuki-not-denetimi',
    buildStart() {
      const notlu: string[] = [];
      for (const [dil, sozluk] of [['tr', tr], ['en', en], ['pt', pt]] as const)
        for (const [k, y] of Object.entries(sozluk)) if (k.startsWith('hukuk.') && y.includes('[')) notlu.push(`${dil}.json ${k}`);
      for (const s of ['gizlilik', 'kosullar', 'kvkk']) if (/<p>[^<]*\[/.test(readFileSync(new URL(`./public/${s}.html`, import.meta.url), 'utf8'))) notlu.push(`public/${s}.html (npm run hukuk)`);
      if (notlu.length) this.error(`hukuki metinde köşeli not var:\n- ${notlu.join('\n- ')}`);
    },
  };
}

// Oyunda yazan sürüm mağazadakiyle hep aynı olsun: tek yerden, Android paketinin ayarından okunur (src/oyun/surum.ts).
const surum = /versionName "([\d.]+)"/.exec(readFileSync(new URL('./android/app/build.gradle', import.meta.url), 'utf8'))?.[1]?.replace(/^(\d+\.\d+)\.0$/, '$1');
if (!surum) throw new Error('android/app/build.gradle içinde versionName bulunamadı');

// Ayar dosyalarındaki iç notlar (kim, ne zaman, neden) ve yalnız KKM'de görünen adlar kaynakta kalır, pakete girmez; index.html'deki notlar da çıkar. Telefon
// uygulamasında hiç görünmeyen yazılar (web sürümünü anlatanlar, gizli deneme girişi) da onun paketine girmez (24 Aralık 2026;
// DK Lite'taki yöntem). Denetim: araclar/paket-denetimi.mjs.
const NOT_ALANLARI = ['_aciklama', 'aciklama', 'not', 'ad', 'birim'];
const WEB_YAZISI = /^(deneme\.|masa\.reklam\.web\.|ben\.hakkinda\.yerTutucu$|ayar\.titresim\.not$)/;
function pakettenCikar(magaza: boolean): Plugin {
  const ayikla = (kod: string, at: (ad: string) => boolean) => ({ code: JSON.stringify(JSON.parse(kod, (ad, x) => (at(ad) ? undefined : x))), map: null });
  return {
    name: 'paketten-cikar',
    enforce: 'pre',
    transform(kod, id) {
      if (/\/src\/oyun\/(ayarlar|kozmetikler)\.json$/.test(id)) return ayikla(kod, (ad) => NOT_ALANLARI.includes(ad));
      if (magaza && /\/src\/metinler\/(tr|en|pt)\.json$/.test(id)) return ayikla(kod, (ad) => WEB_YAZISI.test(ad));
    },
    transformIndexHtml: (html) => html.replace(/[ \t]*<!--[\s\S]*?-->\n?/g, ''),
  };
}

// Reklam birimleri (src/reklam/reklam.ts): gerçek kimlik yalnız mağaza derlemesinde ve yalnız ortamdan verilmişse; web'de ve
// geliştirmede hep Google'ın test birimi. Eksik ya da yanlış kimlikte derleme durur.
function reklamBirimleri(magaza: boolean) {
  const { gercek, geriAl, ipucu, sorunlar } = admobKimlikleri(magaza ? process.env : {});
  if (sorunlar.length) throw new Error(`AdMob kimlikleri: ${sorunlar.join(' · ')}`);
  return { gercek, geriAl, ipucu };
}

// En eski tarayıcı: Chrome 80 (Android'in içindeki tarayıcı da odur). index.html'deki bakış bu sınırla aynı olmalı.
const TARAYICILAR = ['es2020', 'chrome80', 'edge88', 'firefox78', 'safari14'];

// Deneme bağlantısı alt klasörde açılabilsin diye yollar göreli.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), pakettenCikar(mode === 'magaza'), yerTutucuDenetimi(), kozmetikDenetimi(), hukukiNotDenetimi()],
  build: { target: TARAYICILAR },
  define: { __SURUM__: JSON.stringify(surum), __ADMOB__: JSON.stringify(reklamBirimleri(mode === 'magaza')) },
}));
