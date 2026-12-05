// Spider'da otomatik çöz (Kemal, 5 Aralık 2026; belge 1.3, soru 16) testleri. Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Kart, Takim } from '../src/kart/kart.ts';
import { karistir, kazandiMi, spiderDagit, spiderKartlari, type SpiderMasasi } from '../src/kart/spider.ts';
import { cozumAranirMi, cozumuOyna, spiderCozumu } from '../src/kart/spiderCoz.ts';

let sayac = 0;
const k = (takim: Takim, deger: number, acik = true): Kart => ({ id: `t${sayac++}-${takim}-${deger}`, takim, deger, acik });
const masa = (sutunlar: Kart[][], kalanDizi: number): SpiderMasasi => {
  const tam = [...sutunlar];
  while (tam.length < 10) tam.push([]);
  return { sutunlar: tam, deste: [], tamamlanan: Array(8 - kalanDizi).fill('maca'), hamle: 40 };
};
const sabitRastgele = (tohum: number) => () => ((tohum = (tohum * 1103515245 + 12345) % 2147483648) / 2147483648);

// Çözümü baştan sona oynar, son masanın kazanılmış el olduğunu ve her adımın bir hamle olduğunu denetler
function kazandirirMi(m: SpiderMasasi): boolean {
  const cozum = spiderCozumu(m, 5000, Infinity);
  assert.ok(cozum, 'çözüm bulunmalıydı');
  const adimlar = cozumuOyna(m, cozum);
  assert.ok(adimlar, 'çözümün her adımı kurala uymalı');
  const son = adimlar[adimlar.length - 1];
  assert.equal(son.hamle, m.hamle + cozum.length);
  // Sondan önceki hiçbir adımda el bitmez; son adımda biter
  assert.ok(adimlar.slice(0, -1).every((a) => !kazandiMi(a)));
  return kazandiMi(son);
}

test('Otomatik çöz (Spider): bulunan çözüm oynanınca el kazanılır (elle kurulmuş masa)', () => {
  // İki dizi kaldı (maça, kupa); kartlar karışık ama hepsi açık, deste boş, iki sütun boş
  const m = masa(
    [
      [k('maca', 13), k('kupa', 12), k('maca', 11)],
      [k('kupa', 13), k('maca', 12), k('kupa', 11), k('maca', 10)],
      [k('kupa', 10), k('maca', 9), k('kupa', 8)],
      [k('maca', 8), k('kupa', 7), k('maca', 6), k('kupa', 5)],
      [k('kupa', 9), k('maca', 7)],
      [k('kupa', 6), k('maca', 5), k('kupa', 4), k('maca', 3)],
      [k('maca', 4), k('kupa', 3), k('maca', 2), k('kupa', 1)],
      [k('kupa', 2), k('maca', 1)],
    ],
    2,
  );
  assert.equal(cozumAranirMi(m), true);
  assert.equal(kazandirirMi(m), true);
});

test('Otomatik çöz (Spider): rastgele açık masalarda bulunan her çözüm kazandırır', () => {
  const r = sabitRastgele(2026);
  let bulunan = 0;
  for (const renk of [1, 2, 4] as const) {
    for (let n = 0; n < 40; n++) {
      const kalan = 2 + (n % 3); // 2-4 dizi
      const kartlar = karistir(spiderKartlari(renk).slice(0, kalan * 13), r).map((x) => ({ ...x, acik: true }));
      const sutunlar: Kart[][] = Array.from({ length: 10 }, () => []);
      kartlar.forEach((x) => sutunlar[Math.floor(r() * 10)].push(x));
      const m = masa(sutunlar, kalan);
      const cozum = spiderCozumu(m, 5000, Infinity);
      if (!cozum) continue;
      bulunan++;
      assert.equal(kazandirirMi(m), true);
    }
  }
  assert.ok(bulunan >= 100, `en az 100 masada çözüm bulunmalı (bulunan ${bulunan})`);
});

test('Otomatik çöz (Spider): çözümü olmayan masada düğme çıkmaz', () => {
  // Sekiz dizi (104 kart, tek renk; hiç dizi kalkmamış). Her sütun küçükten büyüğe dizili; sekiz sütunun üstünde papaz, iki
  // sütunun üstünde 5. Hiçbir kart hiçbir yere gidemez (6 yok, boş sütun yok): el kilitli.
  const sutunlar: Kart[][] = Array.from({ length: 10 }, () => []);
  sutunlar[8] = [1, 2, 3, 4, 5].map((d) => k('maca', d));
  sutunlar[9] = [1, 2, 3, 4, 5].map((d) => k('maca', d));
  const kalan: number[] = [];
  for (let d = 1; d <= 12; d++) for (let i = 0; i < (d <= 5 ? 6 : 8); i++) kalan.push(d);
  kalan.forEach((d, i) => sutunlar[i % 8].push(k('maca', d)));
  sutunlar.slice(0, 8).forEach((s) => s.sort((a, b) => a.deger - b.deger).push(k('maca', 13)));
  const m = masa(sutunlar, 8);
  assert.equal(m.sutunlar.flat().length, 104);
  assert.equal(cozumAranirMi(m), true);
  assert.equal(spiderCozumu(m, 5000, Infinity), null);
});

test('Otomatik çöz (Spider): arama sınırı dolunca çözüm yok sayılır (düğme çıkmaz)', () => {
  const m = masa(
    [
      [k('maca', 13), k('kupa', 12), k('maca', 11)],
      [k('kupa', 13), k('maca', 12), k('kupa', 11), k('maca', 10)],
      [k('kupa', 10), k('maca', 9), k('kupa', 8)],
      [k('maca', 8), k('kupa', 7), k('maca', 6), k('kupa', 5)],
      [k('kupa', 9), k('maca', 7)],
      [k('kupa', 6), k('maca', 5), k('kupa', 4), k('maca', 3)],
      [k('maca', 4), k('kupa', 3), k('maca', 2), k('kupa', 1)],
      [k('kupa', 2), k('maca', 1)],
    ],
    2,
  );
  assert.equal(spiderCozumu(m, 1, Infinity), null);
});

test('Otomatik çöz (Spider): deste doluyken, kapalı kart varken ya da el bitmişken aranmaz', () => {
  const yeni = spiderDagit(2, sabitRastgele(5));
  assert.equal(cozumAranirMi(yeni), false); // deste dolu, kapalı kartlar var
  assert.equal(spiderCozumu(yeni), null);
  const kapali = masa([[k('maca', 13, false), k('maca', 12)]], 1);
  assert.equal(cozumAranirMi(kapali), false);
  const bitmis = masa([], 0);
  assert.equal(cozumAranirMi(bitmis), false);
});

test('Otomatik çöz: deneme elleri (?deneme=coz, ?deneme=klasik-coz1) çözülür', async () => {
  const { denemeMasasi, klondikeDenemesi } = await import('../src/kart/deneme.ts');
  const { masa: m } = denemeMasasi('coz');
  assert.equal(kazandirirMi(m), true);
  const klondike = await import('../src/kart/klondike.ts');
  const { masa: k1 } = klondikeDenemesi('klasik-coz1');
  assert.ok(k1.deste.length > 0 && k1.acilan.length > 0);
  assert.equal(klondike.bitirilebilirMi(k1), true);
  const adimlar = klondike.bitirmeAdimlari(k1);
  assert.equal(klondike.kazandiMi(adimlar[adimlar.length - 1]), true);
});
