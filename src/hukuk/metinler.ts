import type { Dil, MetinAnahtari } from '../metinler/index.ts';

// Hukuki taslak sayfalar (çıkışa hazırlık, 8 Aralık 2026): gizlilik politikası, kullanım koşulları, KVKK aydınlatma
// metni; lisanslar ve emeği geçenler. Yazılar src/metinler/tr.json ve en.json'da (hukuk.*, lisans.*). İçerik oyunun
// gerçekten yaptığından (docs/cikis-hazirlik.json → veriler); veri sorumlusu H. Kemal Gündoğdu (Kems Company) · contact@kems.company (Kemal, 14 Aralık 2026); destek e-postası Kems Company'nin kurumsal adresi (10 Aralık 2026).
// 14 Aralık 2026: gizlilik ve KVKK metinlerine mağaza sürümünün ödüllü reklamı (AdMob, AB'de onay formu, 13 yaş ve üstü)
// eklendi (DK Lite #109'daki metin; para modeli belge 5. bölüm); web sürümünde reklam yok.
// 25 Aralık 2026: oyun hiçbir ülkede kişiselleştirilmiş reklam istemez (Kemal'in 24 Aralık DK Lite kararı; cümleler DK Lite'tan).
// Hepsi "TASLAK · hukuki kontrol bekliyor". Oyun içinde Hakkında sayfası, web'de public/ altındaki düz sayfalar
// (src/hukuk/sayfa.ts; npm run hukuk → araclar/hukuk-uret.ts) aynı yazıları gösterir.

export type HukukiSayfa = 'gizlilik' | 'kosullar' | 'kvkk';
export const HUKUKI_SAYFALAR: HukukiSayfa[] = ['gizlilik', 'kosullar', 'kvkk'];

// Her sayfanın bölüm sayısı; bölüm n'in başlığı hukuk.<sayfa>.<n>.b, yazısı hukuk.<sayfa>.<n>.m
const BOLUM_SAYISI: Record<HukukiSayfa, number> = { gizlilik: 13, kosullar: 5, kvkk: 9 };

// Reklamı anlatan metinlerin en başındaki not (hukuk.kapaliTest; Kemal, 24 Aralık 2026). Reklamlı sürümle birlikte kalkar.
export const kapaliTestNotuVar = (s: HukukiSayfa) => s !== 'kosullar';

export const sayfaBasligi = (s: HukukiSayfa) => `hukuk.${s}.baslik` as MetinAnahtari;
export const bolumler = (s: HukukiSayfa): { b: MetinAnahtari; m: MetinAnahtari }[] =>
  Array.from({ length: BOLUM_SAYISI[s] }, (_, i) => ({
    b: `hukuk.${s}.${i + 1}.b` as MetinAnahtari,
    m: `hukuk.${s}.${i + 1}.m` as MetinAnahtari,
  }));

// "Web adresinde aç" (25 Aralık 2026, Kemal: gizlilik adresi kems.company). KVKK metni aynı sayfanın #kvkk bölümünde. Sitede Türkçe
// dışındaki diller İngilizce sayfayı açar. Kullanım koşullarının sitede sayfası yok; o, oyunun kendi web sayfasında durur.
const SITE = 'https://kems.company/';
export const WEB_KOKU = 'https://hkemal94.github.io/kart-oyunu/';
export const webAdresi = (s: HukukiSayfa, dil: Dil): string => {
  if (s === 'kosullar') return `${WEB_KOKU}kosullar.html`;
  const gizlilik = SITE + (dil === 'tr' ? 'cards-club/gizlilik/' : 'en/cards-club/privacy/');
  return s === 'kvkk' ? `${gizlilik}#kvkk` : gizlilik;
};

// Lisanslar ve emeği geçenler (docs/lisanslar.md'den; yeni kaynak eklenince buraya da satır girer)
export const LISANSLAR: { b: MetinAnahtari; m: MetinAnahtari }[] = [
  { b: 'lisans.yapim', m: 'lisans.yapim.m' },
  { b: 'lisans.poppins', m: 'lisans.poppins.m' },
  { b: 'lisans.react', m: 'lisans.react.m' },
  { b: 'lisans.capacitor', m: 'lisans.capacitor.m' },
  { b: 'lisans.yapimAraclari', m: 'lisans.yapimAraclari.m' },
  { b: 'lisans.kennard', m: 'lisans.kennard.m' },
  { b: 'lisans.sesler', m: 'lisans.sesler.m' },
  { b: 'lisans.kartlar', m: 'lisans.kartlar.m' },
  { b: 'lisans.ikon', m: 'lisans.ikon.m' },
  { b: 'lisans.logo', m: 'lisans.logo.m' },
  { b: 'lisans.pullar', m: 'lisans.pullar.m' },
];
