import test from 'node:test';
import assert from 'node:assert/strict';
import { surukleniyor, SURUKLEME_ESIGI } from '../src/kart/ortak.ts';

// Kısa sürükleme (24 Aralık 2026): ekran "sürükleme başladı"yı yazmadan parmak kalkarsa bırakılan yer karar verir
const tutulan = { basladi: false, baslaX: 100, baslaY: 200 };
test('uzakta kalkan parmak, başladı yazılmamış olsa da sürüklemedir', () => {
  assert.equal(surukleniyor(tutulan, { clientX: 40, clientY: 200 }), true);
  assert.equal(surukleniyor(tutulan, { clientX: 100, clientY: 200 + SURUKLEME_ESIGI + 1 }), true);
});
test('yerinde ya da eşik kadar kayan parmak dokunuştur', () => {
  assert.equal(surukleniyor(tutulan, { clientX: 100, clientY: 200 }), false);
  assert.equal(surukleniyor(tutulan, { clientX: 100 + SURUKLEME_ESIGI, clientY: 200 }), false);
});
test('başlamış sürükleme, parmak geri dönse de sürüklemedir', () => {
  assert.equal(surukleniyor({ ...tutulan, basladi: true }, { clientX: 100, clientY: 200 }), true);
});
