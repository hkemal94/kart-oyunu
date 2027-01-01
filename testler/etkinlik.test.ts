// Kulüp etkinliğinin testleri (yol haritası 9; belge 8.2; Kemal, 1 Aralık 2026). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  acilanArkalar,
  bosEtkinlik,
  ekranNo,
  eskiKaydiTasi,
  eskiKaydiYenile,
  ETKINLIK_SAYISI,
  ETKINLIKLER,
  etkinlikOku,
  etkinlikSirasi,
  etkinlikYarimElOku,
  etkinlikYarimElSil,
  etkinlikYarimElYaz,
  etkinlikYaz,
  gecmisEl,
  GUN_MS,
  ilkAcilis,
  KARE_SAYISI,
  kareAc,
  kareBedeli,
  kareler,
  kalanSure,
  takvim,
  zorlukSayilari,
  ZORLUK_OYUNLARI,
  type EtkinlikKaydi,
} from '../src/oyun/etkinlik.ts';
import { yarimElOku, type Depo, type YarimEl } from '../src/oyun/yarimEl.ts';
import { spiderDagit } from '../src/kart/spider.ts';
import { DESTELER, desteMi, etkinlikNo } from '../src/oyun/oyuncuAyarlari.ts';
import tr from '../src/metinler/tr.json' with { type: 'json' };
import en from '../src/metinler/en.json' with { type: 'json' };
import katalog from '../src/oyun/kozmetikler.json' with { type: 'json' };
import ayarlar from '../src/oyun/ayarlar.json' with { type: 'json' };

const GUN = 14;
const T0 = Date.UTC(2026, 11, 1, 9, 0);
const basla = (): EtkinlikKaydi => ilkAcilis(bosEtkinlik(), T0);
const hepsi = Array.from({ length: KARE_SAYISI }, (_, i) => i);

function bellek(): Depo & { veri: Map<string, string> } {
  const veri = new Map<string, string>();
  return { veri, getItem: (k) => veri.get(k) ?? null, setItem: (k, v) => void veri.set(k, v), removeItem: (k) => void veri.delete(k) };
}

test('sıra: önce yedi kartpostal yeri, sonra 12 paket deste; yalnız yerlerin konusu ekranda', () => {
  assert.equal(ETKINLIK_SAYISI, 19);
  assert.deepEqual(ETKINLIKLER.map((e) => e.no), Array.from({ length: 19 }, (_, i) => i + 1));
  assert.ok(ETKINLIKLER.slice(0, 7).every((e) => e.konu.startsWith('kartpostal-') && e.konuYazisi));
  assert.ok(ETKINLIKLER.slice(7).every((e) => e.konu.startsWith('deste-') && !e.konuYazisi));
  for (const e of ETKINLIKLER.slice(0, 7)) {
    assert.ok(`etkinlik.konu.${e.no}` in tr);
    assert.ok(`etkinlik.konu.${e.no}` in en);
  }
});

test('ızgara 4×5 = 20 kare; zorluk sayıları tutar, aynı etkinlik hep aynı ızgara', () => {
  assert.equal(KARE_SAYISI, 20);
  const s = zorlukSayilari();
  assert.equal(s.kolay + s.orta + s.zor, 20);
  const k = kareler(3);
  assert.equal(k.length, 20);
  assert.deepEqual(k, kareler(3));
  assert.notDeepEqual(k, kareler(4));
  assert.equal(k.filter((x) => x.zorluk === 'zor').length, s.zor);
  // Spider ve klasik karışık; her kare kendi zorluğunun oyunlarından biri
  const hepsiK = ETKINLIKLER.flatMap((e) => kareler(e.no));
  assert.ok(hepsiK.some((x) => x.oyun === 'spider') && hepsiK.some((x) => x.oyun === 'klasik'));
  for (const x of hepsiK) assert.ok(ZORLUK_OYUNLARI[x.zorluk].some((o) => o.oyun === x.oyun && o.oyunZorluk === x.oyunZorluk));
});

