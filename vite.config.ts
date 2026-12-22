import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tr from './src/metinler/tr.json' with { type: 'json' };
import en from './src/metinler/en.json' with { type: 'json' };
import { yerTutucuAnahtarlari } from './src/metinler/yerTutucu.ts';
import { katalogDenetle } from './src/oyun/kozmetikDenetimi.ts';

// Derlemede ekrana çıkacak yer tutucu yazıları için uyarı (derlemeyi durdurmaz; 1 Aralık 2026)
function yerTutucuDenetimi(): Plugin {
  return {
    name: 'yer-tutucu-denetimi',
    buildStart() {
      for (const [dil, sozluk] of [['tr', tr], ['en', en]] as const) {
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
      for (const [dil, sozluk] of [['tr', tr], ['en', en]] as const)
        for (const [k, y] of Object.entries(sozluk)) if (k.startsWith('hukuk.') && y.includes('[')) notlu.push(`${dil}.json ${k}`);
      for (const s of ['gizlilik', 'kosullar', 'kvkk']) if (/<p>[^<]*\[/.test(readFileSync(new URL(`./public/${s}.html`, import.meta.url), 'utf8'))) notlu.push(`public/${s}.html (npm run hukuk)`);
      if (notlu.length) this.error(`hukuki metinde köşeli not var:\n- ${notlu.join('\n- ')}`);
    },
  };
}

// Deneme bağlantısı alt klasörde açılabilsin diye yollar göreli.
export default defineConfig({
  base: './',
  plugins: [react(), yerTutucuDenetimi(), kozmetikDenetimi(), hukukiNotDenetimi()],
});
