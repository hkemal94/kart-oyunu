// Özelleştirme seçenekleri (Kemal, 1 Aralık 2026; referans karşılaştırması soru 10): Masa · Kartın önü ·
// Kartın arkası. Ekrandan ayrı; testleri testler/ozellestirme.test.ts. Bu dosyada yalnız oyunda zaten
// olan seçenekler var; yeni görsel, ad uydurulmaz. Yeni masa ya da deste gelince buraya bir satır eklenir.
//
// Her seçenek bir kilit durumu taşıyabilir. Kulüp etkinliğiyle açılan kart arkaları (Kemal, 1 Aralık 2026)
// etkinliğin ızgarası bitene kadar kilitli; bitince seçilebilir. Sürek ve sade deste hep açık.
// Etkinlik kilidi web denemesinde de gerçek çalışır (12 paket destenin "web'de hepsi açık" kararı
// etkinlik arkaları için değişti; Kemal, 1 Aralık).

import { DESTELER, etkinlikArkasi, etkinlikNo, type Deste } from './oyuncuAyarlari.ts';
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
  // Masa: oyunda tek masa var, düz lacivert (kulüp evi görseli 11. pakette)
  masa: [{ id: 'lacivert', ad: 'ozel.masa.lacivert', kilit: null }],
  // Kartın önü: iki destede de sade ön yüz (Sürek destesinin ön yüzleri bekliyor)
  on: [{ id: 'sade', ad: 'ozel.on.sade', kilit: null }],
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

// Seçili seçenek: masa ve ön yüz tek; kartın arkası ayarlardaki deste
export function seciliId(tur: OzelTur, deste: Deste): string {
  if (tur === 'arka') return deste;
  return OZEL_SECENEKLER[tur][0].id;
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
