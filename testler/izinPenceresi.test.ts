// Emülatör denemesi Google'ın Avrupa izni penceresini yalnız başlığı ve "Consent" düğmesi birlikte görünürse tanır
// (araclar/android/ortak.mjs → izinPenceresi). Düğümler 30 Aralık 2026'daki gerçek ekran ağacından kısaltıldı.
import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error tipsiz deneme betiği
import { izinPenceresi } from '../araclar/android/ortak.mjs';

const dugum = (sinif: string, yazi: string, tik: boolean, sinir: string) => `<node index="0" text="${yazi}" resource-id="" class="${sinif}" package="company.kems.cardsclub" content-desc="" clickable="${tik}" bounds="${sinir}" />`;
const BASLIK = dugum('android.widget.TextView', 'Publisher Test Ads asks for your consent to use your personal data to:', false, '[118,511][963,627]');
const CONSENT = dugum('android.widget.Button', 'Consent', true, '[97,1603][984,1708]');
const HAYIR = dugum('android.widget.Button', 'Do not consent', true, '[97,1745][984,1850]');
const GIRIS = dugum('android.widget.Button', 'Start', true, '[393,1737][690,1868]');

test('izin penceresi: başlık ve Consent birlikteyse düğmenin ortası', () => {
  assert.deepEqual(izinPenceresi(`<hierarchy>${BASLIK}${CONSENT}${HAYIR}</hierarchy>`), { x: 541, y: 1656 });
});

test('izin penceresi: biri eksikse ya da oyunun girişiyse tanınmaz', () => {
  assert.equal(izinPenceresi(`<hierarchy>${BASLIK}${HAYIR}</hierarchy>`), null); // "Do not consent" Consent sayılmaz
  assert.equal(izinPenceresi(`<hierarchy>${CONSENT}${HAYIR}</hierarchy>`), null);
  assert.equal(izinPenceresi(`<hierarchy>${GIRIS}</hierarchy>`), null);
  assert.equal(izinPenceresi(''), null);
});
