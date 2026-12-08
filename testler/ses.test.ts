// Ses ve titreşim modülünün ve yeni ayarların testleri (çıkışa hazırlık, 8 Aralık 2026). Çalıştırma: npm test
import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calinacakDosya,
  DAGITMA_TIKI,
  dagitmaTikSuresi,
  dagitmaTitresimi,
  dagitmaTitresiminiDurdur,
  dagitmaZamanlari,
  kanalDuzeyi,
  KAZANMA_DESENI,
  MUZIK_DOSYALARI,
  olay,
  SES_DOSYALARI,
  sesAyarla,
  titresimDeseni,
  type SesAyari,
} from '../src/ses/ses.ts';
import { DAGITIM_ADIMI, HAREKET, SPIDER_ILK_DAGITIM, toplamSure } from '../src/kart/hareket.ts';
import { AYAR_ANAHTARI, ayarlariOku, ayarlariYaz, hareketAzaltilir, VARSAYILAN_AYARLAR, type Depo } from '../src/oyun/oyuncuAyarlari.ts';

const acik: SesAyari = { muzik: true, efekt: true, seviye: 100, titresim: true };
const bellek = (): Depo => {
  const v = new Map<string, string>();
  return { getItem: (k) => v.get(k) ?? null, setItem: (k, d) => void v.set(k, d) };
};

test('ses dosyası yokken oyun sessiz (DENEME listeleri boş)', () => {
  assert.deepEqual(SES_DOSYALARI, { kart: [], eslesme: [], kazanma: [] });
  assert.equal(MUZIK_DOSYALARI.length, 0);
  assert.equal(calinacakDosya(acik, 'kart'), null);
});

test('kanal kapalıysa ya da seviye 0 ise hiçbir şey çalmaz', () => {
  const liste = { kart: ['a.mp3', 'b.mp3'], eslesme: ['e.mp3'], kazanma: [] };
  assert.equal(calinacakDosya(acik, 'kart', liste, 0), 'a.mp3');
  assert.equal(calinacakDosya(acik, 'kart', liste, 1), 'b.mp3');
  assert.equal(calinacakDosya({ ...acik, efekt: false }, 'kart', liste), null);
  assert.equal(calinacakDosya({ ...acik, seviye: 0 }, 'eslesme', liste), null);
  assert.equal(kanalDuzeyi({ ...acik, muzik: false }, 'muzik'), 0);
  assert.equal(kanalDuzeyi({ ...acik, seviye: 50 }, 'efekt'), 0.5);
  assert.equal(kanalDuzeyi({ ...acik, seviye: 140 }, 'efekt'), 1);
});

test('titreşim kapalıysa desen yok', () => {
  assert.equal(titresimDeseni({ ...acik, titresim: false }, 'kazanma'), null);
  assert.notEqual(titresimDeseni(acik, 'kazanma'), null);
});

test('ses seviyesi, yazı boyu ve animasyon saklanır; bozuk değer varsayılana döner', () => {
  assert.equal(VARSAYILAN_AYARLAR.yaziBoyu, 'normal');
  assert.equal(VARSAYILAN_AYARLAR.animasyon, 'sistem');
  const depo = bellek();
  const a = { ...VARSAYILAN_AYARLAR, sesSeviyesi: 35, yaziBoyu: 'buyuk' as const, animasyon: 'acik' as const };
  ayarlariYaz(depo, a);
  assert.deepEqual(ayarlariOku(depo), a);
  depo.setItem(AYAR_ANAHTARI, JSON.stringify({ sesSeviyesi: 300, yaziBoyu: 'dev', animasyon: 'belki' }));
  const o = ayarlariOku(depo);
  assert.equal(o.sesSeviyesi, VARSAYILAN_AYARLAR.sesSeviyesi);
  assert.equal(o.yaziBoyu, 'normal');
  assert.equal(o.animasyon, 'sistem');
});

test('animasyonları azalt: sistem telefonu izler, açık hep azaltır, kapalı hiç azaltmaz', () => {
  assert.equal(hareketAzaltilir('sistem', true), true);
  assert.equal(hareketAzaltilir('sistem', false), false);
  assert.equal(hareketAzaltilir('acik', false), true);
  assert.equal(hareketAzaltilir('kapali', true), false);
});

// Dağıtma ve kazanma titreşimi (Kemal onaylı, 8 Aralık 2026)
const KLONDIKE_ILK_DAGITIM = 28;
const SPIDER_DESTE_DAGITIMI = 10;

// Sahte titreşim: navigator.vibrate çağrılarını sahte saatle birlikte kaydeder
function sahteTitresim() {
  const cagrilar: { t: number; desen: number | number[] }[] = [];
  let simdi = 0;
  const onceki = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { vibrate: (d: number | number[]) => (cagrilar.push({ t: simdi, desen: d }), true) },
  });
  mock.timers.enable({ apis: ['setTimeout'] });
  return {
    cagrilar,
    // Milisaniye milisaniye ilerler: her çağrının anı kaydedilir
    ilerlet(ms: number) {
      for (let i = 0; i < ms; i++) {
        simdi++;
        mock.timers.tick(1);
      }
    },
    kapat() {
      dagitmaTitresiminiDurdur();
      mock.timers.reset();
      if (onceki) Object.defineProperty(globalThis, 'navigator', onceki);
      else delete (globalThis as { navigator?: unknown }).navigator;
    },
  };
}

