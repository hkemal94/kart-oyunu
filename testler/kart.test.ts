// Kart simgesi ve deneme eli testleri (30 Kasım 2026). 16 Kasım'da "?deneme=klasik-kazan"
// elinde kupa papazının yerinde maça göründüğü şüphesi vardı; bakıldı, hata yok: temel yığınlar
// soldan maça, kupa, karo, sinek; kupa yığını kızda durur, kupa papazı 1. sütunda. Bu testler
// takım ile simge eşlemesinin ve deneme elinin böyle kalmasını korur. Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KIRMIZI_TAKIMLAR, TAKIM_SIMGESI } from '../src/kart/kart.ts';
import { TEMEL_TAKIMLARI } from '../src/kart/klondike.ts';
import { klondikeDenemesi } from '../src/kart/deneme.ts';

test('her takımın kendi simgesi ve rengi var', () => {
  assert.deepEqual(TAKIM_SIMGESI, { maca: '♠', kupa: '♥', karo: '♦', sinek: '♣' });
  assert.deepEqual([...KIRMIZI_TAKIMLAR].sort(), ['karo', 'kupa']);
});

test('klasik-kazan: kupa papazı 1. sütunda, kupa yığını kızda, öbür yığınlar papazda', () => {
  const { masa } = klondikeDenemesi('klasik-kazan');
  assert.deepEqual(TEMEL_TAKIMLARI, ['maca', 'kupa', 'karo', 'sinek']);
  masa.temeller.forEach((yigin, no) => {
    const takim = TEMEL_TAKIMLARI[no];
    assert.ok(yigin.every((k) => k.takim === takim && k.id === `${takim}-${k.deger}`));
    assert.equal(yigin[yigin.length - 1].deger, takim === 'kupa' ? 12 : 13);
  });
  assert.deepEqual(masa.sutunlar[0], [{ id: 'kupa-13', takim: 'kupa', deger: 13, acik: true }]);
  const kimlikler = [...masa.temeller.flat(), ...masa.sutunlar.flat()].map((k) => k.id);
  assert.equal(kimlikler.length, 52);
  assert.equal(new Set(kimlikler).size, 52);
});
