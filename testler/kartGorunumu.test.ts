// Kartın ön yüzü ve renk geçişli arkaların testleri (8 Aralık 2026, Kemal'in telefon turu notları 6 ve 7).
// Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { DEGER_YOLU, resimliMi, simgeDizilimi, TAKIM_YOLU } from '../src/kart/kartOnu.ts';
import { GECIS_ARKALARI, GECIS_IDLERI, gecisArkasiMi } from '../src/oyun/kartArkalari.ts';
import { arkaSvg } from '../src/kart/arkaCizimi.ts';
import { DESTELER } from '../src/oyun/oyuncuAyarlari.ts';
import { ETKINLIKLER, etkinlikSirasi } from '../src/oyun/etkinlik.ts';
import tr from '../src/metinler/tr.json' with { type: 'json' };
import en from '../src/metinler/en.json' with { type: 'json' };

test('sayı kartında değer kadar simge, hepsi gövdenin içinde ve dik', () => {
  for (let d = 2; d <= 10; d++) {
    const l = simgeDizilimi(d);
    assert.equal(l.length, d, `${d}`);
    for (const y of l) {
      assert.ok(y.x >= 0 && y.x <= 1 && y.y >= 0 && y.y <= 1, `${d}`);
    }
    // Aynı yere iki simge konmaz
    assert.equal(new Set(l.map((y) => `${y.x}/${y.y}`)).size, d);
  }
  assert.deepEqual(simgeDizilimi(1), []);
  assert.deepEqual([10, 11, 12, 13, 1].map(resimliMi), [false, true, true, true, false]);
});

test('dört takımın da çizimi var', () => {
  for (const t of ['maca', 'kupa', 'karo', 'sinek'] as const) assert.match(TAKIM_YOLU[t], /^M[0-9.\s\-A-Za-z]+Z$/);
});

test('Kennard destesi (8 Aralık 2026): 13 değerin köşe çizimi, 12 resimli kart, renkler yalnız markadan', () => {
  for (let d = 1; d <= 13; d++) assert.match(DEGER_YOLU[d], /^M[0-9.\s\-A-Za-z]+$/, `${d}`);
  const klasor = new URL('../src/assets/kennard/', import.meta.url);
  const dosyalar = readdirSync(klasor).filter((f) => f.endsWith('.svg')).sort();
  const beklenen = ['J', 'Q', 'K'].flatMap((d) => ['S', 'H', 'D', 'C'].map((t) => `${d}${t}.svg`)).sort();
  assert.deepEqual(dosyalar, beklenen);
  // GEÇİCİ resimler: lacivert, koyu kiremit, krem, bal ve açık lacivert dışında renk yok; yazı ve dış bağlantı yok
  // #111111: maça ve sinek resimlerindeki takım işareti gerçek siyah (Kemal, 30 Aralık 2026; önce lacivertti)
  const izinli = new Set(['#0E1C4F', '#D3263A', '#F3EFE8', '#E8B44A', '#2C3C72', '#111111', 'none']);
  for (const f of dosyalar) {
    const s = readFileSync(new URL(f, klasor), 'utf8');
    for (const [, r] of s.matchAll(/(?:fill|stroke)="([^"]*)"/g)) assert.ok(izinli.has(r), `${f}: ${r}`);
    assert.ok(!/<text|https?:\/\/(?!www\.w3\.org)/.test(s), f);
  }
});

test('Düz çizim karakterler (8 Aralık 2026, ajansın kendi çizimi): yalnız marka renkleri ve beyaz, yazı yok', () => {
  const s = readFileSync(new URL('../src/kart/duzKarakterler.tsx', import.meta.url), 'utf8');
  const izinli = new Set(['#0E1C4F', '#F26B6F', '#F3EFE8', '#E8B44A', '#FFFFFF']);
  for (const [r] of s.matchAll(/#[0-9A-Fa-f]{6}\b/g)) assert.ok(izinli.has(r.toUpperCase()), r);
  assert.ok(!/<text|<image|https?:/.test(s));
});

test('renk geçişli arkalar: 5–8 arka, sade deste de kalır, hepsinin iki dilde adı var', () => {
  assert.ok(GECIS_ARKALARI.length >= 5 && GECIS_ARKALARI.length <= 8);
  assert.deepEqual(DESTELER, [...GECIS_IDLERI, 'sade']);
  assert.ok(!(DESTELER as string[]).includes('surek'));
  for (const d of DESTELER) {
    assert.ok(`ayar.deste.${d}` in tr, `tr ${d}`);
    assert.ok(`ayar.deste.${d}` in en, `en ${d}`);
  }
  assert.ok(gecisArkasiMi('gecis-bej'));
  // 22 Aralık 2026'da kalkanlar
  assert.ok(!gecisArkasiMi('gecis-bal') && !gecisArkasiMi('gecis-gri'));
  assert.ok(!gecisArkasiMi('surek'));
});

test('arka çizimi: yazı ve resim yok, renkler geçerli, iki setin geçişi ters', () => {
  for (const a of GECIS_ARKALARI) {
    for (const r of [...a.renkler, a.cizgi]) assert.match(r, /^#[0-9a-f]{6}$/);
    const s1 = arkaSvg(a);
    const s2 = arkaSvg(a, true);
    assert.ok(!/<text|<image|href=/.test(s1), a.id);
    assert.notEqual(s1, s2);
    assert.ok(s1.includes(a.renkler[0]) && s1.includes(a.renkler[1]));
  }
});

test('kulüp etkinliği arkalarının görselleri (22 Aralık 2026): numara konusuyla tutar, dosya var ve küçük', () => {
  const kaynak = readFileSync(new URL('../src/kart/etkinlikArkalari.tsx', import.meta.url), 'utf8');
  const bagli = [...kaynak.matchAll(/^ {2}(\d+): etkinlikArka(\d+), \/\/ (\S+)$/gm)].map((e) => [Number(e[1]), Number(e[2]), e[3]] as const);
  assert.deepEqual(bagli.map((b) => b[0]), [1, 2, 8, 9, 10, 11, 12, 13, 18, 19]);
  // Oyuncunun sırasına giren her etkinliğin görseli bağlı, görseli olan her etkinlik sırada (1 Ocak 2027)
  assert.deepEqual([...etkinlikSirasi()].sort((a, b) => a - b), bagli.map((b) => b[0]));
  for (const [no, dosya, konu] of bagli) {
    assert.equal(no, dosya);
    assert.equal(ETKINLIKLER[no - 1].konu, konu);
    const boyut = readFileSync(new URL(`../src/assets/etkinlik-arka-${no}.webp`, import.meta.url)).length;
    assert.ok(boyut > 1000 && boyut < 100_000, `${no}: ${boyut}`);
  }
});
