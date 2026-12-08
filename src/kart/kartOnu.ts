// Kartın ön yüzünün çizimi (Kemal, 8 Aralık 2026 telefon turu, not 6: "kartların iç yüzleri çok zayıf"). Takım
// simgeleri yazı tipinden değil, dolgun çizimden gelir (telefonun yazı tipi ince çizer, bazı telefonlar renkli
// simge gösterir). Sayı kartlarında klasik simge dizilimi; alttaki yarıdaki simgeler klasik iskambildeki gibi ters.
// Çizimler Kems Ajans'ın, kodla; başka bir destenin görseli kopyalanmadı. Bu dosya hiçbir şey içe almaz (testler).

export type TakimAdi = 'maca' | 'kupa' | 'karo' | 'sinek';

// 100 × 100 kutuda takım simgeleri
export const TAKIM_YOLU: Record<TakimAdi, string> = {
  kupa: 'M50 96C33 80 3 60 3 31C3 13 15 3 29 3C39 3 46 9 50 18C54 9 61 3 71 3C85 3 97 13 97 31C97 60 67 80 50 96Z',
  karo: 'M50 2Q64 30 86 50Q64 70 50 98Q36 70 14 50Q36 30 50 2Z',
  maca:
    'M50 3C60 24 97 40 97 64C97 79 86 88 73 88C63 88 56 83 53 77C54 86 58 92 67 97H33C42 92 46 86 47 77C44 83 37 88 27 88C14 88 3 79 3 64C3 40 40 24 50 3Z',
  sinek:
    'M29 28a21 21 0 1 0 42 0a21 21 0 1 0-42 0ZM4 61a21 21 0 1 0 42 0a21 21 0 1 0-42 0ZM54 61a21 21 0 1 0 42 0a21 21 0 1 0-42 0ZM42 40V72H58V40ZM47 64C47 80 42 90 33 97H67C58 90 53 80 53 64Z',
};

// Simgenin yeri: x 0 (sol sütun) … 1 (sağ sütun), y 0 (üst) … 1 (alt); ters: alt yarıdaki simge
export interface SimgeYeri {
  x: number;
  y: number;
  ters: boolean;
}

const S = 0; // sol sütun
const O = 0.5; // orta sütun
const G = 1; // sağ sütun

// Klasik dizilim (2–10); [x, y] çiftleri
const DIZILIM: Record<number, [number, number][]> = {
  2: [[O, 0], [O, 1]],
  3: [[O, 0], [O, 0.5], [O, 1]],
  4: [[S, 0], [G, 0], [S, 1], [G, 1]],
  5: [[S, 0], [G, 0], [O, 0.5], [S, 1], [G, 1]],
  6: [[S, 0], [G, 0], [S, 0.5], [G, 0.5], [S, 1], [G, 1]],
  7: [[S, 0], [G, 0], [O, 0.25], [S, 0.5], [G, 0.5], [S, 1], [G, 1]],
  8: [[S, 0], [G, 0], [O, 0.25], [S, 0.5], [G, 0.5], [O, 0.75], [S, 1], [G, 1]],
  9: [[S, 0], [G, 0], [S, 1 / 3], [G, 1 / 3], [O, 0.5], [S, 2 / 3], [G, 2 / 3], [S, 1], [G, 1]],
  10: [[S, 0], [G, 0], [O, 1 / 6], [S, 1 / 3], [G, 1 / 3], [S, 2 / 3], [G, 2 / 3], [O, 5 / 6], [S, 1], [G, 1]],
};

export function simgeDizilimi(deger: number): SimgeYeri[] {
  return (DIZILIM[deger] ?? []).map(([x, y]) => ({ x, y, ters: y > 0.5 }));
}

export const resimliMi = (deger: number) => deger >= 11 && deger <= 13;
