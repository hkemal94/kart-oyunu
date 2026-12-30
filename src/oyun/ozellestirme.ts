// Özelleştirme seçenekleri (Kemal, 1 Aralık 2026; referans karşılaştırması soru 10): Masa · Kartın önü ·
// Kartın arkası. Ekrandan ayrı; testleri testler/ozellestirme.test.ts. Bu dosyada yalnız oyunda zaten
// olan seçenekler var; yeni görsel, ad uydurulmaz. Yeni masa ya da deste gelince kozmetik kataloğuna
// (src/oyun/kozmetikler.json) bir satır eklenir.
//
// Her seçenek bir kilit durumu taşıyabilir. Kulüp etkinliğiyle açılan kart arkaları (Kemal, 1 Aralık 2026)
// etkinliğin ızgarası bitene kadar kilitli; bitince seçilebilir. Renk geçişli arkalar ve sade deste hep açık.
// Etkinlik kilidi web denemesinde de gerçek çalışır (12 paket destenin "web'de hepsi açık" kararı
// etkinlik arkaları için değişti; Kemal, 1 Aralık).
//
// Masa dokuları ve kazanma hareketleri (Kemal, 5 Aralık: "1, 2"): kulüp etkinlikleriyle VE çeyreğin büyük pulu kazanılınca açılır.
// Yeni ödül türü değil: aynı iki kapı (etkinlik ızgarası, büyük pul) bir kozmetiği daha açar. Gizli deneme anahtarı
// açıkken (src/oyun/deneme.ts) bu kilitlerin hepsi açık; kart arkaları yine etkinlikle açılır (deneme onları açmaz).
//
// Kozmetik kataloğu (Kemal, 8 Aralık 2026; belge 4.4): seçeneklerin listesi, sırası, varsayılanı ve açılma yolu
// src/oyun/kozmetikler.json'dan gelir; "oyunda: false" olan öğe burada hiç çıkmaz. Bu dosya yalnız kataloğu okur.

import {
  VARSAYILAN_AYARLAR,
  type Depo,
  type Deste,
  type KartOnu,
  type KazanmaHareketi,
  type MasaDokusu,
  type MasaRengi,
  etkinlikNo,
} from './oyuncuAyarlari.ts';
import { KATALOG, oyundakiler, type Acilis, type KozmetikGrubu, type KozmetikKatalogu } from './kozmetikKatalogu.ts';
import { acilanArkalar, etkinlikOku } from './etkinlik.ts';
import { PUL_ILK_YIL, gunlukOku, pulAylari } from './gunluk.ts';
import { denemeAcikMi } from './deneme.ts';
import { pulDurumu } from '../pul/seri.ts';

export type OzelTur = 'masa' | 'doku' | 'on' | 'arka' | 'hareket';
export const OZEL_TURLER: OzelTur[] = ['masa', 'doku', 'on', 'arka', 'hareket'];
// Ekrandaki sekmeler: doku, Masa sekmesinde rengin altında durur; kazanma hareketi kendi sekmesinde
export type OzelSekme = 'masa' | 'on' | 'arka' | 'hareket';
export const OZEL_SEKMELER: OzelSekme[] = ['arka', 'on', 'masa', 'hareket']; // Arka, Ön, Masa, Kutlama (Kemal, 30 Aralık 2026)

// Kilit: null ise açık. "etkinlik": o numaralı kulüp etkinliğinin ızgarası bitince açılır. "pul": oyuncu o
// kadar büyük pul (çeyreğin 4. pulu) kazanınca açılır. "yakinda": henüz oyunda olmayan tarz (Kartın önü → Düzada özel;
// 8 Aralık 2026), hiçbir yolla açılmaz; katalogda yok, yalnız ekranda yer tutar.
export type OzelKilit = null | { tur: 'etkinlik'; no: number } | { tur: 'pul'; sayi: number } | { tur: 'yakinda' };

