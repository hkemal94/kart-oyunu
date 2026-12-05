// Sürek destesinin desenleri ve renkleri (5 Aralık). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { SUREK_DESENLERI, SUREK_RENKLERI, desenRenkleri, gecerliRenk, ikinciRenk, surekVarMi } from '../src/oyun/surekDesenleri.ts';
import tr from '../src/metinler/tr.json' with { type: 'json' };
import en from '../src/metinler/en.json' with { type: 'json' };

test('15 desen × 5 renk; yalnız V3 lacivert-mercan yok; her hücrenin görseli var', () => {
  assert.equal(SUREK_DESENLERI.length, 15);
  assert.equal(SUREK_RENKLERI.length, 5);
  let say = 0;
  for (const d of SUREK_DESENLERI)
    for (const r of SUREK_RENKLERI) {
      const dosya = new URL(`../src/assets/surek/${d}-${r}.webp`, import.meta.url);
      assert.equal(existsSync(dosya), surekVarMi(d, r), `${d}-${r}`);
      if (surekVarMi(d, r)) say++;
    }
  assert.equal(say, 74);
  assert.deepEqual(desenRenkleri('v3'), ['lacivert-kiremit', 'yesil-bal', 'ege-kirmizi', 'kestane-safran']);
});

test('ikinci set aynı desende başka renk; bugünkü varsayılan ikili korunur', () => {
  assert.equal(ikinciRenk('v3', 'lacivert-kiremit'), 'ege-kirmizi');
  for (const d of SUREK_DESENLERI)
    for (const r of desenRenkleri(d)) {
      const i = ikinciRenk(d, r);
      assert.notEqual(i, r);
      assert.ok(surekVarMi(d, i));
    }
  assert.equal(gecerliRenk('v3', 'lacivert-mercan'), 'lacivert-kiremit');
  assert.equal(gecerliRenk('e9', 'lacivert-mercan'), 'lacivert-mercan');
});

test('desen ve renk yazıları iki dilde var', () => {
  for (const k of [...SUREK_DESENLERI.map((d) => `ozel.desen.${d}`), ...SUREK_RENKLERI.map((r) => `ozel.renk.${r}`)]) {
    assert.ok(k in tr, k);
    assert.ok(k in en, k);
  }
});
