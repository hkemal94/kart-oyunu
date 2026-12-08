// Ses ve titreşim modülünün ve yeni ayarların testleri (çıkışa hazırlık, 8 Aralık 2026). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calinacakDosya, kanalDuzeyi, MUZIK_DOSYALARI, SES_DOSYALARI, titresimDeseni, type SesAyari } from '../src/ses/ses.ts';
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