export interface OzelSecenek {
  id: string;
  ad: string; // metin dosyasındaki anahtar
  adDeger?: number; // anahtardaki {0} (etkinlik arkasında etkinliğin sırası)
  kilit: OzelKilit;
}

// Kilitlerin o anki durumu: biten kulüp etkinlikleri, kazanılan büyük pul sayısı, deneme anahtarı
export interface KilitDurumu {
  etkinlikler: number[];
  buyukPul: number;
  deneme: boolean;
}
// Eski çağrılar yalnız biten etkinliklerin listesini verir
type KilitGirdisi = number[] | Partial<KilitDurumu>;
function durumu(g: KilitGirdisi = []): KilitDurumu {
  const d = Array.isArray(g) ? { etkinlikler: g } : g;
  return { etkinlikler: d.etkinlikler ?? [], buyukPul: d.buyukPul ?? 0, deneme: d.deneme ?? false };
}

// Özelleştirme sekmesi ↔ katalog grubu
export const KATALOG_GRUBU: Record<OzelTur, KozmetikGrubu> = {
  masa: 'masaRengi',
  doku: 'masaDokusu',
  on: 'kartOnu',
  arka: 'kartArkasi',
  hareket: 'kazanma',
};

// Katalogdaki açılış → ekrandaki kilit. Onaylı yollar (7 ve 8 Aralık 2026) katalogda: çuha baştan açık (varsayılan),
// taş 3. etkinlik, ahşap 1. büyük pul, keten 2. büyük pul; akış 2. etkinlik, damga 1. büyük pul (pul görüntüsü olduğu
// için; pul ödülü değil); kulüp etkinliği arkası kendi etkinliğiyle.
export function acilistanKilit(a: Acilis): OzelKilit {
  if (a.tur === 'etkinlik') return { tur: 'etkinlik', no: a.sira };
  if (a.tur === 'buyukPul') return { tur: 'pul', sayi: a.sira };
  return null;
}

// Seçeneğin ekrandaki adının metin anahtarı. Masa renklerinin adı yok: "Masa rengi 1" gibi sıra yalnız ekran okuyucu
// için. Doku, ön yüz ve hareket adları betimleyici; kozmetiğin adı değil.
function adi(tur: OzelTur, id: string, sira: number): Pick<OzelSecenek, 'ad' | 'adDeger'> {
  if (tur === 'masa') return { ad: 'ozel.masa.renk', adDeger: sira + 1 };
  if (tur === 'doku') return { ad: `ozel.doku.${id}` };
  if (tur === 'on') return { ad: `ozel.on.${id}` };
  if (tur === 'hareket') return { ad: `ozel.hareket.${id}` };
  const no = etkinlikNo(id);
  return no === null ? { ad: `ayar.deste.${id}` } : { ad: 'ozel.arka.etkinlik', adDeger: no };
}

// Her sekmenin oyundaki seçenekleri, kilitleri açılmamış hâliyle (katalogdaki sırayla)
export function katalogSecenekleri(tur: OzelTur, k: KozmetikKatalogu = KATALOG): OzelSecenek[] {
  return oyundakiler(KATALOG_GRUBU[tur], k).map((o, i) => ({ id: o.id, ...adi(tur, o.id, i), kilit: acilistanKilit(o.acilis) }));
}

export const OZEL_SECENEKLER: Record<OzelTur, OzelSecenek[]> = Object.fromEntries(
  OZEL_TURLER.map((t) => [t, katalogSecenekleri(t)]),
) as Record<OzelTur, OzelSecenek[]>;

// Kilit bugünkü duruma göre açıldı mı
export function kilitAcikMi(k: OzelKilit, g: KilitGirdisi = []): boolean {
  if (k === null) return true;
  if (k.tur === 'yakinda') return false;
  const d = durumu(g);
  if (k.tur === 'etkinlik') return d.etkinlikler.includes(k.no);
  return d.buyukPul >= k.sayi;
}