test('ayar dosyasındaki kare dağılımı ızgarayı tam doldurur (kolay + orta + zor = 20)', () => {
  const e = ayarlar.bolumler.etkinlik.ayarlar;
  assert.equal(e.kolay.deger + e.orta.deger + e.zor.deger, KARE_SAYISI);
  assert.deepEqual(zorlukSayilari(), { kolay: e.kolay.deger, orta: e.orta.deger, zor: e.zor.deger });
});

test('zorluk ↔ oyun (Kemal, 1 Aralık): kolay Spider 1 renk / klasik 1 kart, orta Spider 2 renk, zor Spider 4 renk / klasik 3 kart', () => {
  assert.deepEqual(ZORLUK_OYUNLARI, {
    kolay: [{ oyun: 'spider', oyunZorluk: 1 }, { oyun: 'klasik', oyunZorluk: 1 }],
    orta: [{ oyun: 'spider', oyunZorluk: 2 }],
    zor: [{ oyun: 'spider', oyunZorluk: 4 }, { oyun: 'klasik', oyunZorluk: 3 }],
  });
});

test('ayar dosyasındaki toplam 20yi aşarsa kesilir, eksikte kolay dolar', () => {
  const oku = (z: number, o: number) => (_b: string, a: string, y: number) => (a === 'zor' ? z : a === 'orta' ? o : y);
  assert.deepEqual(zorlukSayilari(oku(30, 30)), { kolay: 0, orta: 0, zor: 20 });
  assert.deepEqual(zorlukSayilari(oku(2, 3)), { kolay: 15, orta: 3, zor: 2 });
});

test('ilk açılış ilk etkinliği başlatır; ikinci kez değişmez', () => {
  const k = basla();
  assert.equal(k.ilk, T0);
  assert.equal(ilkAcilis(k, T0 + GUN_MS).ilk, T0);
  assert.equal(takvim(bosEtkinlik(), T0, GUN).etkin, null);
});

test('her etkinlik 14 gün; süre dolunca sıradaki başlar, öncekinin kareleri saklanır', () => {
  let k = basla();
  const t = takvim(k, T0 + GUN_MS, GUN);
  assert.equal(t.etkin?.no, 1);
  assert.equal(t.sirada, 2);
  assert.equal(t.etkin?.bitis, T0 + 14 * GUN_MS);
  k = kareAc(k, 1, 5, T0 + GUN_MS, GUN).kayit;
  const t2 = takvim(k, T0 + 15 * GUN_MS, GUN);
  assert.equal(t2.etkin?.no, 2);
  assert.equal(t2.donemler[0].durum, 'gecmis');
  assert.deepEqual(k.acilan[1], [5]);
});

test('ızgarayı bitiren beklemeden sıradaki etkinliğe geçer; kart arkası açılır', () => {
  let k = basla();
  const an = T0 + 2 * GUN_MS;
  let son = null;
  for (const i of hepsi) son = kareAc(k, 1, i, an + i, GUN), (k = son.kayit);
  assert.equal(son!.tamamlandi, true);
  assert.deepEqual(acilanArkalar(k), [1]);
  const t = takvim(k, an + 30, GUN);
  assert.equal(t.donemler[0].durum, 'bitti');
  assert.equal(t.etkin?.no, 2);
  assert.equal(t.etkin?.baslangic, an + 19);
  assert.equal(t.etkin?.bitis, an + 19 + 14 * GUN_MS);
});

test('kazanılan el kare açar; aynı kare ikinci kez açılmaz; sıradaki etkinlikte bir şey olmaz', () => {
  const k = basla();
  const a = kareAc(k, 1, 0, T0 + 1, GUN);
  assert.equal(a.acildi, true);
  assert.equal(kareAc(a.kayit, 1, 0, T0 + 2, GUN).acildi, false);
  const s = kareAc(k, 2, 0, T0 + 1, GUN);
  assert.equal(s.acildi || s.yarimDoldu, false);
  assert.equal(s.kayit, k);
});

