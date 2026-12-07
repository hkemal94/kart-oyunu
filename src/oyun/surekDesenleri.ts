// Sürek Kulübü destesinin arka yüz desenleri ve renkleri (Kemal, 5 Aralık: "Canva masasındaki seçtiklerim" oyuna
// girsin). Kaynak: Canva masası DAHa7q6xrzg, "Bütün kart arkaları · Sürek V3 (devam)" dört sayfası; Kems Ajans
// kodla çizdi (yapay zekâ değil), Kemal 24 Kasım'da seçti. Sayfadaki notu: "Taslak; baskıya girmeden onaylanacak".
// 15 desen × 5 renk; V3 asıl desenin lacivert-mercan hâli yok. Görseller src/assets/surek/{desen}-{renk}.webp
// (sayfaların resminden kırpıldı, 480 × 670; src/kart/surekArkalari.ts). Ad yok: desenin kodu ve betimi Canva
// sayfasındaki gibi. Hepsi açık; Sürek destesi ücretsiz ve varsayılan. Bu dosya hiçbir şey içe almaz (testler).

export const SUREK_DESENLERI = ['v3', 'd2', 'd3', 'd6', 'd7', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8', 'e9', 'e10'] as const;
export type SurekDesen = (typeof SUREK_DESENLERI)[number];
export const SUREK_RENKLERI = ['lacivert-kiremit', 'yesil-bal', 'ege-kirmizi', 'kestane-safran', 'lacivert-mercan'] as const;
export type SurekRenk = (typeof SUREK_RENKLERI)[number];

export const VARSAYILAN_DESEN: SurekDesen = 'v3';
export const VARSAYILAN_RENK: SurekRenk = 'lacivert-kiremit';

// Canva sayfasında boş kalan hücre
const EKSIK = new Set(['v3/lacivert-mercan']);
export const surekVarMi = (d: SurekDesen, r: SurekRenk) => !EKSIK.has(`${d}/${r}`);
export const desenRenkleri = (d: SurekDesen) => SUREK_RENKLERI.filter((r) => surekVarMi(d, r));

export const surekDesenMi = (v: unknown): v is SurekDesen => typeof v === 'string' && (SUREK_DESENLERI as readonly string[]).includes(v);
export const surekRenkMi = (v: unknown): v is SurekRenk => typeof v === 'string' && (SUREK_RENKLERI as readonly string[]).includes(v);

// İkinci set (Kemal, 24 Kasım: "iki desteyi otomatik ata, farklı renklerde aynı desende olsun"): Spider iki seti
// karışık kullanır; 2. set aynı desen, eş renk. Eşler Kemal onaylı (7 Aralık 2026): lacivert-kiremit ↔ ege-kırmızı
// (bugüne kadarki iki set), yeşil-bal ↔ kestane-safran, lacivert-mercan → ege-kırmızı. Eş yoksa sıradaki renk.
const ES: Record<SurekRenk, SurekRenk> = {
  'lacivert-kiremit': 'ege-kirmizi',
  'ege-kirmizi': 'lacivert-kiremit',
  'yesil-bal': 'kestane-safran',
  'kestane-safran': 'yesil-bal',
  'lacivert-mercan': 'ege-kirmizi',
};
export function ikinciRenk(d: SurekDesen, r: SurekRenk): SurekRenk {
  if (surekVarMi(d, ES[r]) && ES[r] !== r) return ES[r];
  const l = desenRenkleri(d);
  return l[(l.indexOf(r) + 1) % l.length];
}

// Kayıtlı seçim geçersizse (olmayan hücre) desenin ilk rengine döner
export const gecerliRenk = (d: SurekDesen, r: SurekRenk): SurekRenk => (surekVarMi(d, r) ? r : desenRenkleri(d)[0]);
