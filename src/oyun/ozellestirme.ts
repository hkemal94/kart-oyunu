// Özelleştirme seçenekleri (Kemal, 1 Aralık 2026; referans karşılaştırması soru 10): Masa · Kartın önü ·
// Kartın arkası. Ekrandan ayrı; testleri testler/ozellestirme.test.ts. Bu dosyada yalnız oyunda zaten
// olan seçenekler var; yeni görsel, ad uydurulmaz. Yeni masa ya da deste gelince buraya bir satır eklenir.
//
// Her seçenek bir kilit durumu taşıyabilir. Kulüp etkinliğiyle açılan kart arkaları (Kemal, 1 Aralık 2026)
// etkinliğin ızgarası bitene kadar kilitli; bitince seçilebilir. Renk geçişli arkalar ve sade deste hep açık.
// Etkinlik kilidi web denemesinde de gerçek çalışır (12 paket destenin "web'de hepsi açık" kararı
// etkinlik arkaları için değişti; Kemal, 1 Aralık).
//
// Masa dokuları ve kazanma hareketleri (Kemal, 5 Aralık: "1, 2"): kulüp etkinlikleriyle VE çeyreğin büyük pulu kazanılınca açılır.
// Yeni ödül türü değil: aynı iki kapı (etkinlik ızgarası, büyük pul) bir kozmetiği daha açar. Hangisinin hangi
// yoldan açıldığı aşağıda (Kemal onaylı, 7 Aralık 2026). Gizli deneme anahtarı açıkken (src/oyun/deneme.ts) bu
// yeni kilitlerin hepsi açık; kulüp etkinliği arkaları yine etkinlikle açılır (deneme onları açmaz).

import {
  DESTELER,
  KART_ONLERI,
  KAZANMA_HAREKETLERI,
  MASALAR,
  MASA_DOKULARI,
  VARSAYILAN_AYARLAR,
  etkinlikArkasi,
  etkinlikNo,
  type Depo,
  type Deste,
  type KartOnu,
  type KazanmaHareketi,
  type MasaDokusu,
  type MasaRengi,
} from './oyuncuAyarlari.ts';
import { ETKINLIKLER, acilanArkalar, etkinlikOku } from './etkinlik.ts';
import { PUL_ILK_YIL, gunlukOku, pulAylari } from './gunluk.ts';
import { denemeAcikMi } from './deneme.ts';
import { pulDurumu } from '../pul/seri.ts';

export type OzelTur = 'masa' | 'doku' | 'on' | 'arka' | 'hareket';
export const OZEL_TURLER: OzelTur[] = ['masa', 'doku', 'on', 'arka', 'hareket'];
// Ekrandaki sekmeler: doku, Masa sekmesinde rengin altında durur; kazanma hareketi kendi sekmesinde
export type OzelSekme = 'masa' | 'on' | 'arka' | 'hareket';
export const OZEL_SEKMELER: OzelSekme[] = ['masa', 'on', 'arka', 'hareket'];

// Kilit: null ise açık. "etkinlik": o numaralı kulüp etkinliğinin ızgarası bitince açılır. "pul": oyuncu o
// kadar büyük pul (çeyreğin 4. pulu) kazanınca açılır.
export type OzelKilit = null | { tur: 'etkinlik'; no: number } | { tur: 'pul'; sayi: number };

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

// Kemal onaylı (7 Aralık 2026): masa dokularının açılma yolu. Taş etkinlikle, ahşap ve keten büyük pulla; ilk büyük
// pul en erken bir çeyrek (üç ay) sürer. Çuha 8 Aralık'tan beri varsayılan ve en baştan açık (Kemal: "haklısın";
// eskiden 1. etkinlikle açılırdı).
export const DOKU_KILITLERI: Record<MasaDokusu, OzelKilit> = {
  duz: null,
  cuha: null,
  ahsap: { tur: 'pul', sayi: 1 },
  tas: { tur: 'etkinlik', no: 3 },
  keten: { tur: 'pul', sayi: 2 },
};

// Kemal onaylı (7 Aralık 2026): kazanma hareketlerinin açılma yolu; aynı iki kapı. Yelpaze varsayılan, "yok"
// her zaman açık (hareketi kapatmak kilitlenmez). Damga pul görüntüsü olduğu için büyük pula bağlandı; pul
// ödülü değildir, yalnız görüntü.
export const HAREKET_KILITLERI: Record<KazanmaHareketi, OzelKilit> = {
  yelpaze: null,
  akis: { tur: 'etkinlik', no: 2 },
  damga: { tur: 'pul', sayi: 1 },
  yok: null,
};