test('süresi biten etkinlik: kalan her kare iki el (12 açık → 16 el); açılan kareler açık kalır', () => {
  let k = basla();
  for (const i of hepsi.slice(0, 12)) k = kareAc(k, 1, i, T0 + 1, GUN).kayit;
  const sonra = T0 + 15 * GUN_MS;
  assert.deepEqual(gecmisEl(k, 1), { yapilan: 0, toplam: 16 });
  assert.equal(kareBedeli(k, 1, 0, 'gecmis'), 0);
  assert.equal(kareBedeli(k, 1, 12, 'gecmis'), 2);
  const y = kareAc(k, 1, 12, sonra, GUN);
  assert.equal(y.yarimDoldu, true);
  assert.equal(y.acildi, false);
  assert.equal(kareBedeli(y.kayit, 1, 12, 'gecmis'), 1);
  assert.deepEqual(gecmisEl(y.kayit, 1), { yapilan: 1, toplam: 16 });
  const a = kareAc(y.kayit, 1, 12, sonra + 1, GUN);
  assert.equal(a.acildi, true);
  assert.deepEqual(gecmisEl(a.kayit, 1), { yapilan: 2, toplam: 16 });
  // Kalan 7 kare × 2 el: ızgara biter, arka açılır; takvim değişmez (2. etkinlik yine 14. günde başlamıştı)
  k = a.kayit;
  let son = null;
  for (const i of hepsi.slice(13)) {
    k = kareAc(k, 1, i, sonra + 2, GUN).kayit;
    son = kareAc(k, 1, i, sonra + 3, GUN);
    k = son.kayit;
  }
  assert.equal(son!.tamamlandi, true);
  assert.deepEqual(gecmisEl(k, 1), { yapilan: 16, toplam: 16 });
  const t = takvim(k, sonra + 4, GUN);
  assert.equal(t.donemler[0].durum, 'bitti');
  assert.equal(t.etkin?.no, 2);
  assert.equal(t.etkin?.baslangic, T0 + 14 * GUN_MS);
});

test('hiç başlanmamış geçmiş etkinlik 20 × 2 = 40 el; süresiz açık kalır', () => {
  const k = basla();
  const cokSonra = T0 + 300 * GUN_MS; // bütün etkinliklerin süresinden (10 × 14 = 140 gün) sonra
  const t = takvim(k, cokSonra, GUN);
  assert.ok(t.donemler.every((d) => d.durum === 'gecmis'));
  assert.equal(t.etkin, null);
  assert.deepEqual(gecmisEl(k, 8), { yapilan: 0, toplam: 40 });
  assert.equal(kareAc(k, 8, 0, cokSonra, GUN).yarimDoldu, true);
});

test('kayıt okuma: bozuk değerler atılır, yarım kare açık sayılmaz', () => {
  const d = bellek();
  etkinlikYaz(d, { ilk: T0, acilan: { 1: [0, 0, 3, 99], 50: [1] }, sonradan: { 1: [3, 7] }, yarim: { 1: [3, 4] }, biten: { 2: -1, 1: T0 + 5 } });
  const k = etkinlikOku(d);
  assert.deepEqual(k.acilan, { 1: [0, 3] });
  assert.deepEqual(k.sonradan, { 1: [3] });
  assert.deepEqual(k.yarim, { 1: [4] });
  assert.deepEqual(k.biten, { 1: T0 + 5 });
  d.setItem('kartOyunu.etkinlik', 'bozuk');
  assert.deepEqual(etkinlikOku(d), bosEtkinlik());
});

test('kalan süre gün, saat, dakika', () => {
  assert.deepEqual(kalanSure(T0 + 8 * GUN_MS + 4 * 3600000 + 59000, T0), { gun: 8, saat: 4, dakika: 0 });
  assert.deepEqual(kalanSure(T0 - 1, T0), { gun: 0, saat: 0, dakika: 0 });
});

test('telefonun saati geri alınınca kalan süre bir etkinliğin süresini aşmaz (25 Aralık 2026)', () => {
  // 2. etkinlik, birincinin bittiği an başladı; sonra saat 30 gün geri alındı
  let k = basla();
  for (const i of hepsi) k = kareAc(k, 1, i, T0 + 5 * GUN_MS, GUN).kayit;
  for (const geri of [T0 + 4 * GUN_MS, T0 - 30 * GUN_MS]) {
    const e = takvim(k, geri, GUN).etkin!;
    assert.equal(e.no, 2);
    assert.deepEqual(kalanSure(e.bitis, geri, GUN), { gun: GUN, saat: 0, dakika: 0 });
  }
});

