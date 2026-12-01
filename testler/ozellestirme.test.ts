// Özelleştirme seçeneklerinin testleri (1 Aralık 2026). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OZEL_SECENEKLER, OZEL_TURLER, acikMi, seciliId, secilirMi } from '../src/oyun/ozellestirme.ts';
import { DESTELER } from '../src/oyun/oyuncuAyarlari.ts';
import tr from '../src/metinler/tr.json' with { type: 'json' };
import en from '../src/metinler/en.json' with { type: 'json' };

test('kartın arkası desteler; bugün her seçenek açık', () => {
  assert.deepEqual(OZEL_SECENEKLER.arka.map((s) => s.id), DESTELER);
  for (const t of OZEL_TURLER) for (const s of OZEL_SECENEKLER[t]) assert.ok(acikMi(s), `${t}/${s.id}`);
});

test('seçili seçenek: arka yüz destedir; kilitli ya da olmayan seçilmez', () => {
  assert.equal(seciliId('arka', 'sade'), 'sade');
  assert.equal(seciliId('masa', 'surek'), 'lacivert');
  assert.equal(secilirMi('arka', 'surek'), true);
  assert.equal(secilirMi('arka', 'yok'), false);
});

test('her seçeneğin adı iki dil dosyasında var', () => {
  for (const t of OZEL_TURLER)
    for (const s of OZEL_SECENEKLER[t]) {
      assert.ok(s.ad in tr, `tr: ${s.ad}`);
      assert.ok(s.ad in en, `en: ${s.ad}`);
    }
});
