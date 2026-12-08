// Kartın ön yüzünün çizim verisi (Kemal, 8 Aralık 2026 soru turu: "ön yüzler çok kötü"; karar: Adrian Kennard'ın CC0
// destesi temel alınır). Köşedeki değer, takım simgeleri ve sayı kartlarının simge dizilimi Kennard'ın SVG destesinden
// (https://www.me.uk/cards/, "Super index" yani iri köşe, "All pips same way up" yani simgeler hep dik; CC0, kamu malı;
// docs/lisanslar.md). Renk kodda değil: çizim takımın rengini alır (stil.css; kırmızılar koyu kiremit, siyahlar lacivert).
// Resimli kartların (J, Q, K) resmi ayrı dosyada (src/assets/kennard/), GEÇİCİ: Ajan Kolu'nun özel çizimi gelince değişir.
// Aslar da GEÇİCİ (Kennard'ın klasik ası). Bu dosya hiçbir şey içe almaz (testler).

export type TakimAdi = 'maca' | 'kupa' | 'karo' | 'sinek';

// Takım simgeleri: −600…600 kutusunda (Kennard'ın simge kutusu; şekil ±500 içinde)
export const SIMGE_KUTUSU = 1200;
export const TAKIM_YOLU: Record<TakimAdi, string> = {
  maca: 'M0 -500C100 -250 355 -100 355 185A150 150 0 0 1 55 185A10 10 0 0 0 35 185C35 385 85 400 130 500L-130 500C-85 400 -35 385 -35 185A10 10 0 0 0 -55 185A150 150 0 0 1 -355 185C-355 -100 -100 -250 0 -500Z',
  kupa: 'M0 -300C0 -400 100 -500 200 -500C300 -500 400 -400 400 -250C400 0 0 400 0 500C0 400 -400 0 -400 -250C-400 -400 -300 -500 -200 -500C-100 -500 0 -400 -0 -300Z',
  karo: 'M-400 0C-350 0 0 -450 0 -500C0 -450 350 0 400 0C350 0 0 450 0 500C0 450 -350 0 -400 0Z',
  sinek:
    'M30 150C35 385 85 400 130 500L-130 500C-85 400 -35 385 -30 150A10 10 0 0 0 -50 150A210 210 0 1 1 -124 -51A10 10 0 0 0 -110 -65A230 230 0 1 1 110 -65A10 10 0 0 0 124 -51A210 210 0 1 1 50 150A10 10 0 0 0 30 150Z',
};

// Köşedeki değer: −500…500 kutusunda çizgi (dolgu değil); 10 tek işaret. Kennard'ın çizgi kalınlığı 80.
export const DEGER_KUTUSU = 1000;
export const DEGER_YOLU: Record<number, string> = {
  1: 'M-270 460L-110 460M-200 450L0 -460L200 450M110 460L270 460M-120 130L120 130',
  2: 'M-225 -225C-245 -265 -200 -460 0 -460C 200 -460 225 -325 225 -225C225 -25 -225 160 -225 460L225 460L225 300',
  3: 'M-250 -320L-250 -460L200 -460L-110 -80C-100 -90 -50 -120 0 -120C200 -120 250 0 250 150C250 350 170 460 -30 460C-230 460 -260 300 -260 300',
  4: 'M50 460L250 460M150 460L150 -460L-300 175L-300 200L270 200',
  5: 'M170 -460L-175 -460L-210 -115C-210 -115 -200 -200 0 -200C100 -200 255 -80 255 120C255 320 180 460 -20 460C-220 460 -255 285 -255 285',
  6: 'M-250 100A250 250 0 0 1 250 100L250 210A250 250 0 0 1 -250 210L-250 -210A250 250 0 0 1 0 -460C150 -460 180 -400 200 -375',
  7: 'M-265 -320L-265 -460L265 -460C135 -200 -90 100 -90 460',
  8: 'M-1 -50A205 205 0 1 1 1 -50L-1 -50A255 255 0 1 0 1 -50Z',
  9: 'M250 -100A250 250 0 0 1 -250 -100L-250 -210A250 250 0 0 1 250 -210L250 210A250 250 0 0 1 0 460C-150 460 -180 400 -200 375',
  10: 'M-260 430L-260 -430M-50 0L-50 -310A150 150 0 0 1 250 -310L250 310A150 150 0 0 1 -50 310Z',
  11: 'M50 -460L250 -460M150 -460L150 250A100 100 0 0 1 -250 250L-250 220',
  12: 'M-260 100C40 100 -40 460 260 460M-175 0L-175 -285A175 175 0 0 1 175 -285L175 285A175 175 0 0 1 -175 285Z',
  13: 'M-285 -460L-85 -460M-185 -460L-185 460M-285 460L-85 460M85 -460L285 -460M185 -440L-170 155M85 460L285 460M185 440L-10 -70',
};