test('etkinlik yarım eli ayrı saklanır, normal yarım elle karışmaz', () => {
  const d = bellek();
  const masa = spiderDagit(1);
  const el: YarimEl = { oyun: 'spider', zorluk: 1, masa: { ...masa, hamle: 3 }, saniye: 12 };
  etkinlikYarimElYaz(d, { no: 2, kare: 7 }, el);
  assert.equal(yarimElOku(d), null);
  const y = etkinlikYarimElOku(d);
  assert.equal(y?.no, 2);
  assert.equal(y?.kare, 7);
  assert.equal(y?.el.saniye, 12);
  etkinlikYarimElSil(d);
  assert.equal(etkinlikYarimElOku(d), null);
});

test('etkinlik arkaları deste olarak saklanabilir', () => {
  assert.equal(etkinlikNo('etkinlik-3'), 3);
  assert.equal(etkinlikNo('etkinlik-0'), null);
  assert.equal(etkinlikNo('surek'), null);
  assert.ok(desteMi('etkinlik-19'));
  assert.ok(DESTELER.every(desteMi));
  assert.ok(!desteMi('baska'));
});

// ---------------------------------------------------------------------------------------------
// Çizilmemiş etkinlik oyuncuya gelmez (Kemal, 1 Ocak 2027)

test('oynanış sırası: yalnız çizilmiş etkinlikler; ekrandaki numara 1den başlar, atlamaz', () => {
  assert.deepEqual(etkinlikSirasi(), [1, 2, 8, 9, 10, 11, 12, 13, 18, 19]);
  assert.deepEqual(etkinlikSirasi().map((n) => ekranNo(n)), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('ikinciyi bitiren üçüncü olarak çizilmiş etkinliğe geçer; bütün sıra çizilmişlerden gider ve biter', () => {
  let k = basla();
  let an = T0;
  for (const [i, no] of etkinlikSirasi().entries()) {
    const t = takvim(k, an, GUN);
    assert.equal(t.etkin?.no, no);
    assert.equal(t.sirada, etkinlikSirasi()[i + 1] ?? null);
    for (const kare of hepsi) k = kareAc(k, no, kare, ++an, GUN).kayit;
  }
  assert.deepEqual(acilanArkalar(k), etkinlikSirasi());
  assert.equal(takvim(k, an + 1, GUN).etkin, null);
});

test('çizimi gelen etkinlik sıranın sonuna girer, öncekilerin yeri değişmez', () => {
  const k = JSON.parse(JSON.stringify(katalog));
  k.gruplar.kartArkasi.ogeler['etkinlik-3'].oyunda = true;
  assert.deepEqual(etkinlikSirasi(k), [...etkinlikSirasi(), 3]);
});

// 1.0.4'ün yazdığı kayıt, olduğu gibi: 1 bitmiş, 2'nin süresi dolmuş (bir kare sonradan açılmış, biri yarım), 3 sürüyor
const eskiKayit = () => ({
  ilk: T0,
  acilan: { 1: hepsi, 2: [0, 4, 9], 3: [0, 3, 7, 12, 19] },
  sonradan: { 2: [9] },
  yarim: { 2: [5] },
  biten: { 1: T0 + 3 * GUN_MS },
});
const zorluklar = (no: number, l: number[]) => l.map((i) => kareler(no)[i].zorluk).sort();

test('eski kayıt: çizilmemiş 3te açılan kareler aynı sıradaki etkinliğe geçer; süre, öbür etkinlikler ve arkalar aynı', () => {
  const d = bellek();
  d.setItem('kartOyunu.etkinlik', JSON.stringify(eskiKayit()));
  assert.deepEqual(eskiKaydiYenile(d), { 3: 8 });
  const k = etkinlikOku(d);
  const e = eskiKayit();
  assert.equal(k.acilan[3], undefined);
  assert.equal(k.acilan[8].length, 5);
  assert.equal(new Set(k.acilan[8]).size, 5);
  assert.deepEqual(zorluklar(8, k.acilan[8]), zorluklar(3, e.acilan[3])); // kalan iş aynı
  assert.deepEqual([k.ilk, k.acilan[1], k.acilan[2], k.sonradan, k.yarim, k.biten], [e.ilk, e.acilan[1], e.acilan[2], e.sonradan, e.yarim, e.biten]);
  const t = takvim(k, T0 + 20 * GUN_MS, GUN);
  assert.deepEqual(t.donemler.map((x) => [x.no, x.durum]), [[1, 'bitti'], [2, 'gecmis'], [8, 'etkin']]);
  assert.equal(t.etkin?.bitis, T0 + (3 + 14 + 14) * GUN_MS);
  // İkinci açılışta kayıt değişmez
  const yazili = d.getItem('kartOyunu.etkinlik');
  assert.deepEqual(eskiKaydiYenile(d), {});
  assert.equal(d.getItem('kartOyunu.etkinlik'), yazili);
});

test('eski kayıt: 3ü bitirip 4te olan oyuncunun açtığı arka kaybolmaz; 3 → 8, 4 → 9, yarım kareler de taşınır', () => {
  const e = { ...eskiKayit(), acilan: { 1: hepsi, 2: hepsi, 3: hepsi, 4: [1, 2] }, sonradan: { 4: [2] }, yarim: { 4: [6, 8] }, biten: { 1: T0 + 1, 2: T0 + 2, 3: T0 + 3 } };
  const { kayit: k, tasinan } = eskiKaydiTasi(e, null);
  assert.deepEqual(tasinan, { 3: 8, 4: 9 });
  assert.deepEqual(acilanArkalar(k), [1, 2, 8]);
  assert.equal(k.biten[8], T0 + 3);
  assert.deepEqual(k.acilan[8], hepsi);
  assert.deepEqual([k.acilan[9].length, k.sonradan[9].length, k.yarim[9].length], [2, 1, 2]);
  assert.ok(k.acilan[9].includes(k.sonradan[9][0]) && k.yarim[9].every((i) => !k.acilan[9].includes(i)));
  assert.equal(takvim(k, T0 + 4, GUN).etkin?.no, 9);
});

test('eski kayıt: çizilmiş etkinliğin kaydı hiç değişmez; dolu yere taşınmaz', () => {
  const temiz = { ...eskiKayit(), acilan: { 1: hepsi, 8: [1, 2] } };
  assert.equal(eskiKaydiTasi(temiz, null).kayit, temiz);
  // 3'ün sırasındaki 8'e zaten dokunulmuş: sıradaki boş etkinliğe gider
  const { kayit, tasinan } = eskiKaydiTasi({ ...temiz, acilan: { ...temiz.acilan, 3: [4] } }, null);
  assert.deepEqual(tasinan, { 3: 9 }); // 2'de de yarım kare var
  assert.deepEqual(kayit.acilan[8], [1, 2]);
});

test('eski kayıt: çizilmemiş etkinlikteki yarım el aynı oyun ve zorlukta bir kareye geçer, el sürer', () => {
  for (const no of [3, 4, 5, 6, 7])
    for (const kare of hepsi) {
      const x = kareler(no)[kare];
      if (x.oyun !== 'spider') continue;
      const d = bellek();
      const el: YarimEl = { oyun: 'spider', zorluk: x.oyunZorluk as 1 | 2 | 4, masa: { ...spiderDagit(x.oyunZorluk as 1 | 2 | 4), hamle: 3 }, saniye: 12 };
      // Öbür karelerin yarısı açık; elin karesi kapalı
      etkinlikYaz(d, { ilk: T0, acilan: { [no]: hepsi.filter((i) => i !== kare && i % 2 === 0) }, sonradan: {}, yarim: {}, biten: {} });
      etkinlikYarimElYaz(d, { no, kare }, el);
      const yeniNo = eskiKaydiYenile(d)[no];
      const y = etkinlikYarimElOku(d);
      assert.equal(y?.no, yeniNo);
      assert.equal(y?.el.saniye, 12);
      assert.deepEqual([kareler(yeniNo)[y!.kare].oyun, kareler(yeniNo)[y!.kare].oyunZorluk], ['spider', x.oyunZorluk]);
      assert.ok(!etkinlikOku(d).acilan[yeniNo].includes(y!.kare));
    }
});
