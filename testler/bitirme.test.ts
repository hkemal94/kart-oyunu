// Kendiliğinden bitirme (4. paket; Kemal, 15 Kasım) kural testleri. Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Kart, Takim } from '../src/kart/kart.ts';
import * as klondike from '../src/kart/klondike.ts';

const k = (takim: Takim, deger: number, acik = true): Kart => ({ id: `${takim}-${deger}`, takim, deger, acik });
// Temelde her takımın astan bu değere kadarki kartları
const temeller = (ust: Record<Takim, number>) =>
  klondike.TEMEL_TAKIMLARI.map((t) => Array.from({ length: ust[t] }, (_, i) => k(t, i + 1)));
const masa = (sutunlar: Kart[][], ek: Partial<klondike.KlondikeMasasi> = {}): klondike.KlondikeMasasi => {
  const tam = [...sutunlar];
  while (tam.length < 7) tam.push([]);
  return { sutunlar: tam, temeller: temeller({ maca: 11, kupa: 11, karo: 12, sinek: 12 }), deste: [], acilan: [], cekme: 1, hamle: 5, ...ek };
};
// Kalan kartlar: Q♠ K♠, Q♥ K♥, K♦, K♣
const ornek = () => masa([[k('kupa', 13), k('maca', 12)], [k('maca', 13), k('kupa', 12)], [k('karo', 13)], [k('sinek', 13)]]);

test('Bitirme: bütün kartlar açık, deste ve açılanlar boşken olur', () => {
  assert.equal(klondike.bitirilebilirMi(ornek()), true);
});

test('Bitirme: kapalı kart varken olmaz; 3 kart çekmede deste ya da açılan kart varken de olmaz', () => {
  const kapali = ornek();
  kapali.sutunlar[2] = [k('karo', 13, false)];
  assert.equal(klondike.bitirilebilirMi(kapali), false);
  assert.equal(klondike.bitirilebilirMi({ ...kapali, cekme: 3 }), false);
  assert.equal(klondike.bitirilebilirMi({ ...ornek(), cekme: 3, deste: [k('sinek', 1, false)] }), false);
  assert.equal(klondike.bitirilebilirMi({ ...ornek(), cekme: 3, acilan: [k('sinek', 1)] }), false);
  assert.deepEqual(klondike.bitirmeAdimlari(kapali), []);
});

test('Bitirme: kazanılmış elde düğme çıkmaz', () => {
  const bitmis = masa([], { temeller: temeller({ maca: 13, kupa: 13, karo: 13, sinek: 13 }) });
  assert.equal(klondike.bitirilebilirMi(bitmis), false);
});

test('Bitirme: kartlar en küçükten birer birer temele gider, her biri bir hamle, sonunda el kazanılır', () => {
  const adimlar = klondike.bitirmeAdimlari(ornek());
  assert.equal(adimlar.length, 6); // masada kalan kart sayısı
  const son = adimlar[adimlar.length - 1];
  assert.equal(klondike.kazandiMi(son), true);
  assert.equal(son.hamle, 5 + 6);
  // Önce iki kız, sonra papazlar
  const ilk = adimlar[0];
  assert.equal(ilk.temeller.reduce((t, y) => t + y.length, 0), 47);
  assert.equal(ilk.sutunlar[0].length, 1); // Q♠ soldaki sütundan önce gider
  assert.ok(adimlar.slice(0, -1).every((a) => !klondike.kazandiMi(a)));
});

// Otomatik çöz (Kemal, 5 Aralık): düğme çıkan her elde çözüm kesin mi? Kurala uygun kurulabilecek
// rastgele bitiş masaları (her takımın temeli bir yerde, kalan kartlar sütunlarda büyükten küçüğe, ters
// renk; sütunun en altı herhangi bir kart olabilir, dağıtımda olduğu gibi) üretilir; her birinde otomatik
// çöz kazanılmış elle biter.
test('Otomatik çöz: kurala uygun her bitiş masasında el kazanılır (rastgele 2000 masa)', () => {
  let tohum = 12345;
  const rastgele = () => ((tohum = (tohum * 1103515245 + 12345) % 2147483648) / 2147483648);
  const kirmizi = (t: Takim) => t === 'kupa' || t === 'karo';
  let denenen = 0;
  for (let n = 0; n < 2000; n++) {
    const ust = {} as Record<Takim, number>;
    for (const t of klondike.TEMEL_TAKIMLARI) ust[t] = Math.floor(rastgele() * 14);
    const kalan: Kart[] = [];
    for (const t of klondike.TEMEL_TAKIMLARI) for (let d = ust[t] + 1; d <= 13; d++) kalan.push(k(t, d));
    if (kalan.length === 0) continue;
    // Büyükten küçüğe: her kart uyan bir sütunun üstüne ya da boş sütuna gider
    kalan.sort((a, b) => b.deger - a.deger || (rastgele() < 0.5 ? -1 : 1));
    const sutunlar: Kart[][] = Array.from({ length: 7 }, () => []);
    let olmadi = false;
    for (const kart of kalan) {
      const uyan = sutunlar.filter((s) => {
        const u = s[s.length - 1];
        return u ? u.deger === kart.deger + 1 && kirmizi(u.takim) !== kirmizi(kart.takim) : true;
      });
      if (uyan.length === 0) {
        olmadi = true;
        break;
      }
      uyan[Math.floor(rastgele() * uyan.length)].push(kart);
    }
    if (olmadi) continue;
    denenen++;
    const m0 = masa(sutunlar, { temeller: temeller(ust) });
    assert.equal(klondike.bitirilebilirMi(m0), true);
    const adimlar = klondike.bitirmeAdimlari(m0);
    assert.equal(adimlar.length, kalan.length);
    assert.equal(klondike.kazandiMi(adimlar[adimlar.length - 1]), true);
  }
  assert.ok(denenen > 200, `${denenen}`);
});

