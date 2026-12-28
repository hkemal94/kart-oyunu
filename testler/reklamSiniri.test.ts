// Ödüllü reklamın sınırları (Kemal onaylı, 28 Aralık 2026). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { odulSay, REKLAM_ANAHTARI, SINIRLAR, sinirDurumu } from '../src/reklam/sinir.ts';

const bellek = (ilk?: string) => {
  const v = new Map<string, string>(ilk ? [[REKLAM_ANAHTARI, ilk]] : []);
  return { v, getItem: (k: string) => v.get(k) ?? null, setItem: (k: string, d: string) => void v.set(k, d) };
};
const DK = 60_000;
const AN = new Date(2027, 0, 5, 12, 0).getTime();

test('sayılar: bir reklam 1 hak, günde 5; ipucu arası 5 dakika, geri al beklemesiz', () => {
  assert.deepEqual(SINIRLAR, { geriAl: { hak: 1, gunde: 5, aradaDk: 0 }, ipucu: { hak: 1, gunde: 5, aradaDk: 5 } });
});

test('ipucu: 5 dakika bekler, kalan dakika yukarı yuvarlanır; geri al beklemez', () => {
  const d = bellek();
  assert.deepEqual(sinirDurumu(d, 'ipucu', AN), { durum: 'uygun' });
  odulSay(d, 'ipucu', AN);
  odulSay(d, 'geriAl', AN);
  assert.deepEqual(sinirDurumu(d, 'ipucu', AN), { durum: 'bekle', dk: 5 });
  assert.deepEqual(sinirDurumu(d, 'ipucu', AN + 4 * DK + 1), { durum: 'bekle', dk: 1 });
  assert.deepEqual(sinirDurumu(d, 'ipucu', AN + 5 * DK), { durum: 'uygun' });
  assert.deepEqual(sinirDurumu(d, 'geriAl', AN), { durum: 'uygun' });
});

test('günde en çok 5, tür başına ayrı; gece yarısı yenilenir', () => {
  const d = bellek();
  for (let i = 0; i < 5; i++) odulSay(d, 'geriAl', AN + i);
  assert.deepEqual(sinirDurumu(d, 'geriAl', AN + 10), { durum: 'doldu' });
  assert.deepEqual(sinirDurumu(d, 'ipucu', AN + 10), { durum: 'uygun' });
  assert.deepEqual(sinirDurumu(d, 'geriAl', new Date(2027, 0, 5, 23, 59).getTime()), { durum: 'doldu' });
  assert.deepEqual(sinirDurumu(d, 'geriAl', new Date(2027, 0, 6, 0, 0).getTime()), { durum: 'uygun' });
});

test('tarihi geri alıp yerine getirmek günün sayısını sıfırlamaz', () => {
  const d = bellek();
  for (let i = 0; i < 5; i++) odulSay(d, 'geriAl', AN);
  assert.equal(sinirDurumu(d, 'geriAl', AN - 24 * 60 * DK).durum, 'doldu');
  assert.equal(sinirDurumu(d, 'geriAl', AN + DK).durum, 'doldu');
  assert.equal(sinirDurumu(d, 'geriAl', AN + 24 * 60 * DK).durum, 'uygun');
});

test('saat geri alınınca bekleme takılmaz, en çok 5 dakika sürer', () => {
  const d = bellek();
  odulSay(d, 'ipucu', AN);
  const geri = AN - 3 * 60 * DK;
  assert.deepEqual(sinirDurumu(d, 'ipucu', geri), { durum: 'bekle', dk: 5 });
  assert.deepEqual(sinirDurumu(d, 'ipucu', geri + 5 * DK), { durum: 'uygun' });
});

test('bozuk kayıt oyunu durdurmaz', () => {
  for (const x of ['{', 'null', '[]', '{"gun":"2027-01-05","sayi":"x","son":{"ipucu":"dün"},"ileri":null}']) assert.deepEqual(sinirDurumu(bellek(x), 'ipucu', AN), { durum: 'uygun' }, x);
});
