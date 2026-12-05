// Özelleştirme seçeneklerinin testleri (1 Aralık 2026). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OZEL_SECENEKLER, OZEL_TURLER, acikMi, gecerliDeste, secenekler, seciliId, secilirMi } from '../src/oyun/ozellestirme.ts';
import { ETKINLIK_SAYISI } from '../src/oyun/etkinlik.ts';
import { DESTELER } from '../src/oyun/oyuncuAyarlari.ts';
import tr from '../src/metinler/tr.json' with { type: 'json' };
import en from '../src/metinler/en.json' with { type: 'json' };

test('kartın arkası: desteler hep açık, ardından kulüp etkinliklerinin arkaları kilitli', () => {
  assert.deepEqual(OZEL_SECENEKLER.arka.map((s) => s.id), DESTELER);
  for (const t of OZEL_TURLER) for (const s of OZEL_SECENEKLER[t]) assert.ok(acikMi(s), `${t}/${s.id}`);
  const arka = secenekler('arka');
  assert.equal(arka.length, DESTELER.length + ETKINLIK_SAYISI);
  assert.ok(arka.slice(DESTELER.length).every((s) => !acikMi(s) && s.kilit?.tur === 'etkinlik'));
});

test('etkinliği biten arka açılır ve seçilir; açılmamış arka seçili kalmaz', () => {
  assert.equal(secilirMi('arka', 'etkinlik-2'), false);
  assert.equal(secilirMi('arka', 'etkinlik-2', [2]), true);
  assert.equal(secenekler('arka', [2]).find((s) => s.id === 'etkinlik-2')?.kilit, null);
  assert.equal(gecerliDeste('etkinlik-2', []), 'surek');
  assert.equal(gecerliDeste('etkinlik-2', [2]), 'etkinlik-2');
  assert.equal(gecerliDeste('sade', []), 'sade');
});

test('seçili seçenek: arka yüz destedir; kilitli ya da olmayan seçilmez', () => {
  assert.equal(seciliId('arka', 'sade'), 'sade');
  assert.equal(seciliId('masa', 'surek'), 'lacivert');
  assert.equal(secilirMi('arka', 'surek'), true);
  assert.equal(secilirMi('arka', 'yok'), false);
});

test('her seçeneğin adı iki dil dosyasında var', () => {
  for (const t of OZEL_TURLER)
    for (const s of secenekler(t)) {
      assert.ok(s.ad in tr, `tr: ${s.ad}`);
      assert.ok(s.ad in en, `en: ${s.ad}`);
    }
});

test('masa: her renk bir seçenek, seçili olan ayardaki renk (5 Aralık)', () => {
  assert.deepEqual(OZEL_SECENEKLER.masa.map((s) => s.id), ['lacivert', 'cuha', 'cam', 'gri']);
  assert.equal(seciliId('masa', 'surek', 'gri'), 'gri');
  assert.equal(secilirMi('masa', 'cuha'), true);
});

test('kartın önü: sade ön yüzün dört çeşidi, hepsi açık; seçili olan ayardaki çeşit (5 Aralık)', () => {
  assert.deepEqual(OZEL_SECENEKLER.on.map((s) => s.id), ['sade', 'dortRenk', 'iriKose', 'dortRenkIri']);
  assert.ok(OZEL_SECENEKLER.on.every(acikMi));
  assert.equal(seciliId('on', 'surek'), 'sade');
  assert.equal(seciliId('on', 'surek', 'lacivert', 'dortRenkIri'), 'dortRenkIri');
  assert.equal(secilirMi('on', 'iriKose'), true);
});