// Kemal, 5 Aralık (soru 17: "Evet, erken çıksın"): 1 kart çekmede sütunlardaki bütün kartlar açık olduğu
// anda, deste ve açılan kartlar dolu olsa da otomatik çöz çıkar; desteyi de kendisi oynayıp eli bitirir.
test('Otomatik çöz (1 kart çekme): deste ve açılanlar doluyken de çıkar, desteyi oynayıp eli bitirir', () => {
  // Temelde maça 9, kupa 9, karo 10, sinek 10 (ornek'ten iki kart eksik); kalanlar sütunda ve destede
  const m0 = masa([[k('kupa', 13), k('maca', 12)], [k('maca', 13), k('kupa', 12)], [k('karo', 13)], [k('sinek', 13)]], {
    temeller: temeller({ maca: 9, kupa: 9, karo: 10, sinek: 10 }),
    deste: [k('maca', 11, false), k('karo', 12, false), k('kupa', 10, false), k('sinek', 11, false)],
    acilan: [k('kupa', 11), k('maca', 10), k('karo', 11), k('sinek', 12)],
  });
  assert.equal(klondike.bitirilebilirMi(m0), true);
  assert.equal(klondike.bitirilebilirMi({ ...m0, cekme: 3 }), false); // 3 kart çekmede eski koşul
  const adimlar = klondike.bitirmeAdimlari(m0);
  const son = adimlar[adimlar.length - 1];
  assert.equal(klondike.kazandiMi(son), true);
  assert.equal(son.hamle, m0.hamle + adimlar.length);
  assert.ok(adimlar.slice(0, -1).every((a) => !klondike.kazandiMi(a)));
  // Her adım ya bir kart temele gider ya da desteden çekilir / deste döner
  const temelde = (x: klondike.KlondikeMasasi) => x.temeller.reduce((t, y) => t + y.length, 0);
  let once = m0;
  for (const a of adimlar) {
    const fark = temelde(a) - temelde(once);
    if (fark === 0) assert.deepEqual(a, klondike.cek(once));
    else assert.equal(fark, 1);
    once = a;
  }
  // Ekranda yalnız temele giden adımlar beklenir: kalan kart sayısı kadar, sonuncusu kazanılmış el
  const gorunen = klondike.temeleGidenAdimlar(m0, adimlar);
  assert.equal(gorunen.length, 52 - 38);
  assert.equal(gorunen[gorunen.length - 1], son);
});

test('Otomatik çöz (1 kart çekme): sütunları açık rastgele 2000 masada deste doluyken de el kazanılır', () => {
  let tohum = 777;
  const rastgele = () => ((tohum = (tohum * 1103515245 + 12345) % 2147483648) / 2147483648);
  const kirmizi = (t: Takim) => t === 'kupa' || t === 'karo';
  let denenen = 0;
  let desteli = 0;
  for (let n = 0; n < 2000; n++) {
    const ust = {} as Record<Takim, number>;
    for (const t of klondike.TEMEL_TAKIMLARI) ust[t] = Math.floor(rastgele() * 14);
    const kalan: Kart[] = [];
    for (const t of klondike.TEMEL_TAKIMLARI) for (let d = ust[t] + 1; d <= 13; d++) kalan.push(k(t, d));
    if (kalan.length === 0) continue;
    // Kalanların bir kısmı deste ve açılanlara (karışık sırayla), gerisi sütunlara (kurala uygun, açık)
    const karisik = [...kalan].sort(() => rastgele() - 0.5);
    const desteSayisi = Math.floor(rastgele() * Math.min(24, karisik.length + 1));
    const desteyeGiden = karisik.slice(0, desteSayisi);
    const sutunaGiden = karisik.slice(desteSayisi).sort((a, b) => b.deger - a.deger || (rastgele() < 0.5 ? -1 : 1));
    const sutunlar: Kart[][] = Array.from({ length: 7 }, () => []);
    let olmadi = false;
    for (const kart of sutunaGiden) {
      const uyan = sutunlar.filter((s) => {
        const u = s[s.length - 1];
        return u ? u.deger === kart.deger + 1 && kirmizi(u.takim) !== kirmizi(kart.takim) : true;
      });
      if (uyan.length === 0) {
        olmadi = true;
        break;
      }
      uyan[Math.floor(rastgele() * uyan.length)].push(kart);
    }
    if (olmadi) continue;
    const ayrim = Math.floor(rastgele() * (desteyeGiden.length + 1));
    const deste = desteyeGiden.slice(0, ayrim).map((x) => ({ ...x, acik: false }));
    const acilan = desteyeGiden.slice(ayrim).map((x) => ({ ...x, acik: true }));
    denenen++;
    if (deste.length + acilan.length > 0) desteli++;
    const m0 = masa(sutunlar, { temeller: temeller(ust), deste, acilan, cekme: 1 });
    assert.equal(klondike.bitirilebilirMi(m0), true);
    const adimlar = klondike.bitirmeAdimlari(m0);
    assert.ok(adimlar.length >= kalan.length, `masa ${n}: çözüm bulunamadı`);
    assert.equal(klondike.kazandiMi(adimlar[adimlar.length - 1]), true);
  }
  assert.ok(denenen > 200 && desteli > 200, `${denenen} / ${desteli}`);
});