export const OZEL_SECENEKLER: Record<OzelTur, OzelSecenek[]> = {
  // Masa: düz renkler (Kemal, 5 Aralık; src/oyun/oyuncuAyarlari.ts → MASA_RENKLERI). Ad yok: ekranda yalnız
  // renk örneği; "Masa rengi 1" gibi sıra yalnız ekran okuyucu için. Kulüp evi görseli 11. pakette.
  masa: MASALAR.map((r, i) => ({ id: r, ad: 'ozel.masa.renk', adDeger: i + 1, kilit: null })),
  // Masa dokusu: kodla çizilen yüzeyler; adları betimleyici (çuha, ahşap…), kozmetiğin adı değil
  doku: MASA_DOKULARI.map((d) => ({ id: d, ad: `ozel.doku.${d}`, kilit: DOKU_KILITLERI[d] })),
  // Kartın önü: ön yüzün dört çeşidi, hepsi açık (5 Aralık; 8 Aralık'ta yeni çizim)
  on: KART_ONLERI.map((o) => ({ id: o, ad: `ozel.on.${o}`, kilit: null })),
  // Kartın arkası: renk geçişli arkalar ve sade deste (8 Aralık 2026; Sürek kalktı); etkinlik arkaları aşağıda eklenir
  arka: DESTELER.map((d) => ({ id: d, ad: `ayar.deste.${d}`, kilit: null })),
  // Kazanma hareketi: adları betimleyici (yelpaze, akış, damga)
  hareket: KAZANMA_HAREKETLERI.map((h) => ({ id: h, ad: `ozel.hareket.${h}`, kilit: HAREKET_KILITLERI[h] })),
};

// Kilit bugünkü duruma göre açıldı mı
export function kilitAcikMi(k: OzelKilit, g: KilitGirdisi = []): boolean {
  if (k === null) return true;
  const d = durumu(g);
  if (k.tur === 'etkinlik') return d.etkinlikler.includes(k.no);
  return d.buyukPul >= k.sayi;
}

// Bir sekmenin seçenekleri, kilitleri bugünkü duruma göre. Kartın arkasında desteleri kulüp etkinliklerinin
// arkaları izler (deneme bunları açmaz); doku kilitleri açılınca ya da deneme anahtarı açıkken kilitsiz gelir.
export function secenekler(tur: OzelTur, g: KilitGirdisi = []): OzelSecenek[] {
  const d = durumu(g);
  if (tur === 'arka') {
    const etkinlik = ETKINLIKLER.map((e) => ({
      id: etkinlikArkasi(e.no),
      ad: 'ozel.arka.etkinlik',
      adDeger: e.no,
      kilit: d.etkinlikler.includes(e.no) ? null : ({ tur: 'etkinlik', no: e.no } as const),
    }));
    return [...OZEL_SECENEKLER.arka, ...etkinlik];
  }
  return OZEL_SECENEKLER[tur].map((s) => (d.deneme || kilitAcikMi(s.kilit, d) ? { ...s, kilit: null } : s));
}

export const acikMi = (s: OzelSecenek) => s.kilit === null;

// Seçili seçenek: kartın arkası ayarlardaki deste, masa ayarlardaki renk, doku ayardaki doku, ön yüz ayardaki çeşit
export function seciliId(
  tur: OzelTur,
  deste: Deste,
  masa: MasaRengi = 'lacivert',
  on: KartOnu = 'sade',
  doku: MasaDokusu = 'cuha',
  kazanma: KazanmaHareketi = 'yelpaze',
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

// Kayıtlı deste kilitli bir etkinlik arkasıysa (ör. kayıt silindi) varsayılan arkaya döner
export function gecerliDeste(d: Deste, acilanlar: number[]): Deste {
  const no = etkinlikNo(d);
  return no === null || acilanlar.includes(no) ? d : VARSAYILAN_AYARLAR.deste;
}

// Kayıtlı doku kilitliyse (ör. deneme anahtarı kapandı, kayıt silindi) varsayılan çuhaya döner (8 Aralık 2026)
export const gecerliDoku = (d: MasaDokusu, g: KilitGirdisi): MasaDokusu => (secilirMi('doku', d, g) ? d : 'cuha');

// Kayıtlı kazanma hareketi kilitliyse varsayılana (yelpaze) döner
export const gecerliHareket = (h: KazanmaHareketi, g: KilitGirdisi): KazanmaHareketi => (secilirMi('hareket', h, g) ? h : 'yelpaze');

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
