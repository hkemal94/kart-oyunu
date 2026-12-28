// Ayarlar ve iki dilin testleri (yol haritası, 5. paket). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  AYAR_ANAHTARI,
  ayarlariOku,
  ayarlariYaz,
  ilkDil,
  VARSAYILAN_AYARLAR,
  gorunenTema,
  type Depo,
} from '../src/oyun/oyuncuAyarlari.ts';
import { dilSec, m, sayi, seciliDil } from '../src/metinler/index.ts';
import tr from '../src/metinler/tr.json' with { type: 'json' };
import en from '../src/metinler/en.json' with { type: 'json' };
import pt from '../src/metinler/pt.json' with { type: 'json' };
import kkmAyarlari from '../src/oyun/ayarlar.json' with { type: 'json' };
import { HAK_BASLANGICI } from '../src/oyun/haklar.ts';
import { PUAN_SAYILARI } from '../src/kart/puan.ts';

const bellek = (): Depo & { veri: Map<string, string> } => {
  const veri = new Map<string, string>();
  return { veri, getItem: (k) => veri.get(k) ?? null, setItem: (k, v) => void veri.set(k, v) };
};

test('ayar yoksa varsayılanlar gelir', () => {
  assert.deepEqual(ayarlariOku(bellek()), VARSAYILAN_AYARLAR);
});

test('oynanamayan kartları koyulaştır: varsayılanı açık, kapatılınca saklanır (Kemal, 15 Kasım)', () => {
  assert.equal(VARSAYILAN_AYARLAR.koyulastir, true);
  const depo = bellek();
  ayarlariYaz(depo, { ...VARSAYILAN_AYARLAR, koyulastir: false });
  assert.equal(ayarlariOku(depo).koyulastir, false);
  // Eski kayıtta alan yoksa açık gelir
  depo.setItem(AYAR_ANAHTARI, JSON.stringify({ solEl: true }));
  assert.equal(ayarlariOku(depo).koyulastir, true);
});

test('ayarlar saklanır ve yeniden açılınca aynen okunur', () => {
  const depo = bellek();
  const a = { ...VARSAYILAN_AYARLAR, solEl: true, sayaclariGizle: true, puaniGoster: false, ses: false, dil: 'en' as const };
  ayarlariYaz(depo, a);
  assert.ok(depo.veri.has(AYAR_ANAHTARI));
  assert.deepEqual(ayarlariOku(depo), a);
});

test('bozuk ya da eksik kayıt varsayılana döner', () => {
  const depo = bellek();
  depo.setItem(AYAR_ANAHTARI, '{bozuk');
  assert.deepEqual(ayarlariOku(depo), VARSAYILAN_AYARLAR);
  depo.setItem(AYAR_ANAHTARI, JSON.stringify({ solEl: 'evet', dil: 'de', titresim: false }));
  const o = ayarlariOku(depo);
  assert.equal(o.solEl, false);
  assert.equal(o.dil, null);
  assert.equal(o.titresim, false);
  assert.equal(o.deste, 'gecis-lacivert');
});

test('deste: varsayılan lacivert renk geçişli arka; sade seçilince saklanır; eski kayıttaki sade varsayılana döner (24 Kasım)', () => {
  assert.equal(VARSAYILAN_AYARLAR.deste, 'gecis-lacivert');
  const depo = bellek();
  ayarlariYaz(depo, { ...VARSAYILAN_AYARLAR, deste: 'sade' });
  assert.equal(ayarlariOku(depo).deste, 'sade');
  ayarlariYaz(depo, { ...VARSAYILAN_AYARLAR, deste: 'gecis-kiremit' });
  assert.equal(ayarlariOku(depo).deste, 'gecis-kiremit');
  // Sürek destesinden önceki kayıt: sade tek seçenekti, seçilmiş sayılmaz
  depo.setItem(AYAR_ANAHTARI, JSON.stringify({ solEl: true, deste: 'sade' }));
  assert.equal(ayarlariOku(depo).deste, 'gecis-lacivert');
});

