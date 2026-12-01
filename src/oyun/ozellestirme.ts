// Özelleştirme seçenekleri (Kemal, 1 Aralık 2026; referans karşılaştırması soru 10): Masa · Kartın önü ·
// Kartın arkası. Ekrandan ayrı; testleri testler/ozellestirme.test.ts. Bu dosyada yalnız oyunda zaten
// olan seçenekler var; yeni görsel, ad uydurulmaz. Yeni masa ya da deste gelince buraya bir satır eklenir.
//
// Her seçenek bir kilit durumu taşıyabilir: ileride bazı kart arkaları etkinlikle açılabilir (Kemal'in
// fikri, ayrıca tasarlanıyor). Bugün hepsi açık (web denemesinde kilit yok; Kemal, 15 Kasım akşam).

import { DESTELER, type Deste } from './oyuncuAyarlari.ts';

export type OzelTur = 'masa' | 'on' | 'arka';
export const OZEL_TURLER: OzelTur[] = ['masa', 'on', 'arka'];

// Kilit: null ise açık. "etkinlik": bir etkinlikle açılır (henüz hiçbir seçenekte yok).
export type OzelKilit = null | { tur: 'etkinlik' };

export interface OzelSecenek {
  id: string;
  ad: string; // metin dosyasındaki anahtar
  kilit: OzelKilit;
}

export const OZEL_SECENEKLER: Record<OzelTur, OzelSecenek[]> = {
  // Masa: oyunda tek masa var, düz lacivert (kulüp evi görseli 11. pakette)
  masa: [{ id: 'lacivert', ad: 'ozel.masa.lacivert', kilit: null }],
  // Kartın önü: iki destede de sade ön yüz (Sürek destesinin ön yüzleri bekliyor)
  on: [{ id: 'sade', ad: 'ozel.on.sade', kilit: null }],
  // Kartın arkası: desteler (Ayarlar'daki deste seçimi buraya taşındı)
  arka: DESTELER.map((d) => ({ id: d, ad: `ayar.deste.${d}`, kilit: null })),
};

export const acikMi = (s: OzelSecenek) => s.kilit === null;

// Seçili seçenek: masa ve ön yüz tek; kartın arkası ayarlardaki deste
export function seciliId(tur: OzelTur, deste: Deste): string {
  if (tur === 'arka') return deste;
  return OZEL_SECENEKLER[tur][0].id;
}

// Seçilebilir mi: kilitli seçenek seçilmez
export function secilirMi(tur: OzelTur, id: string): boolean {
  const s = OZEL_SECENEKLER[tur].find((x) => x.id === id);
  return !!s && acikMi(s);
}
