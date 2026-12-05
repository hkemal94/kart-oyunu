// Özelleştirme seçenekleri (Kemal, 1 Aralık 2026; referans karşılaştırması soru 10): Masa · Kartın önü ·
// Kartın arkası. Ekrandan ayrı; testleri testler/ozellestirme.test.ts. Bu dosyada yalnız oyunda zaten
// olan seçenekler var; yeni görsel, ad uydurulmaz. Yeni masa ya da deste gelince buraya bir satır eklenir.
//
// Her seçenek bir kilit durumu taşıyabilir. Kulüp etkinliğiyle açılan kart arkaları (Kemal, 1 Aralık 2026)
// etkinliğin ızgarası bitene kadar kilitli; bitince seçilebilir. Sürek ve sade deste hep açık.
// Etkinlik kilidi web denemesinde de gerçek çalışır (12 paket destenin "web'de hepsi açık" kararı
// etkinlik arkaları için değişti; Kemal, 1 Aralık).

import { DESTELER, KART_ONLERI, MASALAR, etkinlikArkasi, etkinlikNo, type Deste, type KartOnu, type MasaRengi } from './oyuncuAyarlari.ts';
import { ETKINLIKLER } from './etkinlik.ts';

export type OzelTur = 'masa' | 'on' | 'arka';
export const OZEL_TURLER: OzelTur[] = ['masa', 'on', 'arka'];

// Kilit: null ise açık. "etkinlik": o numaralı kulüp etkinliğinin ızgarası bitince açılır.
export type OzelKilit = null | { tur: 'etkinlik'; no: number };

export interface OzelSecenek {
  id: string;
  ad: string; // metin dosyasındaki anahtar
  adDeger?: number; // anahtardaki {0} (etkinlik arkasında etkinliğin sırası)
  kilit: OzelKilit;
}

export const OZEL_SECENEKLER: Record<OzelTur, OzelSecenek[]> = {
  // Masa: düz renkler (Kemal, 5 Aralık; src/oyun/oyuncuAyarlari.ts → MASA_RENKLERI). Ad yok: ekranda yalnız
  // renk örneği; "Masa rengi 1" gibi sıra yalnız ekran okuyucu için. Kulüp evi görseli 11. pakette.
  masa: MASALAR.map((r, i) => ({ id: r, ad: 'ozel.masa.renk', adDeger: i + 1, kilit: null })),
  // Kartın önü: sade ön yüzün dört çeşidi, hepsi açık (5 Aralık; Sürek destesinin ön yüzleri bekliyor)
  on: KART_ONLERI.map((o) => ({ id: o, ad: `ozel.on.${o}`, kilit: null })),
  // Kartın arkası: desteler (Ayarlar'daki deste seçimi buraya taşındı); etkinlik arkaları aşağıda eklenir
  arka: DESTELER.map((d) => ({ id: d, ad: `ayar.deste.${d}`, kilit: null })),
};

// Bir sekmenin seçenekleri. Kartın arkasında desteleri kulüp etkinliklerinin arkaları izler; açılanlar
// (acilanlar: etkinlik numaraları) kilitsiz gelir.
export function secenekler(tur: OzelTur, acilanlar: number[] = []): OzelSecenek[] {
  if (tur !== 'arka') return OZEL_SECENEKLER[tur];
  const etkinlik = ETKINLIKLER.map((e) => ({
    id: etkinlikArkasi(e.no),
    ad: 'ozel.arka.etkinlik',
    adDeger: e.no,
    kilit: acilanlar.includes(e.no) ? null : ({ tur: 'etkinlik', no: e.no } as const),
  }));
  return [...OZEL_SECENEKLER.arka, ...etkinlik];
}

export const acikMi = (s: OzelSecenek) => s.kilit === null;

// Seçili seçenek: kartın arkası ayarlardaki deste, masa ayarlardaki renk, ön yüz ayardaki çeşit
export function seciliId(tur: OzelTur, deste: Deste, masa: MasaRengi = 'lacivert', on: KartOnu = 'sade'): string {
  if (tur === 'arka') return deste;
  if (tur === 'masa') return masa;
  return on;
}

// Seçilebilir mi: kilitli seçenek seçilmez
export function secilirMi(tur: OzelTur, id: string, acilanlar: number[] = []): boolean {
  const s = secenekler(tur, acilanlar).find((x) => x.id === id);
  return !!s && acikMi(s);
}

// Kayıtlı deste kilitli bir etkinlik arkasıysa (ör. kayıt silindi) varsayılan desteye döner
export function gecerliDeste(d: Deste, acilanlar: number[]): Deste {
  const no = etkinlikNo(d);
  return no === null || acilanlar.includes(no) ? d : 'surek';
}
