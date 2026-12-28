// Geri al ve ipucu hakları (Kemal, 28 Aralık 2026): telefonda saklanan iki ayrı cep. Başta toplam 3'er ücretsiz hak; yeni elde
// yenilenmez. Sonrası mücadele ödülleriyle (src/oyun/odul.ts) ya da isteğe bağlı reklamla (src/reklam/) gelir.
// İpucu hakkı yalnız ipucu gerçekten gösterilince düşer; masa değişmeden aynı masada yeniden bakmak yeni hak harcamaz (uygulama
// kapanıp açılsa da). Ekrandan ayrı; testleri testler/haklar.test.ts.

import { ayarSayisi } from './ayarOku.ts';

export type HakTuru = 'geriAl' | 'ipucu';
export const HAK_TURLERI: HakTuru[] = ['geriAl', 'ipucu'];
export const HAK_ANAHTARI: Record<HakTuru, string> = { geriAl: 'kartOyunu.geriAl', ipucu: 'kartOyunu.ipucu' };

const baslangic = (n: number) => (Number.isInteger(n) && n >= 0 ? n : 3);
export const HAK_BASLANGICI: Record<HakTuru, number> = {
  geriAl: baslangic(ayarSayisi('yardimcilar', 'geriAlHak', 3)),
  ipucu: baslangic(ayarSayisi('yardimcilar', 'ipucuHak', 3)),
};

interface Cep {
  kalan: number;
  masa?: string; // ipucu: en son hak harcanan masanın imzası
}
interface Depo {
  getItem(anahtar: string): string | null;
  setItem(anahtar: string, deger: string): void;
}

// Bozuk ya da eksik kayıt: baştaki haklar.
function oku(depo: Depo, tur: HakTuru): Cep {
  try {
    const c = JSON.parse(depo.getItem(HAK_ANAHTARI[tur]) ?? 'null') as Cep | null;
    if (c && Number.isInteger(c.kalan) && c.kalan >= 0) return { kalan: c.kalan, ...(typeof c.masa === 'string' ? { masa: c.masa } : {}) };
  } catch {
    // okunamadı
  }
  return { kalan: HAK_BASLANGICI[tur] };
}

// Düğmelerdeki sayılar değişince yeniden çizilsin (src/ekranlar/masaOrtak.tsx)
const dinleyiciler = new Set<() => void>();
export function hakDinle(fn: () => void): () => void {
  dinleyiciler.add(fn);
  return () => void dinleyiciler.delete(fn);
}

function yaz(depo: Depo, tur: HakTuru, cep: Cep): void {
  try {
    depo.setItem(HAK_ANAHTARI[tur], JSON.stringify(cep));
  } catch {
    // saklanamadı: oyun sürer
  }
  for (const fn of dinleyiciler) fn();
}

export const kalanHak = (depo: Depo, tur: HakTuru): number => oku(depo, tur).kalan;

// Cebe hak ekler: reklam ve mücadele ödülleri buradan gelir.
export function hakEkle(depo: Depo, tur: HakTuru, adet: number): void {
  if (!Number.isInteger(adet) || adet <= 0) return;
  const cep = oku(depo, tur);
  yaz(depo, tur, { ...cep, kalan: cep.kalan + adet });
}

// Bir geri al hakkı harcar; hak yoksa false (ekran reklam kutusunu açar).
export function geriAlHarca(depo: Depo): boolean {
  const cep = oku(depo, 'geriAl');
  if (cep.kalan <= 0) return false;
  yaz(depo, 'geriAl', { ...cep, kalan: cep.kalan - 1 });
  return true;
}

// Kartların dizilişinin kısa imzası (FNV-1a). Hamle sayısı girmez: geri alıp aynı dizilişe dönmek yeni masa değildir.
export function masaImzasi(masa: object): string {
  const s = JSON.stringify({ ...masa, hamle: 0 });
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16);
}

// Bu masada ipucu göstermek için bir hak harcar; bu masa için zaten harcandıysa hak düşmez. Hak yoksa false.
export function ipucuHarca(depo: Depo, masa: object): boolean {
  const cep = oku(depo, 'ipucu');
  const imza = masaImzasi(masa);
  if (cep.masa === imza) return true;
  if (cep.kalan <= 0) return false;
  yaz(depo, 'ipucu', { kalan: cep.kalan - 1, masa: imza });
  return true;
}
