// Kozmetik kataloğunun testleri (Kemal, 8 Aralık 2026: kozmetikler KKM'den ayarlanır; belge 4.4). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import katalog from '../src/oyun/kozmetikler.json' with { type: 'json' };
import { KOZMETIK_GRUPLARI, butunOgeler, oyundakiler, varsayilanId, type KozmetikKatalogu } from '../src/oyun/kozmetikKatalogu.ts';
import { BILINENLER, katalogDenetle } from '../src/oyun/kozmetikDenetimi.ts';
import { OZEL_SECENEKLER, gecerliDeste, gecerliDoku, gecerliHareket, gecerliMasa, gecerliOn, secenekler, secilirMi } from '../src/oyun/ozellestirme.ts';
import { DESTELER, KART_ONLERI, KAZANMA_HAREKETLERI, MASA_DOKULARI, MASA_RENKLERI, VARSAYILAN_AYARLAR } from '../src/oyun/oyuncuAyarlari.ts';
import { ETKINLIK_SAYISI } from '../src/oyun/etkinlik.ts';

// Kataloğun değiştirilebilir kopyası
const kopya = (): KozmetikKatalogu => JSON.parse(JSON.stringify(katalog));

test('katalog biçimi: denetim temiz, beş grup, her öğede ad, oyunda, açılış', () => {
  assert.deepEqual(katalogDenetle(), []);
  assert.deepEqual(Object.keys(katalog.gruplar), KOZMETIK_GRUPLARI);
  for (const g of KOZMETIK_GRUPLARI)
    for (const o of butunOgeler(g)) {
      assert.equal(typeof o.ad, 'string', `${g}.${o.id}`);
      assert.equal(typeof o.oyunda, 'boolean', `${g}.${o.id}`);
      assert.ok(['hep', 'etkinlik', 'buyukPul'].includes(o.acilis.tur), `${g}.${o.id}`);
    }
});

test('katalogda bütün kozmetikler var: kodla çizilen her öğe, 5 renk, 19 etkinlik arkası', () => {
  assert.deepEqual(butunOgeler('masaDokusu').map((o) => o.id), MASA_DOKULARI);
  assert.deepEqual(butunOgeler('kartOnu').map((o) => o.id), KART_ONLERI);
  assert.deepEqual(butunOgeler('kazanma').map((o) => o.id), KAZANMA_HAREKETLERI);
  const arkalar = butunOgeler('kartArkasi').map((o) => o.id);
  assert.deepEqual(arkalar, [...DESTELER, ...Array.from({ length: ETKINLIK_SAYISI }, (_, i) => `etkinlik-${i + 1}`)]);
  assert.deepEqual(butunOgeler('masaRengi').map((o) => o.id), ['lacivert', 'cuha', 'cam', 'gri', 'bordo']);
  assert.equal(MASA_RENKLERI.bordo, '#5a2328');
  for (const g of KOZMETIK_GRUPLARI) assert.equal(oyundakiler(g).length, butunOgeler(g).length, `${g}: bugün hepsi oyunda`);
});

test('varsayılanlar ve açılma koşulları bugünküyle aynı', () => {
  assert.equal(varsayilanId('kartArkasi'), 'gecis-lacivert');
  assert.equal(varsayilanId('masaRengi'), 'lacivert');
  assert.equal(varsayilanId('kartOnu'), 'sade');
  assert.equal(varsayilanId('masaDokusu'), 'cuha');
  assert.equal(varsayilanId('kazanma'), 'yelpaze');
  assert.equal(VARSAYILAN_AYARLAR.deste, 'gecis-lacivert');
  assert.equal(VARSAYILAN_AYARLAR.doku, 'cuha');
  const kilit = (t: keyof typeof OZEL_SECENEKLER, id: string) => OZEL_SECENEKLER[t].find((s) => s.id === id)?.kilit;
  assert.deepEqual(kilit('doku', 'tas'), { tur: 'etkinlik', no: 3 });
  assert.deepEqual(kilit('doku', 'ahsap'), { tur: 'pul', sayi: 1 });
  assert.deepEqual(kilit('doku', 'keten'), { tur: 'pul', sayi: 2 });
  assert.equal(kilit('doku', 'duz'), null);
  assert.equal(kilit('doku', 'cuha'), null);
  assert.deepEqual(kilit('hareket', 'akis'), { tur: 'etkinlik', no: 2 });
  assert.deepEqual(kilit('hareket', 'damga'), { tur: 'pul', sayi: 1 });
  for (let n = 1; n <= ETKINLIK_SAYISI; n++) assert.deepEqual(kilit('arka', `etkinlik-${n}`), { tur: 'etkinlik', no: n });
  for (const d of DESTELER) assert.equal(kilit('arka', d), null);
  for (const o of KART_ONLERI) assert.equal(kilit('on', o), null);
  for (const r of Object.keys(MASA_RENKLERI)) assert.equal(kilit('masa', r), null);
});