test('Bal · kafes ve Gri-lacivert · halka kalktı (22 Aralık 2026): seçili kayıt varsayılana döner, öbür ayarlar kalır', () => {
  for (const eski of ['gecis-bal', 'gecis-gri']) {
    const depo = bellek();
    ayarlariYaz(depo, { ...VARSAYILAN_AYARLAR, solEl: true, masa: 'cam', deste: eski as never });
    const o = ayarlariOku(depo);
    assert.equal(o.deste, 'gecis-lacivert', eski);
    assert.equal(o.solEl, true);
    assert.equal(o.masa, 'cam');
    // Ayarlar yeniden saklanınca eski seçim geri gelmez
    ayarlariYaz(depo, o);
    assert.equal(ayarlariOku(depo).deste, 'gecis-lacivert');
  }
});

test('Sürek destesi kalktı (8 Aralık 2026): Sürek seçili kayıt bozulmadan varsayılana döner, öbür ayarlar kalır', () => {
  const depo = bellek();
  depo.setItem(
    AYAR_ANAHTARI,
    JSON.stringify({ deste: 'surek', desteSurumu: 2, surekDesen: 'e3', surekRenk: 'yesil-bal', solEl: true, masa: 'cam' }),
  );
  const o = ayarlariOku(depo);
  assert.equal(o.deste, 'gecis-lacivert');
  assert.equal(o.solEl, true);
  assert.equal(o.masa, 'cam');
  assert.ok(!('surekDesen' in o) && !('surekRenk' in o));
});

test('saklamaya izin vermeyen tarayıcıda oyun durmaz', () => {
  const depo: Depo = {
    getItem: () => {
      throw new Error('yok');
    },
    setItem: () => {
      throw new Error('yok');
    },
  };
  assert.deepEqual(ayarlariOku(depo), VARSAYILAN_AYARLAR);
  assert.doesNotThrow(() => ayarlariYaz(depo, VARSAYILAN_AYARLAR));
});

test('açılış dili: adres, sonra seçilen dil, sonra telefonun dili', () => {
  assert.equal(ilkDil('?dil=en', 'tr', 'tr-TR'), 'en');
  assert.equal(ilkDil('', 'en', 'tr-TR'), 'en');
  assert.equal(ilkDil('', null, 'tr-TR'), 'tr');
  assert.equal(ilkDil('', null, 'de-DE'), 'en');
  assert.equal(ilkDil('?dil=fr', null, 'tr'), 'tr');
  for (const t of ['pt-BR', 'pt-PT', 'pt', 'PT-br']) assert.equal(ilkDil('', null, t), 'pt', t);
  assert.equal(ilkDil('?dil=pt', 'tr', 'tr-TR'), 'pt');
  assert.equal(ilkDil('', 'tr', 'pt-BR'), 'tr');
});

test('dil değişince bütün yazılar ve sayı biçimi anında değişir', () => {
  dilSec('tr');
  assert.equal(seciliDil(), 'tr');
  assert.equal(m('masa.geriAl'), 'Geri al');
  assert.equal(m('masa.baslik', 2), 'Spider · 2 renk');
  assert.equal(sayi(1240), '1.240');
  dilSec('en');
  assert.equal(seciliDil(), 'en');
  assert.equal(m('masa.geriAl'), 'Undo');
  assert.equal(m('masa.baslik', 2), 'Spider · 2-suit');
  assert.equal(m('ayar.baslik'), 'Settings');
  assert.equal(sayi(1240), '1,240');
  dilSec('pt');
  assert.equal(m('masa.geriAl'), 'Desfazer');
  assert.equal(sayi(1240), '1.240');
  // Tekil ve çoğul
  assert.equal(m('secim.cekme', 1), '1 carta');
  assert.equal(m('secim.cekme', 3), '3 cartas');
  assert.equal(m('etkinlik.kisaGun', 1), 'Falta 1 dia');
  assert.equal(m('etkinlik.kisaGun', 13), 'Faltam 13 dias');
  dilSec('tr');
});

test('üç dil dosyasında aynı anahtarlar ve aynı değer yerleri var, hiçbiri boş değil', () => {
  const yerler = (y: string) => [...new Set([...y.matchAll(/\{(\d)[}|]/g)].map((x) => x[1]))].sort();
  for (const d of [en, pt] as Record<string, string>[]) {
    assert.deepEqual(Object.keys(d).sort(), Object.keys(tr).sort());
    for (const [k, v] of Object.entries(d)) {
      assert.ok(v.trim(), k);
      assert.deepEqual(yerler(v), yerler((tr as Record<string, string>)[k]), k);
    }
  }
});

