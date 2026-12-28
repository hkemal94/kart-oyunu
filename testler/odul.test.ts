// Mücadele ödülleri (Kemal onaylı, 28 Aralık 2026). Çalıştırma: npm test
// Ekrandaki akış (oyun sonu satırı, kapatıp açınca tekrar yok): araclar/reklam-ekran-denetimi.cjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ODULLER, odulVer } from '../src/oyun/odul.ts';
import { HAK_TURLERI, kalanHak } from '../src/oyun/haklar.ts';
import { ayinGunSayisi, bosGunluk, tarihYaz, yildizEkle } from '../src/oyun/gunluk.ts';
import { bosEtkinlik, ilkAcilis, KARE_SAYISI, kareAc } from '../src/oyun/etkinlik.ts';

const bellek = () => {
  const v = new Map<string, string>();
  return { getItem: (k: string) => v.get(k) ?? null, setItem: (k: string, d: string) => void v.set(k, d) };
};
const cepler = (d: ReturnType<typeof bellek>) => HAK_TURLERI.map((t) => kalanHak(d, t));

test('sayılar: gün 1, ay 3, etkinlik 3; iki cebe de aynı', () => {
  assert.deepEqual(ODULLER, { gun: 1, ay: 3, etkinlik: 3 });
  const d = bellek();
  assert.equal(odulVer(d, []), 0);
  assert.deepEqual(cepler(d), [3, 3]);
  assert.equal(odulVer(d, ['gun']), 1);
  assert.equal(odulVer(d, ['gun', 'ay']), 4);
  assert.equal(odulVer(d, ['etkinlik']), 3);
  assert.deepEqual(cepler(d), [11, 11]);
});

test('aynı gün ikinci kez kazanılınca, tamamlanmış ayda yeniden oynanınca ödül koşulu oluşmaz', () => {
  let k = bosGunluk();
  let gun = 0;
  let ay = 0;
  for (let tur = 0; tur < 2; tur++)
    for (let g = 1; g <= ayinGunSayisi(2027, 1); g++) {
      const s = yildizEkle(k, tarihYaz(2027, 1, g), '2027-02-05');
      k = s.kayit;
      gun += +s.yeniYildiz;
      ay += +s.ayTamam;
    }
  assert.deepEqual([gun, ay], [31, 1]);
});

test('etkinlik yalnız son kare açılınca bir kez biter', () => {
  const an = Date.UTC(2027, 0, 5);
  let k = ilkAcilis(bosEtkinlik(), an);
  let biten = 0;
  for (let tur = 0; tur < 2; tur++)
    for (let i = 0; i < KARE_SAYISI; i++) {
      const s = kareAc(k, 1, i, an + 1000);
      k = s.kayit;
      biten += +s.tamamlandi;
    }
  assert.equal(biten, 1);
});
