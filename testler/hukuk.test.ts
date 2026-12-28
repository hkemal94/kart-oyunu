// Hukuki taslak sayfaların testleri (çıkışa hazırlık, 8 Aralık 2026). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import tr from '../src/metinler/tr.json' with { type: 'json' };
import en from '../src/metinler/en.json' with { type: 'json' };
import pt from '../src/metinler/pt.json' with { type: 'json' };
import { bolumler, HUKUKI_SAYFALAR, LISANSLAR, sayfaBasligi, webAdresi } from '../src/hukuk/metinler.ts';
import { hukukiSayfaHtml } from '../src/hukuk/sayfa.ts';
import type { Dil } from '../src/metinler/index.ts';

const sozluk = (d: Record<string, string>) => d;

test('her hukuki sayfanın bütün yazıları üç dilde var', () => {
  for (const s of HUKUKI_SAYFALAR) {
    for (const k of [sayfaBasligi(s), ...bolumler(s).flatMap((b) => [b.b, b.m])]) {
      assert.ok(sozluk(tr)[k], `tr: ${k}`);
      assert.ok(sozluk(en)[k], `en: ${k}`);
      assert.ok(sozluk(pt)[k], `pt: ${k}`);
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

test('kapalı test notu gizlilik ve KVKK metninin başında, iki dilde (Kemal, 24 Aralık 2026)', () => {
  assert.equal(tr['hukuk.kapaliTest'], 'Kapalı test sürümünde reklam yoktur; reklam bölümleri reklamlı sürümle geçerli olur.');
  for (const s of HUKUKI_SAYFALAR) {
    const html = hukukiSayfaHtml(s);
    for (const d of [tr, en]) {
      const yer = html.indexOf(d['hukuk.kapaliTest']);
      if (s === 'kosullar') assert.equal(yer, -1);
      else assert.ok(yer > 0 && yer < html.indexOf(sozluk(d)[`hukuk.${s}.1.b`], html.indexOf(d['hukuk.sonGuncelleme'])), s);
    }
  }
});

test('veri sorumlusu ve destek e-postası yalnız Kemal\'in verdiği (8 ve 14 Aralık 2026)', () => {
  // Veri sorumlusu: H. Kemal Gündoğdu (Kems Company) · contact@kems.company (Kemal, 14 Aralık 2026)
  assert.equal(tr['hukuk.kvkk.1.m'], 'H. Kemal Gündoğdu (Kems Company) · contact@kems.company');
  assert.equal(en['hukuk.kvkk.1.m'], tr['hukuk.kvkk.1.m']);
  assert.equal(pt['hukuk.kvkk.1.m'], tr['hukuk.kvkk.1.m']);
  assert.equal(tr['hakkinda.destekAdres'], en['hakkinda.destekAdres']);
  const adresler = (m: Record<string, string>) => new Set(JSON.stringify(m).match(/[a-z0-9._-]+@[a-z0-9-]+\.[a-z]+/gi) ?? []);
  assert.deepEqual([...adresler(tr)], [tr['hakkinda.destekAdres']]);
  assert.deepEqual([...adresler(en)], [tr['hakkinda.destekAdres']]);
  assert.deepEqual([...adresler(pt)], [tr['hakkinda.destekAdres']]);
});

test('hukuki metinlerde yarım bırakılmış cümle yok; hukukçuya sorulacaklar docs/hukuki-kontrol.md\'de (24 Aralık 2026)', () => {
  for (const [dil, d] of [['tr', tr], ['en', en], ['pt', pt]] as const)
    for (const [k, y] of Object.entries(d))
      if (k.startsWith('hukuk.')) assert.doesNotMatch(y, /belirlenmedi|yazılacak|eklenecek|not been determined|will be added|a definir|será adicionad/i, `${dil}: ${k}`);
  // Reklamsız test sürümünde olmayan bir veri işleme anlatılmaz
  for (const k of ['hukuk.gizlilik.9.m', 'hukuk.kvkk.4.m', 'hukuk.kvkk.5.m']) {
    assert.match(sozluk(tr)[k], /Kapalı test sürümünde reklam yoktur/, k);
    assert.match(sozluk(en)[k], /closed test version has no ads/, k);
    assert.match(sozluk(pt)[k], /versão de teste fechado não tem anúncios/, k);
  }
});

test('"Web adresinde aç" https ve beklenen sayfa; gizlilik ve KVKK kems.company\'de (Kemal, 25 Aralık 2026)', () => {
  const tur = 'https://kems.company/cards-club/gizlilik/';
  const ing = 'https://kems.company/en/cards-club/privacy/';
  // Portekizcede (ve sitede kendi sayfası olmayan her dilde) İngilizce sayfa açılır
  for (const [dil, sayfa] of [['tr', tur], ['en', ing], ['pt', ing]] as [string, string][]) {
    const d = dil as Dil;
    assert.equal(webAdresi('gizlilik', d), sayfa);
    assert.equal(webAdresi('kvkk', d), `${sayfa}#kvkk`);
    assert.equal(webAdresi('kosullar', d), 'https://hkemal94.github.io/kart-oyunu/kosullar.html');
    for (const s of HUKUKI_SAYFALAR) assert.equal(new URL(webAdresi(s, d)).protocol, 'https:');
  }
});
