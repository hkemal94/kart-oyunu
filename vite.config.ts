import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tr from './src/metinler/tr.json' with { type: 'json' };
import en from './src/metinler/en.json' with { type: 'json' };
import { yerTutucuAnahtarlari } from './src/metinler/yerTutucu.ts';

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

// Deneme bağlantısı alt klasörde açılabilsin diye yollar göreli.
export default defineConfig({
  base: './',
  plugins: [react(), yerTutucuDenetimi()],
});
