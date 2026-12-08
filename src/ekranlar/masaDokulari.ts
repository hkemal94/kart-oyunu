// Masa dokuları (Kemal, 5 Aralık): masa renginin üstüne binen ince yüzeyler. Hepsi kodla çizilir (SVG gürültü
// filtresi ve CSS geçişleri); dışarıdan görsel, doku dosyası yok, lisans gerekmez. Dokular yarı saydam açık ve
// koyu tonlardan oluşur: beş masa renginin (lacivert, çuha yeşili, çam yeşili, gri, bordo) hepsinde çalışır.
// Kartların altındaki alan sade kalsın diye kontrast düşük. Seçim: Özelleştirme → Masa → Doku.
// Uygulama seçili dokuyu --masa-doku değişkenine yazar; stil.css → .masa okur.

import type { MasaDokusu } from '../oyun/oyuncuAyarlari';

const svg = (icerik: string, en: number, boy: number) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${en}' height='${boy}'>${icerik}</svg>`)}")`;

// Gürültü: SVG'nin kendi gürültü filtresi. a, b: saydamlık = a × gürültü + b (açık ya da koyu benek)
const gurultu = (siklik: string, renk: 0 | 1, a: number, b: number, en: number, boy: number, kat = 3) =>
  svg(
    `<filter id='g' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${siklik}' numOctaves='${kat}' stitchTiles='stitch'/>` +
      `<feColorMatrix values='0 0 0 0 ${renk} 0 0 0 0 ${renk} 0 0 0 0 ${renk} ${a} 0 0 0 ${b}'/></filter><rect width='100%' height='100%' filter='url(#g)'/>`,
    en,
    boy,
  );

// Kenarlara doğru hafif kararma (çuha masasının ışığı)
const kenarGolgesi = 'radial-gradient(ellipse 85% 75% at 50% 45%, transparent 55%, rgba(0, 0, 0, 0.16) 100%)';

// Kesme taş: yarım kaydırmalı sıralar; koyu derz, altında ince açık çizgi
const tasDerzi = svg(
  `<g fill='none' stroke-width='1.5'>` +
    `<path stroke='rgba(0,0,0,0.30)' d='M0 0.75H160M0 48.75H160M40 0V48M120 0V48M0 49V96M80 49V96'/>` +
    `<path stroke='rgba(255,255,255,0.06)' d='M0 2.25H160M0 50.25H160M41.5 2V48M121.5 2V48M1.5 51V96M81.5 51V96'/>` +
    `</g>`,
  160,
  96,
);

export const MASA_DOKU_GORSELI: Record<MasaDokusu, string> = {
  duz: 'none',
  // Çuha: ince keçe beneği ve kenar gölgesi. 8 Aralık 2026'dan beri varsayılan doku: kartları bastırmasın diye
  // eskisinden hafif (benekler yaklaşık üçte bir daha soluk, kenar gölgesi daha az)
  cuha: [gurultu('0.9', 1, 0.3, -0.12, 180, 180), gurultu('0.7', 0, 0.34, -0.14, 140, 140, 2), kenarGolgesi].join(', '),
  // Ahşap: dikey tahtalar; uzun damar gürültüsü, tahta araları koyu çizgi, her tahtada hafif ışık farkı
  ahsap: [
    'repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.32) 0 1.5px, transparent 1.5px 78px)',
    'repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.035) 0 26px, transparent 26px 52px, rgba(0, 0, 0, 0.05) 52px 78px)',
    gurultu('0.18 0.005', 0, 0.5, -0.16, 240, 600, 3),
    gurultu('0.5 0.012', 1, 0.16, -0.05, 200, 400, 2),
  ].join(', '),
  // Taş: kesme taş derzi ve taşın kendi beneği
  tas: [tasDerzi, gurultu('0.05', 1, 0.14, -0.04, 160, 96, 3), gurultu('0.8', 0, 0.35, -0.12, 120, 120, 2)].join(', '),
  // Keten: sık dokuma iplik çizgileri
  keten: [
    'repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.05) 0 1px, transparent 1px 3px)',
    'repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.09) 0 1px, transparent 1px 3px)',
    gurultu('0.04 0.4', 1, 0.1, -0.03, 200, 200, 2),
  ].join(', '),
};
