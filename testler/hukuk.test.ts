// Hukuki taslak sayfaların testleri (çıkışa hazırlık, 8 Aralık 2026). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import tr from '../src/metinler/tr.json' with { type: 'json' };
import en from '../src/metinler/en.json' with { type: 'json' };
import { bolumler, HUKUKI_SAYFALAR, LISANSLAR, sayfaBasligi } from '../src/hukuk/metinler.ts';
import { hukukiSayfaHtml } from '../src/hukuk/sayfa.ts';

const sozluk = (d: Record<string, string>) => d;

test('her hukuki sayfanın bütün yazıları iki dilde var', () => {
  for (const s of HUKUKI_SAYFALAR) {
    for (const k of [sayfaBasligi(s), ...bolumler(s).flatMap((b) => [b.b, b.m])]) {
      assert.ok(sozluk(tr)[k], `tr: ${k}`);
      assert.ok(sozluk(en)[k], `en: ${k}`);
    }
    // Fazladan bölüm kalmasın (sayı değişince ikisi birlikte değişir)
    assert.equal(sozluk(tr)[`hukuk.${s}.${bolumler(s).length + 1}.b`], undefined);
  }
  for (const { b, m } of LISANSLAR) for (const k of [b, m]) assert.ok(sozluk(tr)[k] && sozluk(en)[k], k);
});

test('public/ altındaki herkese açık sayfalar güncel (değiştiyse: npm run hukuk)', () => {
  for (const s of HUKUKI_SAYFALAR) {
    const dosya = readFileSync(new URL(`../public/${s}.html`, import.meta.url), 'utf8');
    assert.equal(dosya, hukukiSayfaHtml(s), `public/${s}.html eski`);
    assert.ok(dosya.includes(tr['hukuk.taslak']) && dosya.includes(en['hukuk.taslak']));
  }
});

test('veri sorumlusu uydurulmadı; destek e-postası yalnız Kemal\'in verdiği adres (8 Aralık 2026)', () => {
  assert.match(tr['hukuk.kvkk.1.m'], /^\[Kemal: /);
  assert.equal(tr['hakkinda.destekAdres'], en['hakkinda.destekAdres']);
  const adresler = (m: Record<string, string>) => new Set(JSON.stringify(m).match(/[a-z0-9._-]+@[a-z0-9-]+\.[a-z]+/gi) ?? []);
  assert.deepEqual([...adresler(tr)], [tr['hakkinda.destekAdres']]);
  assert.deepEqual([...adresler(en)], [tr['hakkinda.destekAdres']]);
});
