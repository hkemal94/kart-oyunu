// Özelleştirme seçeneklerinin testleri (1 Aralık 2026). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gecerliHareket, OZEL_SECENEKLER, OZEL_TURLER, acikMi, gecerliDeste, gecerliDoku, kilitAcikMi, kilitDurumuOku, secenekler, seciliId, secilirMi } from '../src/oyun/ozellestirme.ts';
import { gunlukYaz, tarihYaz, ayinGunSayisi } from '../src/oyun/gunluk.ts';
import { DENEME_ANAHTARI } from '../src/oyun/deneme.ts';
import { etkinlikSirasi } from '../src/oyun/etkinlik.ts';
import { DESTELER } from '../src/oyun/oyuncuAyarlari.ts';
import tr from '../src/metinler/tr.json' with { type: 'json' };
import en from '../src/metinler/en.json' with { type: 'json' };
import pt from '../src/metinler/pt.json' with { type: 'json' };

test('kartın arkası: desteler hep açık, ardından kulüp etkinliklerinin arkaları kilitli', () => {
  assert.deepEqual(OZEL_SECENEKLER.arka.slice(0, DESTELER.length).map((s) => s.id), DESTELER);
  for (const t of OZEL_TURLER) if (t !== 'doku' && t !== 'hareket' && t !== 'arka') for (const s of OZEL_SECENEKLER[t]) assert.ok(acikMi(s), `${t}/${s.id}`);
  assert.ok(OZEL_SECENEKLER.arka.slice(0, DESTELER.length).every(acikMi));
  const arka = secenekler('arka');
  assert.equal(arka.length, DESTELER.length + 10);
  // Yalnız çizilmiş arkalar; ekrandaki numaraları atlamaz (Kemal, 1 Ocak 2027)
  assert.deepEqual(arka.slice(DESTELER.length).map((s) => s.id), etkinlikSirasi().map((n) => `etkinlik-${n}`));
  assert.deepEqual(arka.slice(DESTELER.length).map((s) => s.adDeger), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.ok(arka.slice(DESTELER.length).every((s) => !acikMi(s) && s.kilit?.tur === 'etkinlik'));
});

test('etkinliği biten arka açılır ve seçilir; açılmamış arka seçili kalmaz', () => {
  assert.equal(secilirMi('arka', 'etkinlik-2'), false);
  assert.equal(secilirMi('arka', 'etkinlik-2', [2]), true);
  assert.equal(secenekler('arka', [2]).find((s) => s.id === 'etkinlik-2')?.kilit, null);
  assert.equal(gecerliDeste('etkinlik-2', []), 'gecis-lacivert');
  assert.equal(gecerliDeste('etkinlik-2', [2]), 'etkinlik-2');
  assert.equal(gecerliDeste('sade', []), 'sade');
});

test('seçili seçenek: arka yüz destedir; kilitli ya da olmayan seçilmez', () => {
  assert.equal(seciliId('arka', 'sade'), 'sade');
  assert.equal(seciliId('masa', 'surek'), 'lacivert');
  assert.equal(secilirMi('arka', 'gecis-lacivert'), true);
  assert.equal(secilirMi('arka', 'surek'), false); // Sürek destesi kalktı (8 Aralık 2026)
  assert.equal(secilirMi('arka', 'yok'), false);
});

test('her seçeneğin adı üç dil dosyasında var', () => {
  for (const t of OZEL_TURLER)
    for (const s of secenekler(t)) {
      assert.ok(s.ad in tr, `tr: ${s.ad}`);
      assert.ok(s.ad in en, `en: ${s.ad}`);
      assert.ok(s.ad in pt, `pt: ${s.ad}`);
    }
});

test('masa: her renk bir seçenek, seçili olan ayardaki renk (5 Aralık)', () => {
  assert.deepEqual(OZEL_SECENEKLER.masa.map((s) => s.id), ['lacivert', 'cuha', 'cam', 'gri', 'bordo']);
  assert.equal(seciliId('masa', 'surek', 'gri'), 'gri');
  assert.equal(secilirMi('masa', 'cuha'), true);
});

test('kartın önü: dört tarz açık, çizilmemiş tarz görünmez; seçili olan ayardaki tarz (8 Aralık 2026)', () => {
  assert.deepEqual(OZEL_SECENEKLER.on.map((s) => s.id), ['iri', 'tiknaz', 'klasik', 'duz']);
  assert.ok(OZEL_SECENEKLER.on.every(acikMi));
  assert.equal(seciliId('on', 'surek'), 'iri');
  assert.equal(seciliId('on', 'surek', 'lacivert', 'duz'), 'duz');
  assert.equal(secilirMi('on', 'klasik'), true);
  assert.equal(secilirMi('on', 'duzada'), false);
});

// Bellekte saklama (telefonun tarayıcısı yerine)
const bellek = () => {
  const veri = new Map<string, string>();
  return { getItem: (k: string) => veri.get(k) ?? null, setItem: (k: string, v: string) => void veri.set(k, v) };
};

test('masa dokusu: düz ve çuha açık (çuha 8 Aralık 2026); öbürleri etkinlikle ya da büyük pulla açılır', () => {
  assert.deepEqual(OZEL_SECENEKLER.doku.map((s) => s.id), ['duz', 'cuha', 'ahsap', 'tas', 'keten']);
  const kilit = (id: string) => OZEL_SECENEKLER.doku.find((s) => s.id === id)?.kilit;
  assert.equal(kilit('duz'), null);
  const turler = new Set(OZEL_SECENEKLER.doku.map((s) => s.kilit).filter((k) => k !== null).map((k) => k!.tur));
  assert.deepEqual([...turler].sort(), ['etkinlik', 'pul']);
  assert.equal(secilirMi('doku', 'duz'), true);
  assert.equal(kilit('cuha'), null);
  assert.equal(secilirMi('doku', 'cuha'), true);
  assert.equal(secilirMi('doku', 'tas'), false);
  assert.equal(secilirMi('doku', 'tas', [8]), true);
  assert.equal(secilirMi('doku', 'ahsap', { buyukPul: 0 }), false);
  assert.equal(secilirMi('doku', 'ahsap', { buyukPul: 1 }), true);
  assert.equal(secilirMi('doku', 'keten', { buyukPul: 1 }), false);
  assert.equal(kilitAcikMi({ tur: 'pul', sayi: 2 }, { buyukPul: 3 }), true);
  assert.equal(seciliId('doku', 'surek', 'lacivert', 'sade', 'tas'), 'tas');
});

test('deneme anahtarı açıkken bütün dokular açık; kart arkaları yine etkinlikle', () => {
  assert.ok(secenekler('doku', { deneme: true }).every(acikMi));
  assert.ok(secenekler('arka', { deneme: true }).some((s) => !acikMi(s)));
  assert.equal(gecerliDoku('keten', { deneme: true }), 'keten');
  assert.equal(gecerliDoku('keten', {}), 'cuha');
});

test('kilit durumu telefonun kayıtlarından okunur: büyük pul günlük mücadelenin tamamlanan çeyreğinden', () => {
  const depo = bellek();
  assert.deepEqual(kilitDurumuOku(depo, '2026-12-05'), { etkinlikler: [], buyukPul: 0, deneme: false });
  const yildizlar: string[] = [];
  // 2026'nın çeyreği pul getirmez (pullar Ocak 2027 ile başlar; Kemal, 7 Aralık 2026)
  for (const ay of [1, 2, 3]) for (let g = 1; g <= ayinGunSayisi(2026, ay); g++) yildizlar.push(tarihYaz(2026, ay, g));
  gunlukYaz(depo, { yildizlar });
  assert.equal(kilitDurumuOku(depo, '2026-12-05').buyukPul, 0);
  for (const ay of [1, 2, 3]) for (let g = 1; g <= ayinGunSayisi(2027, ay); g++) yildizlar.push(tarihYaz(2027, ay, g));
  gunlukYaz(depo, { yildizlar });
  depo.setItem(DENEME_ANAHTARI, '1');
  const d = kilitDurumuOku(depo, '2027-04-05');
  assert.equal(d.buyukPul, 1);
  assert.equal(d.deneme, true);
});

test('kazanma hareketi: yelpaze ve "yok" açık; akış etkinlikle, damga büyük pulla (5 Aralık, onaylı 7 Aralık)', () => {
  assert.deepEqual(OZEL_SECENEKLER.hareket.map((s) => s.id), ['yelpaze', 'akis', 'damga', 'yok']);
  const kilit = (id: string) => OZEL_SECENEKLER.hareket.find((s) => s.id === id)?.kilit;
  assert.equal(kilit('yelpaze'), null);
  assert.equal(kilit('yok'), null);
  assert.equal(secilirMi('hareket', 'akis'), false);
  assert.equal(secilirMi('hareket', 'akis', [2]), true);
  assert.equal(secilirMi('hareket', 'damga', { buyukPul: 1 }), true);
  assert.ok(secenekler('hareket', { deneme: true }).every(acikMi));
  assert.equal(gecerliHareket('damga', {}), 'yelpaze');
  assert.equal(seciliId('hareket', 'surek', 'lacivert', 'sade', 'duz', 'akis'), 'akis');
});
