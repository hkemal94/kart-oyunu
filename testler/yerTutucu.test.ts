// Yer tutucu denetimi (1 Aralık 2026): ekranda "[YER TUTUCU: …]" yazısı kalmasın.
// Derleme yalnız uyarır; bu test üç dil dosyasının bugün temiz olduğunu korur. Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import tr from '../src/metinler/tr.json' with { type: 'json' };
import en from '../src/metinler/en.json' with { type: 'json' };
import pt from '../src/metinler/pt.json' with { type: 'json' };
import { yerTutucuAnahtarlari } from '../src/metinler/yerTutucu.ts';

test('yer tutucu bulunur', () => {
  assert.deepEqual(yerTutucuAnahtarlari({ a: 'Tamam', b: '[YER TUTUCU: x]', c: '[PLACEHOLDER: y]' }), ['b', 'c']);
});

test('tr.json, en.json ve pt.json ekranda yer tutucu göstermez', () => {
  assert.deepEqual(yerTutucuAnahtarlari(tr), []);
  assert.deepEqual(yerTutucuAnahtarlari(en), []);
  assert.deepEqual(yerTutucuAnahtarlari(pt), []);
});
