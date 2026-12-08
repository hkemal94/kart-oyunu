// Kartın ön yüzünün çizimi (Kemal, 8 Aralık 2026 telefon turu, not 6: "kartların iç yüzleri çok zayıf"). Takım
// simgeleri yazı tipinden değil, dolgun çizimden gelir (telefonun yazı tipi ince çizer, bazı telefonlar renkli
// simge gösterir). Sayı kartlarında klasik simge dizilimi; simgelerin hepsi dik. Alt yarıyı klasik iskambildeki gibi
// ters çevirmek telefondaki küçük boyda karıştırıyordu (ters maça kupaya, ters kupa sapsız maçaya benziyordu;
// 8 Aralık ön eleme): dik simge her zaman köşedeki simgeyle aynı şekil.
// Çizimler Kems Ajans'ın, kodla; başka bir destenin görseli kopyalanmadı. Bu dosya hiçbir şey içe almaz (testler).

export type TakimAdi = 'maca' | 'kupa' | 'karo' | 'sinek';

// 100 × 100 kutuda takım simgeleri. Maça ve sineğin sapı kalın ve geniş tabanlı: küçük boyda ve alt yarıda ters
// dönünce de seçilir (ters maça kupaya benzemesin; 8 Aralık ön eleme).
export const TAKIM_YOLU: Record<TakimAdi, string> = {
  kupa: 'M50 96C33 80 3 60 3 31C3 13 15 3 29 3C39 3 46 9 50 18C54 9 61 3 71 3C85 3 97 13 97 31C97 60 67 80 50 96Z',
  karo: 'M50 2Q64 30 86 50Q64 70 50 98Q36 70 14 50Q36 30 50 2Z',
  maca:
    'M50 2C59 20 95 33 95 55C95 69 85 77 73 77C65 77 59 74 56 69L58 86C59 91 63 95 70 98H30C37 95 41 91 42 86L44 69C41 74 35 77 27 77C15 77 5 69 5 55C5 33 41 20 50 2Z',
  sinek:
    'M31 24a19 19 0 1 0 38 0a19 19 0 1 0-38 0ZM6 54a19 19 0 1 0 38 0a19 19 0 1 0-38 0ZM56 54a19 19 0 1 0 38 0a19 19 0 1 0-38 0ZM41 34V68H59V34ZM44 62L42 86C41 91 37 95 30 98H70C63 95 59 91 58 86L56 62Z',
};

// Simgenin yeri: x 0 (sol sütun) … 1 (sağ sütun), y 0 (üst) … 1 (alt)
export interface SimgeYeri {
  x: number;
  y: number;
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
  return (DIZILIM[deger] ?? []).map(([x, y]) => ({ x, y }));
}

export const resimliMi = (deger: number) => deger >= 11 && deger <= 13;