// Bir sekmenin seçenekleri, kilitleri bugünkü duruma göre. Kartın arkasında desteleri kulüp etkinliklerinin
// arkaları izler (katalogdaki sıra); deneme anahtarı kart arkalarını açmaz, öbür kilitleri açar.
// k: başka bir katalog (yalnız testler; oyun her zaman src/oyun/kozmetikler.json'u okur)
export function secenekler(tur: OzelTur, g: KilitGirdisi = [], k?: KozmetikKatalogu): OzelSecenek[] {
  const d = durumu(g);
  const denemeAcar = d.deneme && tur !== 'arka';
  return (k ? katalogSecenekleri(tur, k) : OZEL_SECENEKLER[tur]).map((s) => (denemeAcar || kilitAcikMi(s.kilit, d) ? { ...s, kilit: null } : s));
}

export const acikMi = (s: OzelSecenek) => s.kilit === null;

// Seçili seçenek: kartın arkası ayarlardaki deste, masa ayarlardaki renk, doku ayardaki doku, ön yüz ayardaki çeşit
export function seciliId(
  tur: OzelTur,
  deste: Deste,
  masa: MasaRengi = VARSAYILAN_AYARLAR.masa,
  on: KartOnu = VARSAYILAN_AYARLAR.on,
  doku: MasaDokusu = VARSAYILAN_AYARLAR.doku,
  kazanma: KazanmaHareketi = VARSAYILAN_AYARLAR.kazanma,
): string {
  if (tur === 'arka') return deste;
  if (tur === 'hareket') return kazanma;
  if (tur === 'masa') return masa;
  if (tur === 'doku') return doku;
  return on;
}

// Seçilebilir mi: kilitli seçenek seçilmez
export function secilirMi(tur: OzelTur, id: string, g: KilitGirdisi = []): boolean {
  const s = secenekler(tur, g).find((x) => x.id === id);
  return !!s && acikMi(s);
}

// Kayıtlı seçim kilitliyse ya da katalogda oyundan çıkarıldıysa (ör. kayıt silindi, deneme anahtarı kapandı)
// varsayılana döner (varsayılanlar katalogda: lacivert arka, lacivert masa, iri ve sade ön, çuha, yelpaze)
export const gecerliDeste = (d: Deste, g: KilitGirdisi = []): Deste => (secilirMi('arka', d, g) ? d : VARSAYILAN_AYARLAR.deste);
export const gecerliMasa = (r: MasaRengi, g: KilitGirdisi = []): MasaRengi => (secilirMi('masa', r, g) ? r : VARSAYILAN_AYARLAR.masa);
export const gecerliOn = (o: KartOnu, g: KilitGirdisi = []): KartOnu => (secilirMi('on', o, g) ? o : VARSAYILAN_AYARLAR.on);
export const gecerliDoku = (d: MasaDokusu, g: KilitGirdisi = []): MasaDokusu => (secilirMi('doku', d, g) ? d : VARSAYILAN_AYARLAR.doku);
export const gecerliHareket = (h: KazanmaHareketi, g: KilitGirdisi = []): KazanmaHareketi =>
  secilirMi('hareket', h, g) ? h : VARSAYILAN_AYARLAR.kazanma;

// Kilitlerin bugünkü durumu telefonun kayıtlarından: biten etkinlikler, kazanılan büyük pullar
// (günlük mücadelenin tamamlanan aylarından, src/pul), deneme anahtarı
export function kilitDurumuOku(depo: Depo, bugun: string): KilitDurumu {
  const aylar = pulAylari(gunlukOku(depo));
  return {
    etkinlikler: acilanArkalar(etkinlikOku(depo)),
    buyukPul: pulDurumu(aylar, bugun, PUL_ILK_YIL).buyukPul,
    deneme: denemeAcikMi(depo),
  };
}
