// Kenar payı (Kemal, 30 Aralık 2026): paylar stil.css'te tek yerde tanımlıdır ve ekranların dış payı bunlardan gelir.
// Ekrandaki ölçüm araclar/kenar-olcumu.cjs'te (tarayıcı denetiminin son adımı); burada yalnız tanımın yeri ve değeri korunur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/stil.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const tanim = (ad: string) => [...css.matchAll(new RegExp(`${ad}:\\s*([^;]+);`, 'g'))].map((m) => m[1].trim());
const kural = (secici: string) => [...css.matchAll(new RegExp(`(?:^|\\n)${secici.replace(/[.]/g, '\\.')} \\{([^}]*)\\}`, 'g'))].map((m) => m[1]);

test('kenar payları tek yerde ve en az kural kadar: sayfa 16, masa 12, dikey 12', () => {
  assert.deepEqual(tanim('--kenar-sayfa'), ['16px']);
  assert.deepEqual(tanim('--kenar-masa'), ['12px']);
  assert.deepEqual(tanim('--kenar-dikey'), ['12px']);
  // Hazır toplamlar telefonun çubuk ve çentik payını ekler
  for (const [ad, pay, yon] of [['--pay-ust', '--kenar-dikey', 'top'], ['--pay-alt', '--kenar-dikey', 'bottom'], ['--pay-sol', '--kenar-sayfa', 'left'], ['--pay-sag', '--kenar-sayfa', 'right'], ['--pay-sol-masa', '--kenar-masa', 'left'], ['--pay-sag-masa', '--kenar-masa', 'right']]) {
    assert.deepEqual(tanim(ad), [`calc(var(${pay}) + env(safe-area-inset-${yon}))`], ad);
  }
});

test('sayfa, sahne ve masa dış payını ortak değişkenlerden alır; eski dar pay (--kenar) kalmadı', () => {
  const SAYFA = 'padding: var(--pay-ust) var(--pay-sag) var(--pay-alt) var(--pay-sol)';
  assert.ok(kural('.sayfa').some((k) => k.includes(SAYFA)), '.sayfa');
  assert.ok(kural('.sahne').some((k) => k.includes(SAYFA)), '.sahne');
  assert.ok(kural('.masa').at(-1)!.includes('padding: var(--pay-ust) var(--pay-sag-masa) var(--pay-alt) var(--pay-sol-masa)'), '.masa');
  assert.ok(!/var\(--kenar\)/.test(css), 'eski --kenar değişkeni hâlâ kullanılıyor');
});
