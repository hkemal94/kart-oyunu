// Gizli deneme anahtarının testleri (Kemal, 5 Aralık 2026). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DENEME_KODU, denemeAcikMi, denemeAyarla, denemeKoduDene, dokunusSayaci, GEREKEN_DOKUNUS } from '../src/oyun/deneme.ts';
import type { Depo } from '../src/oyun/oyuncuAyarlari.ts';
import kkmAyarlari from '../src/oyun/ayarlar.json' with { type: 'json' };

const bellek = (): Depo => {
  const veri = new Map<string, string>();
  return { getItem: (k) => veri.get(k) ?? null, setItem: (k, v) => void veri.set(k, v) };
};

test('kod ayar dosyasından gelir, 4 hanedir', () => {
  assert.equal(DENEME_KODU, String(kkmAyarlari.bolumler.deneme.ayarlar.kod.deger));
  assert.match(DENEME_KODU, /^\d{4}$/);
});

test('yanlış kod açmaz, doğru kod açar ve telefonda hatırlanır; Kapat kapatır', () => {
  const depo = bellek();
  assert.equal(denemeAcikMi(depo), false);
  assert.equal(denemeKoduDene(depo, '0000'), false);
  assert.equal(denemeAcikMi(depo), false);
  assert.equal(denemeKoduDene(depo, ` ${DENEME_KODU} `), true);
  assert.equal(denemeAcikMi(depo), true);
  denemeAyarla(depo, false);
  assert.equal(denemeAcikMi(depo), false);
});

test('pencere yalnız 7 art arda dokunuşta açılır; ara uzarsa sayaç baştan başlar', () => {
  const dokun = dokunusSayaci();
  let t = 0;
  for (let i = 1; i < GEREKEN_DOKUNUS; i++) assert.equal(dokun((t += 300)), false);
  assert.equal(dokun((t += 300)), true);
  const dokun2 = dokunusSayaci();
  t = 0;
  for (let i = 1; i < GEREKEN_DOKUNUS; i++) dokun2((t += 300));
  assert.equal(dokun2((t += 5000)), false); // uzun ara: yeniden 1
});
