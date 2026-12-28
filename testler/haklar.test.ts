// Geri al ve ipucu cepleri (Kemal, 28 Aralık 2026: ikisi de toplam 3, elde yenilenmez). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import ayarlar from '../src/oyun/ayarlar.json' with { type: 'json' };
import { geriAlHarca, HAK_ANAHTARI, HAK_TURLERI, hakDinle, hakEkle, ipucuHarca, kalanHak, masaImzasi } from '../src/oyun/haklar.ts';
import { spiderDagit, tasi, ipuclari } from '../src/kart/spider.ts';
import { tohumluRastgele } from '../src/oyun/gunluk.ts';

const bellek = (ilk: Record<string, string> = {}) => {
  const v = new Map(Object.entries(ilk));
  return { v, getItem: (k: string) => v.get(k) ?? null, setItem: (k: string, d: string) => void v.set(k, d) };
};

test('başta ikisi de toplam 3; geri al 3 kez kullanılır, dördüncüsü yok', () => {
  assert.equal(ayarlar.bolumler.yardimcilar.ayarlar.geriAlHak.deger, 3);
  assert.equal(ayarlar.bolumler.yardimcilar.ayarlar.ipucuHak.deger, 3);
  const d = bellek();
  for (const t of HAK_TURLERI) assert.equal(kalanHak(d, t), 3);
  assert.deepEqual([1, 2, 3, 4].map(() => geriAlHarca(d)), [true, true, true, false]);
  assert.equal(kalanHak(d, 'geriAl'), 0);
  assert.equal(kalanHak(d, 'ipucu'), 3); // cepler ayrı
  // Yeni el ya da yeniden açılış yenilemez: aynı kayıttan okunur
  assert.equal(kalanHak(bellek(Object.fromEntries(d.v)), 'geriAl'), 0);
});

test('ipucu: her yeni masa bir hak; aynı masaya yeniden bakmak (kapatıp açınca da) hak harcamaz', () => {
  const d = bellek();
  const m = (n: number) => ({ sutunlar: [[n]], hamle: n });
  assert.ok(ipucuHarca(d, m(1)) && ipucuHarca(d, m(1)));
  assert.equal(kalanHak(d, 'ipucu'), 2);
  assert.ok(ipucuHarca(bellek(Object.fromEntries(d.v)), m(1)));
  assert.ok(ipucuHarca(d, { ...m(1), hamle: 9 })); // geri alınca hamle sayısı artar, diziliş aynı
  assert.equal(kalanHak(d, 'ipucu'), 2);
  assert.ok(ipucuHarca(d, m(2)) && ipucuHarca(d, m(3)));
  assert.equal(ipucuHarca(d, m(4)), false);
  assert.ok(ipucuHarca(d, m(3))); // hak bitse de aynı masa açık kalır
  hakEkle(d, 'ipucu', 1);
  assert.ok(ipucuHarca(d, m(4)));
  assert.equal(kalanHak(d, 'ipucu'), 0);
});

test('masanın imzası gerçek hamlede değişir', () => {
  for (let i = 0; i < 50; i++) {
    const m = spiderDagit(2, tohumluRastgele(i));
    const h = ipuclari(m).find((x) => x.tur === 'tasi');
    if (h?.tur === 'tasi') assert.notEqual(masaImzasi(tasi(m, h.kaynak, h.sira, h.hedef)!), masaImzasi(m));
  }
});

test('hak eklemek: üst sınır yok, bozuk sayı eklenmez, ekrana haber gider', () => {
  const d = bellek();
  let haber = 0;
  const birak = hakDinle(() => haber++);
  hakEkle(d, 'geriAl', 3);
  assert.equal(kalanHak(d, 'geriAl'), 6);
  for (const n of [0, -1, 1.5, NaN]) hakEkle(d, 'geriAl', n);
  assert.equal(kalanHak(d, 'geriAl'), 6);
  assert.equal(haber, 1);
  birak();
  geriAlHarca(d);
  assert.equal(haber, 1);
});

test('bozuk kayıt baştaki haklara döner; saklama kapalıysa oyun durmaz', () => {
  for (const x of ['{bozuk', '{"kalan":-2}', '{"kalan":"5"}', 'null', '[]']) assert.equal(kalanHak(bellek({ [HAK_ANAHTARI.ipucu]: x }), 'ipucu'), 3, x);
  const kapali = { getItem: (): string | null => { throw new Error('kapalı'); }, setItem: () => { throw new Error('kapalı'); } };
  assert.ok(geriAlHarca(kapali) && ipucuHarca(kapali, {}));
});