// Kennard'ın kartı 240 × 336 birim. Ölçüler bu birimde (kartın sol üst köşesinden).
export const KART_EN = 240;
export const KOSE = {
  degerX: 33, // değerin ortası (yatay)
  degerUst: 12, // değer kutusunun üstü
  degerBoy: 70, // değer kutusu ("Super index": büyük)
  simgeBoy: 58.558, // köşedeki takım simgesinin kutusu, değerin hemen altında
  simgeArasi: 5, // değer ile simge kutusu arası
};
export const SIMGE_BOYU = 40; // sayı kartında simge kutusu
export const SUTUN_ARASI = 79.336; // sol ve sağ simge sütununun ortaları arası
export const GOVDE_PAYI = 60.332; // gövdenin (simgelerin) kartın üst ve alt kenarına uzaklığı
// Resimli kartın resmi: kartın ortasında 112 × 200 (src/assets/kennard/*.svg'nin kutusu)
export const RESIM = { en: 112, boy: 200 };
// As (GEÇİCİ, Kennard'ın klasik ası): maça ası büyük, öbürleri tek simge
export const AS_BOYU: Record<TakimAdi, number> = { maca: 156, kupa: 40, karo: 40, sinek: 40 };

// Simgenin yeri: x 0 (sol sütun) … 1 (sağ sütun), y 0 (üst) … 1 (alt)
export interface SimgeYeri {
  x: number;
  y: number;
}

const S = 0; // sol sütun
const O = 0.5; // orta sütun
const G = 1; // sağ sütun
// Kennard'ın dizilimi: sıralar ±87,668 arasında; 7 ve 8'de orta simge ±43,834, 9 ve 10'da ±29,222 ve ±58,445
const y = (k: number) => (k + 87.668) / 175.336;

// Sayı kartlarında dizilim (2–10); [x, y] çiftleri
const DIZILIM: Record<number, [number, number][]> = {
  2: [[O, 0], [O, 1]],
  3: [[O, 0], [O, 0.5], [O, 1]],
  4: [[S, 0], [G, 0], [S, 1], [G, 1]],
  5: [[S, 0], [G, 0], [O, 0.5], [S, 1], [G, 1]],
  6: [[S, 0], [G, 0], [S, 0.5], [G, 0.5], [S, 1], [G, 1]],
  7: [[S, 0], [G, 0], [O, y(-43.834)], [S, 0.5], [G, 0.5], [S, 1], [G, 1]],
  8: [[S, 0], [G, 0], [O, y(-43.834)], [S, 0.5], [G, 0.5], [O, y(43.834)], [S, 1], [G, 1]],
  9: [[S, 0], [G, 0], [S, y(-29.222)], [G, y(-29.222)], [O, 0.5], [S, y(29.222)], [G, y(29.222)], [S, 1], [G, 1]],
  10: [
    [S, 0], [G, 0], [O, y(-58.445)], [S, y(-29.222)], [G, y(-29.222)],
    [S, y(29.222)], [G, y(29.222)], [O, y(58.445)], [S, 1], [G, 1],
  ],
};

export function simgeDizilimi(deger: number): SimgeYeri[] {
  return (DIZILIM[deger] ?? []).map(([x, y]) => ({ x, y }));
}

export const resimliMi = (deger: number) => deger >= 11 && deger <= 13;
