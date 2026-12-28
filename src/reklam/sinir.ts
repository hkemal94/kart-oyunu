// Ödüllü reklamın sınırları (Kemal, 28 Aralık 2026: yalnız isteğe bağlı ödüllü reklam; sayılar src/oyun/ayarlar.json → "reklam",
// onaylı): bir reklam kaç hak verir, günde en çok kaç kez, iki ödül arası bekleme. Sayaç telefonda saklanır.
// Web sürümünde de aynı sınırlar geçer. Reklamın kendisinden ve ekrandan ayrı; testleri testler/reklamSiniri.test.ts.
// Yöntem DK Lite'tan (src/reklam.ts): telefonun tarihi ya da saati geri alınınca sayılar sıfırlanmaz, bekleme takılmaz.

import { ayarSayisi } from '../oyun/ayarOku.ts';
import { tarihtenBugun } from '../oyun/gunluk.ts';
import { HAK_TURLERI as ODUL_TURLERI, type HakTuru as OdulTuru } from '../oyun/haklar.ts';
import { saatGeriAlindiysa } from '../oyun/saat.ts';

export { ODUL_TURLERI, type OdulTuru };

export interface Sinir {
  hak: number; // bir reklamın verdiği hak
  gunde: number; // bir günde en çok kaç kez
  aradaDk: number; // iki ödül arası en az kaç dakika (0: bekleme yok)
}
export const SINIRLAR: Record<OdulTuru, Sinir> = {
  geriAl: { hak: ayarSayisi('reklam', 'geriAlHak', 1), gunde: ayarSayisi('reklam', 'geriAlGunde', 5), aradaDk: ayarSayisi('reklam', 'geriAlArada', 0) },
  ipucu: { hak: ayarSayisi('reklam', 'ipucuHak', 1), gunde: ayarSayisi('reklam', 'ipucuGunde', 5), aradaDk: ayarSayisi('reklam', 'ipucuArada', 5) },
};

export const REKLAM_ANAHTARI = 'kartOyunu.reklam';
type Sayilar = Partial<Record<OdulTuru, number>>;
interface Sayac {
  gun: string; // telefonun günü "YYYY-AA-GG"; değişince sayılar sıfırlanır (gece yarısı)
  sayi: Sayilar;
  son: Sayilar; // son ödülün anı (ms)
  ileri: Sayilar; // telefonun saati geri alındıysa son ödülün eski anı (src/oyun/saat.ts)
  ileriGun?: string; // telefonun tarihi geri alındıysa sayıların ait olduğu eski gün
}
interface Depo {
  getItem(anahtar: string): string | null;
  setItem(anahtar: string, deger: string): void;
}

const sayilar = (x: unknown): Sayilar =>
  Object.fromEntries(ODUL_TURLERI.map((t) => [t, (x as Sayilar | null)?.[t]]).filter(([, n]) => typeof n === 'number' && Number.isFinite(n) && n >= 0));

function yaz(depo: Depo, s: Sayac): Sayac {
  try {
    depo.setItem(REKLAM_ANAHTARI, JSON.stringify(s));
  } catch {
    // saklanamadı: oyun sürer
  }
  return s;
}

function oku(depo: Depo, an: number): Sayac {
  const gun = tarihtenBugun(new Date(an));
  let s: Sayac = { gun, sayi: {}, son: {}, ileri: {} };
  try {
    const h = JSON.parse(depo.getItem(REKLAM_ANAHTARI) ?? 'null') as Partial<Sayac> | null;
    if (h && typeof h.gun === 'string')
      s = { gun: h.gun, sayi: sayilar(h.sayi), son: sayilar(h.son), ileri: sayilar(h.ileri), ...(typeof h.ileriGun === 'string' ? { ileriGun: h.ileriGun } : {}) };
  } catch {
    // okunamadı: sayılar sıfırdan
  }
  // Tarih geri alındı: günün sayıları sıfırlanmaz; tarih yerine gelince de aynı günün sayıları sürer.
  if (gun < s.gun) return yaz(depo, { ...s, gun, ileriGun: s.ileriGun && s.ileriGun > s.gun ? s.ileriGun : s.gun });
  if (gun > s.gun) {
    const { ileriGun, ...kalan } = s;
    if (gun === ileriGun) return { ...kalan, gun };
    return { ...kalan, gun, sayi: {}, ...(ileriGun && ileriGun > gun ? { ileriGun } : {}) };
  }
  return s;
}

export type SinirDurumu = { durum: 'uygun' } | { durum: 'bekle'; dk: number } | { durum: 'doldu' };

export function sinirDurumu(depo: Depo, tur: OdulTuru, an: number, sinir: Sinir = SINIRLAR[tur]): SinirDurumu {
  const s = oku(depo, an);
  if ((s.sayi[tur] ?? 0) >= sinir.gunde) return { durum: 'doldu' };
  const son = s.son[tur];
  if (son === undefined) return { durum: 'uygun' };
  const y = saatGeriAlindiysa(son, s.ileri[tur], an);
  if (y.an !== son || y.ileri !== s.ileri[tur]) {
    const { [tur]: _, ...ileri } = s.ileri;
    yaz(depo, { ...s, son: { ...s.son, [tur]: y.an }, ileri: y.ileri === undefined ? ileri : { ...ileri, [tur]: y.ileri } });
  }
  const kalan = y.an + sinir.aradaDk * 60_000 - an;
  return kalan > 0 ? { durum: 'bekle', dk: Math.ceil(kalan / 60_000) } : { durum: 'uygun' };
}

// Ödül verildi: günün sayısı ve bekleme başlar.
export function odulSay(depo: Depo, tur: OdulTuru, an: number): void {
  const s = oku(depo, an);
  yaz(depo, { ...s, sayi: { ...s.sayi, [tur]: (s.sayi[tur] ?? 0) + 1 }, son: { ...s.son, [tur]: an } });
}
