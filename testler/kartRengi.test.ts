// Kartın rengi ve sahnelerdeki kart (Kemal, 30 Aralık 2026): desteler iki renkli, kupa ve karo kırmızı, maça ve sinek
// mavi tonu olmayan gerçek siyah; kart her yerde masada oynanan kartın aynısı (sahneler tarz, renk ya da arka sabitlemez).
// Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { VARSAYILAN_AYARLAR } from '../src/oyun/oyuncuAyarlari.ts';

const oku = (yol: string) => readFileSync(new URL(`../src/${yol}`, import.meta.url), 'utf8');
const css = oku('stil.css').replace(/\/\*[\s\S]*?\*\//g, '');
const degisken = (ad: string) => new RegExp(`${ad}:\\s*([^;]+);`).exec(css)?.[1].trim() ?? '';
const kural = (secici: string) => new RegExp(`(?:^|\\n)${secici.replace(/\./g, '\\.')}\\s*\\{([^}]*)\\}`).exec(css)?.[1].trim() ?? '';
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

test('varsayılan deste iki renkli', () => {
  assert.equal(VARSAYILAN_AYARLAR.dortRenk, false);
});

test('siyah takım gerçek siyah, kırmızı takım kırmızı', () => {
  assert.equal(kural('.kart.siyah'), 'color: var(--on-siyah);');
  assert.equal(kural('.kart.kirmizi'), 'color: var(--on-kirmizi);');
  const siyah = degisken('--on-siyah');
  assert.match(siyah, /^#[0-9a-f]{6}$/i);
  const [r, g, b] = rgb(siyah);
  assert.ok(r === g && g === b, `siyahta renk tonu var: ${siyah}`); // mavi ya da yeşil tonu yok
  assert.ok(r <= 0x22, `siyah yeterince koyu değil: ${siyah}`);
  assert.notEqual(siyah.toLowerCase(), degisken('--lacivert').toLowerCase());
  const [kr, kg, kb] = rgb(degisken('--on-kirmizi'));
  assert.ok(kr > 180 && kg < 80 && kb < 90, 'kırmızı takım kırmızı değil');
});

test('resimli kartlarda maça ve sinek işareti siyah, kupa ve karo kırmızı', () => {
  const klasor = new URL('../src/assets/kennard/', import.meta.url);
  const dosyalar = readdirSync(klasor).filter((d) => d.endsWith('.svg'));
  assert.equal(dosyalar.length, 12);
  for (const d of dosyalar) {
    const isaret = /<symbol id="S[SHDC][JQK]".*?fill="(#[0-9A-Fa-f]{6})"><\/path><\/symbol>/s.exec(readFileSync(new URL(d, klasor), 'utf8'))?.[1];
    const beklenen = 'SC'.includes(d[1]) ? degisken('--on-siyah') : degisken('--on-kirmizi');
    assert.equal(isaret?.toLowerCase(), beklenen.toLowerCase(), d);
  }
});

test('tanıtım yerleri: tarz ve arka oyuncunun seçtiği, renk hep kırmızı ve siyah', () => {
  // Yelpaze kartın tarzını ve arkasını sabitlemez; yalnız iki rengi zorlar (oyuncu "Dört renkli"yi açsa da)
  const yelpaze = oku('ekranlar/Yelpaze.tsx');
  assert.doesNotMatch(yelpaze, /\b(on|arka)\s*[=:?]/, 'Yelpaze kart tarzı ya da arkası alıyor ya da veriyor');
  assert.doesNotMatch(yelpaze, /dortRenk\s*[:?]/, 'Yelpaze dört renk seçeneği alıyor');
  assert.match(yelpaze, /<KartYuzu[\s\S]*?dortRenk=\{false\}[\s\S]*?\/>/, 'Yelpaze iki rengi zorlamıyor');
  // Ekranlarda doğrudan çizilen kart: tarz verilmez; masa dışında renk iki renge sabittir. İstisnalar: Deste sayfasının
  // seçenek önizlemeleri (Ozellestirme.tsx), kazanılacak arkayı gösteren kulüp etkinliği (Etkinlik.tsx) ve masalar.
  // Kazanma canlandırması masanın üstünde, masanın kartlarıyla oynar: bugünkü gibi masadaki ayarı izler (davranışı değişmedi).
  const masa = ['Masa.tsx', 'KlondikeMasa.tsx', 'masaOrtak.tsx', 'KazanmaHareketi.tsx'];
  const istisna = ['Ozellestirme.tsx', 'Etkinlik.tsx'];
  for (const d of readdirSync(new URL('../src/ekranlar/', import.meta.url)).filter((x) => x.endsWith('.tsx') && !istisna.includes(x))) {
    for (const k of oku(`ekranlar/${d}`).match(/<KartYuzu[\s\S]*?\/>/g) ?? []) {
      assert.doesNotMatch(k, /\s(on|arka)=/, `${d}: kartın tarzı ya da arkası sabit`);
      if (masa.includes(d)) assert.doesNotMatch(k, /\sdortRenk=/, `${d}: masada renk ayarı ezilmiş`);
      else assert.match(k, /\sdortRenk=\{false\}/, `${d}: tanıtım yerinde kart iki renge sabit değil`);
    }
  }
});