test('kart köşe harfleri üç dilde de A, J, Q, K (belge 7: karar Kemal\'in)', () => {
  for (const s of [tr, en, pt]) {
    assert.deepEqual([s['kart.deger.1'], s['kart.deger.11'], s['kart.deger.12'], s['kart.deger.13']], ['A', 'J', 'Q', 'K']);
  }
});

// KKM'nin Ayarlar sekmesindeki dosya (src/oyun/ayarlar.json): oyun sayıları buradan okur
type KkmAyar = { deger: unknown };
const bolumler = (kkmAyarlari as { bolumler: Record<string, { ayarlar: Record<string, KkmAyar> }> }).bolumler;
const deger = (b: string, k: string) => bolumler[b].ayarlar[k].deger;

test('KKM ayar dosyasında yalnız sayı değerleri var', () => {
  for (const [b, bolum] of Object.entries(bolumler)) {
    for (const [k, a] of Object.entries(bolum.ayarlar)) assert.equal(typeof a.deger, 'number', `${b}.${k}`);
  }
});

test('oyun geri al hakkını ve puan sayılarını KKM ayar dosyasından okur', () => {
  assert.deepEqual(HAK_BASLANGICI, { geriAl: deger('yardimcilar', 'geriAlHak'), ipucu: deger('yardimcilar', 'ipucuHak') });
  for (const k of Object.keys(PUAN_SAYILARI) as (keyof typeof PUAN_SAYILARI)[]) assert.equal(PUAN_SAYILARI[k], deger('puan', k));
  // Formül a seçildi (Kemal, 16 Kasım): aday seçimi ve b, c bölümleri dosyada yok
  assert.deepEqual(Object.keys(bolumler.puan.ayarlar).sort(), ['enAz', 'hamleBasi', 'saniyeBasi', 'taban']);
  assert.ok(!('puanA' in bolumler) && !('puanB' in bolumler) && !('puanC' in bolumler));
});

test('kartın seti: Spider\'da ilk dört dizi 1. set, son dördü 2. set; klasik solitaire 1. set (24 Kasım)', async () => {
  const { kartSeti } = await import('../src/kart/kart.ts');
  const { spiderKartlari } = await import('../src/kart/spider.ts');
  for (const renk of [1, 2, 4] as const) {
    const setler = spiderKartlari(renk).map((k) => kartSeti(k.id));
    assert.equal(setler.filter((s) => s === 1).length, 52);
    assert.equal(setler.filter((s) => s === 2).length, 52);
  }
  assert.equal(kartSeti('kupa-13'), 1);
  assert.equal(kartSeti(undefined), 1);
});

// Masa rengi (Kemal, 5 Aralık): varsayılan bugünkü lacivert; seçilen renk saklanır; bilinmeyen değer varsayılana döner
test('masa rengi: varsayılan lacivert, seçilen saklanır, bozuk değer lacivert olur', async () => {
  const { MASALAR, MASA_RENKLERI } = await import('../src/oyun/oyuncuAyarlari.ts');
  assert.equal(VARSAYILAN_AYARLAR.masa, 'lacivert');
  assert.equal(MASA_RENKLERI.lacivert, '#0e1c4f');
  assert.ok(MASALAR.length >= 2 && MASALAR.length <= 5);
  const depo = bellek();
  ayarlariYaz(depo, { ...VARSAYILAN_AYARLAR, masa: 'cuha' });
  assert.equal(ayarlariOku(depo).masa, 'cuha');
  depo.setItem(AYAR_ANAHTARI, JSON.stringify({ masa: 'mor', desteSurumu: 2 }));
  assert.equal(ayarlariOku(depo).masa, 'lacivert');
});

test('kartın önü: varsayılan iri ve sade; seçilen tarz ve dört renk saklanır, bilinmeyen değer varsayılana döner (8 Aralık 2026)', () => {
  assert.equal(VARSAYILAN_AYARLAR.on, 'iri');
  assert.equal(VARSAYILAN_AYARLAR.dortRenk, false);
  const depo = bellek();
  ayarlariYaz(depo, { ...VARSAYILAN_AYARLAR, on: 'duz', dortRenk: true });
  assert.deepEqual([ayarlariOku(depo).on, ayarlariOku(depo).dortRenk], ['duz', true]);
  depo.setItem(AYAR_ANAHTARI, JSON.stringify({ on: 'altin' }));
  assert.deepEqual([ayarlariOku(depo).on, ayarlariOku(depo).dortRenk], ['iri', false]);
});