test('dağıtma tıkı çok kısa ve art arda kartlarda üst üste binmez', () => {
  assert.ok(DAGITMA_TIKI >= 6 && DAGITMA_TIKI <= 8);
  assert.equal(dagitmaTikSuresi(DAGITIM_ADIMI), DAGITMA_TIKI);
  assert.ok(DAGITMA_TIKI < DAGITIM_ADIMI);
  const z = dagitmaZamanlari(SPIDER_ILK_DAGITIM, DAGITIM_ADIMI, HAREKET.ucus);
  for (let i = 1; i < z.length; i++) assert.ok(z[i] - z[i - 1] > DAGITMA_TIKI, `kart ${i}`);
  // Adım çok kısalırsa tık kısalır, yine binmez
  assert.ok(dagitmaTikSuresi(10) * 2 <= 10);
});

test('dağıtma tıkları her kartın masaya düştüğü ana denk gelir (hareketle aynı zamanlama)', () => {
  const z = dagitmaZamanlari(SPIDER_ILK_DAGITIM, DAGITIM_ADIMI, HAREKET.ucus);
  assert.equal(z.length, SPIDER_ILK_DAGITIM);
  assert.equal(z[0], HAREKET.ucus);
  assert.equal(z[z.length - 1], Math.round(toplamSure(SPIDER_ILK_DAGITIM, DAGITIM_ADIMI, HAREKET.ucus)));
});

for (const [ad, adet] of [
  ['Spider açılışı', SPIDER_ILK_DAGITIM],
  ['Spider "Dağıt"', SPIDER_DESTE_DAGITIMI],
  ['klasik açılışı', KLONDIKE_ILK_DAGITIM],
] as const) {
  test(`sahte titreşim: ${ad} kart sayısı kadar tık (${adet})`, () => {
    const s = sahteTitresim();
    try {
      sesAyarla(acik);
      dagitmaTitresimi(adet, DAGITIM_ADIMI, HAREKET.ucus);
      assert.equal(s.cagrilar.length, 0); // ilk kart henüz düşmedi
      s.ilerlet(toplamSure(adet, DAGITIM_ADIMI, HAREKET.ucus) + 10);
      assert.equal(s.cagrilar.length, adet);
      assert.ok(s.cagrilar.every((c) => c.desen === DAGITMA_TIKI));
      // Her tık kartın masaya düştüğü anda (uçuşun bittiği an)
      assert.deepEqual(
        s.cagrilar.map((c) => c.t),
        dagitmaZamanlari(adet, DAGITIM_ADIMI, HAREKET.ucus),
      );
    } finally {
      s.kapat();
    }
  });
}

test('sahte titreşim: kazanınca bir kutlama; titreşim kapalıyken dağıtma ve kazanma sessiz', () => {
  const s = sahteTitresim();
  try {
    sesAyarla(acik);
    olay('kazanma');
    assert.equal(s.cagrilar.length, 1);
    assert.deepEqual(s.cagrilar[0].desen, KAZANMA_DESENI);
    sesAyarla({ ...acik, titresim: false });
    olay('kazanma');
    dagitmaTitresimi(SPIDER_ILK_DAGITIM, DAGITIM_ADIMI, HAREKET.ucus);
    s.ilerlet(5000);
    assert.equal(s.cagrilar.length, 1);
  } finally {
    sesAyarla(acik);
    s.kapat();
  }
});

test('yeni dağıtım yarım kalanı durdurur (tıklar karışmaz)', () => {
  const s = sahteTitresim();
  try {
    sesAyarla(acik);
    dagitmaTitresimi(SPIDER_ILK_DAGITIM, DAGITIM_ADIMI, HAREKET.ucus);
    s.ilerlet(HAREKET.ucus + 1); // ilk kart düştü
    assert.equal(s.cagrilar.length, 1);
    dagitmaTitresimi(KLONDIKE_ILK_DAGITIM, DAGITIM_ADIMI, HAREKET.ucus);
    s.ilerlet(5000);
    assert.equal(s.cagrilar.length, 1 + KLONDIKE_ILK_DAGITIM);
  } finally {
    s.kapat();
  }
});

test('kazanma kutlaması belirgin ama abartısız; titreşim varsayılan açık', () => {
  assert.equal(KAZANMA_DESENI.length % 2, 1); // titreşimle başlar, titreşimle biter
  const toplam = KAZANMA_DESENI.reduce((t, d) => t + d, 0);
  assert.ok(toplam <= 300, `toplam ${toplam} ms`);
  assert.equal(VARSAYILAN_AYARLAR.titresim, true);
});
