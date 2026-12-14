// Gizli deneme anahtarının testleri (Kemal, 5 Aralık 2026; iki aşamalı giriş 13 Aralık 2026). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DENEME_KODU, denemeAcikMi, denemeAyarla, denemeKoduDene, denemeKoduDogruMu } from '../src/oyun/deneme.ts';
import type { Depo } from '../src/oyun/oyuncuAyarlari.ts';
import kkmAyarlari from '../src/oyun/ayarlar.json' with { type: 'json' };

const bellek = (): Depo => {
  const veri = new Map<string, string>();
  return { getItem: (k) => veri.get(k) ?? null, setItem: (k, v) => void veri.set(k, v) };
};

test('kod tek yerde (src/oyun/deneme.ts); ayar dosyasında deneme bölümü yok', () => {
  assert.equal(DENEME_KODU, 'komuta');
  assert.equal('deneme' in kkmAyarlari.bolumler, false);
});

test('büyük-küçük harf ve kenar boşluğu önemsiz; başka kod tutmaz', () => {
  assert.equal(denemeKoduDogruMu('komuta'), true);
  assert.equal(denemeKoduDogruMu('  KOMUTA '), true);
  assert.equal(denemeKoduDogruMu('Komuta'), true);
  assert.equal(denemeKoduDogruMu('4815'), false);
  assert.equal(denemeKoduDogruMu(''), false);
  assert.equal(denemeKoduDogruMu('komut'), false);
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
