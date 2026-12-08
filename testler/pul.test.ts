// Pul koleksiyonunun testleri (src/pul/seri.ts; Kemal, 15 Kasım akşam). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ceyrekTamamMi, pulDurumu } from '../src/pul/seri.ts';
import { existsSync } from 'node:fs';
import { PUL_GORSELLERI, pulGorseli } from '../src/pul/pullar.ts';
import { tamamlananAylar, ayinGunSayisi, tarihYaz, pulAylari, pulAyiMi, PUL_ILK_YIL } from '../src/oyun/gunluk.ts';

const tumAy = (yil: number, ay: number) => Array.from({ length: ayinGunSayisi(yil, ay) }, (_, i) => tarihYaz(yil, ay, i + 1));

test('hiç pul yokken: geçmiş aylar eksik, bu ay eksik, gelecek aylar kilitli', () => {
  const k = pulDurumu([], '2026-11-15', 2026);
  assert.equal(k.yillar.length, 1);
  assert.equal(k.ayPulu, 0);
  assert.equal(k.buyukPul, 0);
  const aylar = k.yillar[0].ceyrekler.flatMap((c) => c.aylar);
  assert.equal(aylar.length, 12);
  assert.equal(aylar[0].anahtar, '2026-01');
  assert.equal(aylar[10].durum, 'eksik'); // Kasım (bu ay)
  assert.equal(aylar[11].durum, 'gelecek'); // Aralık
  assert.equal(k.yillar[0].ceyrekler[3].buyuk, 'gelecek'); // Ekim–Aralık henüz bitemez
  assert.equal(k.yillar[0].ceyrekler[0].buyuk, 'eksik');
  assert.equal(k.yillar[0].ceyrekler[0].anahtar, '2026-Q1');
});

test('çeyreğin üç ayı kazanılınca büyük pul gelir; eksik ay varsa gelmez', () => {
  const k = pulDurumu(['2026-01', '2026-02', '2026-03', '2026-05'], '2026-11-15', 2026);
  assert.equal(k.ayPulu, 4);
  assert.equal(k.buyukPul, 1);
  assert.equal(k.yillar[0].ceyrekler[0].buyuk, 'kazanildi');
  assert.equal(k.yillar[0].ceyrekler[1].buyuk, 'eksik');
  assert.equal(k.yillar[0].ceyrekler[1].aylar[1].durum, 'kazanildi');
});

test('yeni yıl gelince yıl eklenir; gelecek ay kazanılmış sayılmaz; bozuk anahtar atlanır', () => {
  const k = pulDurumu(['2026-12', '2027-03', 'bozuk', '2026-13'], '2027-02-01', 2026);
  assert.deepEqual(k.yillar.map((y) => y.yil), [2026, 2027]);
  assert.equal(k.ayPulu, 1);
  assert.equal(k.yillar[1].ceyrekler[0].aylar[2].durum, 'gelecek');
});

test('ceyrekTamamMi: ay kazanılınca çeyreğin büyük pulu geldi mi', () => {
  assert.equal(ceyrekTamamMi(['2026-01', '2026-02'], '2026-02'), false);
  assert.equal(ceyrekTamamMi(['2026-01', '2026-02', '2026-03'], '2026-02'), true);
  assert.equal(ceyrekTamamMi(['2026-10', '2026-11', '2026-12'], '2026-12'), true);
});

test('kart oyununun girdisi: yıldızlı günlerden kazanılan aylar; eski rozetler kaybolmaz', () => {
  const yildizlar = [...tumAy(2026, 1), ...tumAy(2026, 2), ...tumAy(2026, 3), ...tumAy(2026, 4).slice(1)];
  const aylar = tamamlananAylar({ yildizlar });
  assert.deepEqual(aylar, ['2026-01', '2026-02', '2026-03']);
  const k = pulDurumu(aylar, '2026-11-15', 2026);
  assert.equal(k.ayPulu, 3);
  assert.equal(k.buyukPul, 1);
});

test('görseli olmayan pul yer tutucuyla çizilir', () => {
  assert.equal(pulGorseli('2029-01'), null);
  assert.equal(pulGorseli('2029-Q1'), null);
});

test('onaylı pulların görseli (1 Aralık 12, 8 Aralık 32) kayıtta ve dosyası var; bir yıl ileri alındı (Kemal, 7 Aralık 2026)', () => {
  assert.equal(pulGorseli('2027-01'), 'pullar/2027-01.webp');
  assert.equal(pulGorseli('2027-Q4'), 'pullar/2027-Q4.webp');
  assert.equal(pulGorseli('2028-Q1'), 'pullar/2028-Q1.webp');
  assert.ok(Object.keys(PUL_GORSELLERI).every((a) => a >= '2027'), '2026 anahtarı kalmadı');
  const yollar = Object.values(PUL_GORSELLERI).filter((y): y is string => !!y);
  assert.equal(yollar.length, 32);
  for (const y of yollar) assert.ok(existsSync(new URL(`../public/${y}`, import.meta.url)), y);
});

test('8 Aralık 2026: Pul Onay Panosu\'nda onaylanan 20 pul kayıtta; 2027 ve 2028 tam', () => {
  for (const yil of [2027, 2028]) {
    for (let ay = 1; ay <= 12; ay++) assert.ok(pulGorseli(`${yil}-${String(ay).padStart(2, '0')}`), `${yil}-${ay}`);
    for (let c = 1; c <= 4; c++) assert.equal(pulGorseli(`${yil}-Q${c}`), `pullar/${yil}-Q${c}.webp`);
  }
});

test('pullar Ocak 2027 ile başlar: 2026 ayları pul getirmez, yıldızları durur (Kemal, 7 Aralık 2026)', () => {
  assert.equal(PUL_ILK_YIL, 2027);
  assert.equal(pulAyiMi('2026-12'), false);
  assert.equal(pulAyiMi('2027-01'), true);
  // Eski telefon: 2026'nın ilk çeyreği tamam (eskiden üç pul ve büyük pul). Bozulmaz; pul sayılmaz.
  const yildizlar = [...tumAy(2026, 1), ...tumAy(2026, 2), ...tumAy(2026, 3), ...tumAy(2027, 1)];
  assert.deepEqual(tamamlananAylar({ yildizlar }), ['2026-01', '2026-02', '2026-03', '2027-01']);
  assert.deepEqual(pulAylari({ yildizlar }), ['2027-01']);
  // Bugün (7 Aralık 2026): koleksiyon 2027'yi gösterir, hepsi kilitli, sayaç sıfır
  const bugun = pulDurumu(pulAylari({ yildizlar: tumAy(2026, 1) }), '2026-12-07', PUL_ILK_YIL);
  assert.deepEqual(bugun.yillar.map((y) => y.yil), [2027]);
  assert.equal(bugun.ayPulu + bugun.buyukPul, 0);
  assert.ok(bugun.yillar[0].ceyrekler.every((c) => c.aylar.every((a) => a.durum === 'gelecek')));
  // Şubat 2027: Ocak 2027 tamamsa ilk pul gelir
  const sonra = pulDurumu(pulAylari({ yildizlar }), '2027-02-01', PUL_ILK_YIL);
  assert.equal(sonra.ayPulu, 1);
  assert.equal(sonra.yillar[0].ceyrekler[0].aylar[0].durum, 'kazanildi');
});
