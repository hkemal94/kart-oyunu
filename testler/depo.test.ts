import test from 'node:test';
import assert from 'node:assert/strict';
import { depoyuHazirla } from '../src/oyun/depo.ts';
import { ayarlariOku, ayarlariYaz, VARSAYILAN_AYARLAR } from '../src/oyun/oyuncuAyarlari.ts';

const yasakli = () =>
  Object.defineProperty({} as { localStorage: Storage }, 'localStorage', {
    configurable: true,
    get() {
      throw new Error('Access is denied');
    },
  });

test('saklama yasaksa ya da hiç yoksa bellek deposu konur, oyun okuyup yazabilir', () => {
  for (const p of [yasakli(), { localStorage: null } as unknown as { localStorage: Storage }]) {
    depoyuHazirla(p);
    assert.equal(p.localStorage.getItem('yok'), null);
    ayarlariYaz(p.localStorage, { ...VARSAYILAN_AYARLAR, solEl: true });
    assert.equal(ayarlariOku(p.localStorage).solEl, true);
  }
});

test('çalışan depoya dokunulmaz', () => {
  const depo = { getItem: () => 'x' };
  const p = { localStorage: depo };
  depoyuHazirla(p);
  assert.equal(p.localStorage, depo);
});
