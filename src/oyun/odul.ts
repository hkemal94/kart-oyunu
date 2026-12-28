// Mücadele ödülleri (Kemal onaylı, 28 Aralık 2026): iki cebe de aynı sayıda hak eklenir (src/oyun/haklar.ts). Sayılar
// src/oyun/ayarlar.json → "odul". Her ödül bir kez verilir: çağıran, yalnız o kazançla ilk kez olan şeyi söyler (yeni yıldız, o
// yıldızla tamamlanan ay pulu, o kareyle biten etkinlik); bunlar kayıtta durduğu için yeniden kazanmak ya da uygulamayı
// kapatıp açmak tekrar ödül getirmez. Eski kazanımlara geriye dönük ödül yok. Testleri testler/odul.test.ts.

import { ayarSayisi } from './ayarOku.ts';
import { HAK_TURLERI, hakEkle } from './haklar.ts';

export type OdulOlayi = 'gun' | 'ay' | 'etkinlik';
export const ODULLER: Record<OdulOlayi, number> = {
  gun: ayarSayisi('odul', 'gun', 1),
  ay: ayarSayisi('odul', 'ay', 3),
  etkinlik: ayarSayisi('odul', 'etkinlik', 3),
};

// Dönen: iki cebin her birine eklenen hak (0: ödül yok)
export function odulVer(depo: Parameters<typeof hakEkle>[0], olaylar: OdulOlayi[]): number {
  const adet = olaylar.reduce((t, o) => t + ODULLER[o], 0);
  for (const tur of HAK_TURLERI) hakEkle(depo, tur, adet);
  return adet;
}
