import test from 'node:test';
import assert from 'node:assert/strict';
import { birakilabilirMi, cek, ipuclari, kazandiMi, klondikeDagit, tasi, TEMEL_TAKIMLARI, type CekmeSayisi, type Hedef, type KlondikeMasasi, type Yer } from '../src/kart/klondike.ts';
import { gelebilecekKartlar, hamleKalmadiMi, kilitDurumu, klondikeIpucu, turUzunlugu, type Yol } from '../src/kart/klondikeKilit.ts';
import { tohumluRastgele } from '../src/oyun/gunluk.ts';
import type { Kart } from '../src/kart/kart.ts';

// Kaç elde sınanır; geniş deneme: EL=5000 node --test testler/klondikeKilit.test.ts
const EL = Number(process.env.EL ?? 400);
const HEDEFLER: Hedef[] = [{ tur: 'temel' }, ...Array.from({ length: 7 }, (_, no): Hedef => ({ tur: 'sutun', no }))];

// İpucunun ilk önerisiyle oynar; yalnız "kart çek" kalıp deste iki tur dönünce durur
function tikanan(cekme: CekmeSayisi, tohum: number): KlondikeMasasi | null {
  let m = klondikeDagit(cekme, tohumluRastgele(tohum));
  let cekis = 0;
  for (let i = 0; i < 700 && !kazandiMi(m); i++) {
    const t = ipuclari(m).find((x) => x.tur === 'tasi');
    if (t && t.tur === 'tasi') {
      m = tasi(m, t.yer, t.hedef)!;
      cekis = 0;
      continue;
    }
    const y = cek(m);
    if (!y || cekis >= 2 * turUzunlugu(m)) return m;
    m = y;
    cekis++;
  }
  return null;
}

// Uyarı kodundan bağımsız denetim: yalnız kural işlevleriyle, desteye dokunmak da dahil rastgele oynar. Kilitli denen elde
// hiçbir zaman kart açılmamalı, desteden kart oynanmamalı, temel büyümemeli.
function rastgeleIlerler(bas: KlondikeMasasi, r: () => number, adim: number): boolean {
  const olcu = (m: KlondikeMasasi) => [
    m.sutunlar.flat().filter((k) => !k.acik).length,
    m.deste.length + m.acilan.length,
    m.temeller.flat().length,
  ];
  const [kapali, deste, temel] = olcu(bas);
  let m = bas;
  for (let i = 0; i < adim; i++) {
    const yerler: Yer[] = [{ tur: 'acilan' }, ...[0, 1, 2, 3].map((no): Yer => ({ tur: 'temel', no }))];
    m.sutunlar.forEach((s, no) => s.forEach((k, sira) => k.acik && yerler.push({ tur: 'sutun', no, sira })));
    const h = yerler.flatMap((yer) => HEDEFLER.filter((hedef) => birakilabilirMi(m, yer, hedef)).map((hedef) => ({ yer, hedef })));
    const y = h.length && r() < 0.5 ? h[Math.floor(r() * h.length)] : null;
    m = (y ? tasi(m, y.yer, y.hedef) : cek(m)) ?? m;
    const [k, d, t] = olcu(m);
    if (k < kapali || d < deste || t > temel) return true;
  }
  return false;
}