test('oyunda: false olan öğe Özelleştirme\'de görünmez, yerini varsayılan alır', () => {
  const k = kopya();
  k.gruplar.masaDokusu.ogeler.tas.oyunda = false;
  k.gruplar.masaRengi.ogeler.bordo.oyunda = false;
  k.gruplar.kartArkasi.ogeler['etkinlik-4'].oyunda = false;
  k.gruplar.kazanma.ogeler.damga.oyunda = false;
  assert.deepEqual(katalogHatalariYok(k), []);
  assert.ok(!secenekler('doku', [3], k).some((s) => s.id === 'tas'));
  assert.ok(!secenekler('masa', [], k).some((s) => s.id === 'bordo'));
  assert.ok(!secenekler('arka', [4], k).some((s) => s.id === 'etkinlik-4'));
  assert.ok(!secenekler('hareket', { deneme: true }, k).some((s) => s.id === 'damga'));
  assert.equal(secenekler('arka', [], k).length, DESTELER.length + ETKINLIK_SAYISI - 1);
  // Oyundaki katalogda hepsi var; seçilmiş ama oyundan çıkarılmış öğe açılışta varsayılana döner (oyunun kendi
  // kataloğunda bugün çıkarılmış öğe yok: olmayan kimlikle denenir)
  assert.equal(gecerliMasa('yok-renk'), 'lacivert');
  assert.equal(gecerliOn('yok' as never), 'sade');
  assert.equal(gecerliDeste('etkinlik-99' as never, [99]), 'gecis-lacivert');
  assert.equal(gecerliDoku('tas', [3]), 'tas');
  assert.equal(gecerliHareket('akis', [2]), 'akis');
  assert.equal(secilirMi('masa', 'bordo'), true);
});

const katalogHatalariYok = (k: KozmetikKatalogu) => katalogDenetle(k);

test('açılış katalogdan gelir: değişen açılma yolu ekrandaki kilide geçer', () => {
  const k = kopya();
  k.gruplar.masaDokusu.ogeler.keten.acilis = { tur: 'etkinlik', sira: 5 };
  k.gruplar.kartOnu.ogeler.iriKose.acilis = { tur: 'buyukPul', sira: 1 };
  assert.deepEqual(katalogDenetle(k), []);
  const keten = secenekler('doku', [], k).find((s) => s.id === 'keten');
  assert.deepEqual(keten?.kilit, { tur: 'etkinlik', no: 5 });
  assert.equal(secenekler('doku', [5], k).find((s) => s.id === 'keten')?.kilit, null);
  assert.deepEqual(secenekler('on', {}, k).find((s) => s.id === 'iriKose')?.kilit, { tur: 'pul', sayi: 1 });
  assert.equal(secenekler('on', { buyukPul: 1 }, k).find((s) => s.id === 'iriKose')?.kilit, null);
  // Deneme anahtarı kart arkası dışındaki kilitleri açar
  assert.equal(secenekler('on', { deneme: true }, k).find((s) => s.id === 'iriKose')?.kilit, null);
});

test('denetim: varsayılan oyunda ve baştan açık, her grupta tek varsayılan, bilinmeyen öğe yok', () => {
  let k = kopya();
  k.gruplar.masaDokusu.ogeler.cuha.oyunda = false;
  assert.ok(katalogDenetle(k).some((h) => h.includes('masaDokusu.cuha') && h.includes('oyunda')));
  k = kopya();
  k.gruplar.kazanma.ogeler.yelpaze.acilis = { tur: 'etkinlik', sira: 1 };
  assert.ok(katalogDenetle(k).some((h) => h.includes('kazanma.yelpaze')));
  k = kopya();
  k.gruplar.kartOnu.ogeler.dortRenk.varsayilan = true;
  assert.ok(katalogDenetle(k).some((h) => h.startsWith('kartOnu: tam bir varsayılan')));
  k = kopya();
  for (const o of Object.values(k.gruplar.masaRengi.ogeler)) o.oyunda = false;
  assert.ok(katalogDenetle(k).some((h) => h === 'masaRengi: en az bir öğe oyunda olmalı'));
  k = kopya();
  k.gruplar.masaDokusu.ogeler.mermer = { ad: 'Mermer', oyunda: true, acilis: { tur: 'hep' } };
  assert.ok(katalogDenetle(k).some((h) => h.includes('masaDokusu.mermer')));
  k = kopya();
  k.gruplar.kartArkasi.ogeler['etkinlik-3'].acilis = { tur: 'buyukPul', sira: 1 };
  assert.ok(katalogDenetle(k).some((h) => h.includes('kartArkasi.etkinlik-3')));
  k = kopya();
  k.gruplar.masaDokusu.ogeler.tas.acilis = { tur: 'etkinlik', sira: ETKINLIK_SAYISI + 1 };
  assert.ok(katalogDenetle(k).some((h) => h.includes('masaDokusu.tas')));
  k = kopya();
  k.gruplar.masaRengi.ogeler.bordo.renk = 'bordo';
  assert.ok(katalogDenetle(k).some((h) => h.includes('masaRengi.bordo')));
  // Yeni masa rengi kod istemez
  k = kopya();
  k.gruplar.masaRengi.ogeler.yeni = { ad: 'Deneme', oyunda: true, acilis: { tur: 'hep' }, renk: '#123456' };
  assert.deepEqual(katalogDenetle(k), []);
  assert.ok(secenekler('masa', [], k).some((s) => s.id === 'yeni'));
  assert.equal(BILINENLER.etkinlikSayisi, ETKINLIK_SAYISI);
});