test('kartın önü: eski seçimler (Sade, İri köşeli, dört renkli çeşitler) yeni tarza eşlenir, dört renk korunur', () => {
  const depo = bellek();
  const oku = (on: string) => {
    depo.setItem(AYAR_ANAHTARI, JSON.stringify({ ...VARSAYILAN_AYARLAR, on, dortRenk: undefined }));
    const a = ayarlariOku(depo);
    return [a.on, a.dortRenk];
  };
  assert.deepEqual(oku('sade'), ['iri', false]);
  assert.deepEqual(oku('iriKose'), ['iri', false]);
  assert.deepEqual(oku('dortRenk'), ['iri', true]);
  assert.deepEqual(oku('dortRenkIri'), ['iri', true]);
  // Öbür ayarlar eşlemeden etkilenmez
  depo.setItem(AYAR_ANAHTARI, JSON.stringify({ on: 'dortRenk', masa: 'cam', solEl: true }));
  const a = ayarlariOku(depo);
  assert.deepEqual([a.on, a.dortRenk, a.masa, a.solEl], ['iri', true, 'cam', true]);
});

test('masa dokusu: varsayılan çuha; seçilen saklanır, bilinmeyen çuha olur (8 Aralık 2026)', () => {
  assert.equal(VARSAYILAN_AYARLAR.doku, 'cuha');
  const depo = bellek();
  ayarlariYaz(depo, { ...VARSAYILAN_AYARLAR, doku: 'ahsap' });
  assert.equal(ayarlariOku(depo).doku, 'ahsap');
  depo.setItem(AYAR_ANAHTARI, JSON.stringify({ doku: 'mermer' }));
  assert.equal(ayarlariOku(depo).doku, 'cuha');
  // Bu sürümden önce yazılmış "düz" seçim sayılmaz (her kayıtta yazıyordu): çuhaya döner
  depo.setItem(AYAR_ANAHTARI, JSON.stringify({ doku: 'duz', desteSurumu: 2 }));
  assert.equal(ayarlariOku(depo).doku, 'cuha');
  // Öbür seçilmiş dokular korunur; bu sürümle düz seçen düzde kalır
  depo.setItem(AYAR_ANAHTARI, JSON.stringify({ doku: 'tas', desteSurumu: 2 }));
  assert.equal(ayarlariOku(depo).doku, 'tas');
  ayarlariYaz(depo, { ...VARSAYILAN_AYARLAR, doku: 'duz' });
  assert.equal(ayarlariOku(depo).doku, 'duz');
});

test('tema: varsayılan sistem; seçilen saklanır, bilinmeyen sistem olur; sistem telefonu izler (8 Aralık 2026)', () => {
  assert.equal(VARSAYILAN_AYARLAR.tema, 'sistem');
  const depo = bellek();
  ayarlariYaz(depo, { ...VARSAYILAN_AYARLAR, tema: 'koyu' });
  assert.equal(ayarlariOku(depo).tema, 'koyu');
  depo.setItem(AYAR_ANAHTARI, JSON.stringify({ tema: 'mor' }));
  assert.equal(ayarlariOku(depo).tema, 'sistem');
  assert.equal(gorunenTema('sistem', true), 'koyu');
  assert.equal(gorunenTema('sistem', false), 'acik');
  assert.equal(gorunenTema('acik', true), 'acik');
  assert.equal(gorunenTema('koyu', false), 'koyu');
});

test('kazanma hareketi: varsayılan yelpaze; seçilen saklanır, bilinmeyen yelpaze olur (5 Aralık)', () => {
  assert.equal(VARSAYILAN_AYARLAR.kazanma, 'yelpaze');
  const depo = bellek();
  ayarlariYaz(depo, { ...VARSAYILAN_AYARLAR, kazanma: 'yok' });
  assert.equal(ayarlariOku(depo).kazanma, 'yok');
  depo.setItem(AYAR_ANAHTARI, JSON.stringify({ kazanma: 'havai-fisek' }));
  assert.equal(ayarlariOku(depo).kazanma, 'yelpaze');
});