for (const cekme of [1, 3] as const) {
  test(`${cekme} kart çekme: "hamle kalmadı" denen elde hiçbir oynayış ilerlemez (${EL} el)`, () => {
    let kilitli = 0;
    let hamleVar = 0;
    for (let e = 0; e < EL; e++) {
      const m = tikanan(cekme, e * 31 + cekme);
      if (!m) continue;
      if (hamleKalmadiMi(m)) {
        kilitli++;
        assert.equal(rastgeleIlerler(m, tohumluRastgele(e), 400), false, `el ${e}: uyarı yanlış`);
      } else hamleVar++;
    }
    assert.ok(kilitli > EL / 10 && hamleVar > EL / 30, `örnek az: ${kilitli} kilitli, ${hamleVar} hamleli`);
  });

  test(`${cekme} kart çekme: ipucunu izleyen oyuncu ya kazanır ya "hamle kalmadı" duyar; ipucu dönüp durmaz (150 el)`, () => {
    let bilinmeyen = 0;
    for (let e = 0; e < 150; e++) {
      let m = klondikeDagit(cekme, tohumluRastgele(e * 17 + cekme));
      let yol: Yol | null = null;
      let bitti = false;
      for (let i = 0; i < 1500 && !bitti; i++) {
        const s = klondikeIpucu(m, yol);
        yol = s.yol;
        const ip = s.liste[0];
        if (kazandiMi(m)) bitti = true;
        else if (s.bilinmiyor) {
          bilinmeyen++;
          bitti = true;
        } else if (!ip) {
          assert.equal(kilitDurumu(m).tur, 'kilitli');
          bitti = true;
        }
        else {
          const y = ip.tur === 'cek' ? cek(m) : tasi(m, ip.yer, ip.hedef);
          assert.ok(y, `el ${e}: ipucu kurala uymuyor`);
          m = y;
        }
      }
      assert.ok(bitti, `el ${e}: ipucu bitmedi`);
    }
    assert.ok(bilinmeyen <= 5, `arama ${bilinmeyen} elde yetmedi`);
  });
}

test('tur uzunluğu: yarıdan başlasa da destenin bütün kartları görülür', () => {
  for (const cekme of [1, 3] as const) {
    let m = klondikeDagit(cekme, tohumluRastgele(5));
    assert.equal(turUzunlugu(m), cekme === 1 ? 25 : 9);
    for (let i = 0; i < 4; i++) m = cek(m)!;
    const gorulen = new Set<string>();
    let g = m;
    for (let i = 0; i < turUzunlugu(m); i++) {
      g = cek(g)!;
      if (g.acilan.length) gorulen.add(g.acilan[g.acilan.length - 1].id);
    }
    assert.deepEqual([...gorulen].sort(), gelebilecekKartlar(m).map((k) => k.id).sort());
    assert.equal(gorulen.size, cekme === 1 ? 24 : 8);
  }
});

test('temelden kart indirmek yol açıyorsa uyarı çıkmaz; ipucu o adımı gösterir ve geri göndermez', () => {
  const k = (takim: Kart['takim'], deger: number, acik = true): Kart => ({ id: `${takim}-${deger}`, takim, deger, acik });
  const temel = (n: number[]) => TEMEL_TAKIMLARI.map((t, i) => Array.from({ length: n[i] }, (_, j) => k(t, j + 1)));
  // 7♠ açık, 6♥ temelde; destede 5♣ (temeli ikide): 6♥ inince 5♣ üstüne konur
  const m: KlondikeMasasi = { sutunlar: [[k('karo', 13, false), k('maca', 7)], [], [], [], [], [], []], temeller: temel([4, 6, 4, 2]), deste: [k('sinek', 5, false)], acilan: [], cekme: 1, hamle: 9 };
  assert.equal(hamleKalmadiMi(m), false);
  const bir = klondikeIpucu(m, null);
  assert.deepEqual(bir.liste, [{ tur: 'tasi', yer: { tur: 'temel', no: 1 }, hedef: { tur: 'sutun', no: 0 } }]);
  const sonra = tasi(m, { tur: 'temel', no: 1 }, { tur: 'sutun', no: 0 })!;
  const iki = klondikeIpucu(sonra, bir.yol);
  assert.deepEqual(iki.liste, [{ tur: 'cek' }]);
  assert.deepEqual(klondikeIpucu(cek(sonra)!, iki.yol).liste, [{ tur: 'tasi', yer: { tur: 'acilan' }, hedef: { tur: 'sutun', no: 0 } }]);
});
