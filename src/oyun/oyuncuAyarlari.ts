// Oyuncunun ayarları (yol haritası 5; belge 2, "Ayarlar"): ses, mahalle sesi, titreşim, sol el
// düzeni, sayaçları gizle, her hamlede puanı göster, oynanamayan kartları koyulaştır, dil, deste, masa rengi, masa dokusu, kartın önü, kazanma hareketi. Telefonun tarayıcısında saklanır.
// Ekrandan ayrı; testleri testler/ayarlar.test.ts. Bu dosya yalnız Sürek desenlerinin listesini içe alır.

import { gecerliRenk, surekDesenMi, surekRenkMi, VARSAYILAN_DESEN, VARSAYILAN_RENK, type SurekDesen, type SurekRenk } from './surekDesenleri.ts';

export type Dil = 'tr' | 'en';
export const DILLER: Dil[] = ['tr', 'en'];
// Desteler (belge 4): Sürek Kulübü destesi ücretsiz ve varsayılan (Kemal, 14 Kasım), sade deste
// ücretsiz. Sürek destesinin şimdilik yalnız arka yüzü var (24 Kasım); ön yüzü sade deste gibi.
// Kulüp etkinliğiyle açılan kart arkaları (Kemal, 1 Aralık 2026) "etkinlik-{no}" diye saklanır; hangisinin
// açık olduğu etkinlik kaydında (src/oyun/etkinlik.ts). Açılmamış arka seçiliyse açılışta Sürek'e döner (Uygulama).
export type Deste = 'surek' | 'sade' | `etkinlik-${number}`;
export const DESTELER: Deste[] = ['surek', 'sade'];
export const etkinlikArkasi = (no: number): Deste => `etkinlik-${no}`;
// Arka bir etkinlik arkasıysa etkinliğin numarası, değilse null
export function etkinlikNo(d: string): number | null {
  const e = /^etkinlik-([1-9]\d{0,2})$/.exec(d);
  return e ? Number(e[1]) : null;
}
export const desteMi = (d: unknown): d is Deste =>
  typeof d === 'string' && (DESTELER.includes(d as Deste) || etkinlikNo(d) !== null);
// Masa rengi (Kemal, 5 Aralık: "arka plan renkleri getir"). Daha önce seçim yoktu: masa hep düz lacivertti
// (yol haritası 1. paket; Özelleştirme → Masa tek seçenek). Renkler marka kitinden (KKM docs/02-marka-kiti.md)
// ve oyunun onaylı ikonundaki çuhadan; ad konmaz, ekranda yalnız renk örneği görünür. Krem ve Sessiz Bej
// gibi açık renkler yok: kartlar ve masadaki yazılar krem, açık masada okunmaz. Varsayılan lacivert.
export type MasaRengi = 'lacivert' | 'cuha' | 'cam' | 'gri' | 'bordo';
export const MASA_RENKLERI: Record<MasaRengi, string> = {
  lacivert: '#0e1c4f', // Kolej Laciverti (marka kiti); bugüne kadarki masa
  cuha: '#1d4b2f', // uygulama ikonunun yeşil çuhası (Kemal onayladı, 30 Kasım)
  cam: '#336659', // Derin Çam Yeşili (marka kiti, ikincil)
  gri: '#525252', // Şehir Grisi (marka kiti, ikincil)
  bordo: '#5a2328', // DENEME: kiremit tonlu koyu bordo, sıcak masa (Kemal, 8 Aralık 2026; ton onay bekliyor)
};
export const MASALAR = Object.keys(MASA_RENKLERI) as MasaRengi[];
export const masaMi = (d: unknown): d is MasaRengi => typeof d === 'string' && MASALAR.includes(d as MasaRengi);
// Kartın önü (Kemal, 5 Aralık: kozmetik sırası "hepsi"; belge 4.2 öneri a ve b): sade ön yüzün üç çeşidi,
// hepsi kodla çizilir ve hep açık (renk ayrımı ve küçük ekran için; erişilebilirlik). Dört renkli: her takım
// kendi renginde. İri köşeli: köşedeki değer ve simge daha büyük (Spider'ın dar sütunları için).
export type KartOnu = 'sade' | 'dortRenk' | 'iriKose' | 'dortRenkIri';
export const KART_ONLERI: KartOnu[] = ['sade', 'dortRenk', 'iriKose', 'dortRenkIri'];
export const kartOnuMu = (d: unknown): d is KartOnu => typeof d === 'string' && KART_ONLERI.includes(d as KartOnu);
// Masa dokusu (Kemal, 5 Aralık: kozmetik sırası "hepsi"): masa renginin üstüne ince, kodla çizilen bir yüzey.
// Görsel dosya yok (src/ekranlar/masaDokulari.ts). Düz: doku yok (bugünkü masa). Öbürleri kilitli; hangisinin
// hangi yoldan açıldığı src/oyun/ozellestirme.ts → DOKU_KILITLERI (onaylı 7 Aralık).
export type MasaDokusu = 'duz' | 'cuha' | 'ahsap' | 'tas' | 'keten';
export const MASA_DOKULARI: MasaDokusu[] = ['duz', 'cuha', 'ahsap', 'tas', 'keten'];
export const dokuMu = (d: unknown): d is MasaDokusu => typeof d === 'string' && MASA_DOKULARI.includes(d as MasaDokusu);
// Varsayılan doku hafif çuha (Kemal, 8 Aralık 2026: "haklısın"); en baştan açık. 8 Aralık'tan önce her kayıtta
// "düz" yazıyordu, seçilmiş olsun olmasın. Bu sürüm işaretiyle saklanmamış "düz", seçim yapılmamış sayılır ve
// çuhaya döner; oyuncunun seçtiği öbür dokular (ahşap, taş, keten, çuha) olduğu gibi kalır.
const DOKU_SURUMU = 2;
// Tema (Kemal, 8 Aralık 2026): menü ekranları açık ya da koyu; "sistem" telefonun ayarını izler. Masa kendi renginde.
export type Tema = 'acik' | 'koyu' | 'sistem';
export const TEMALAR: Tema[] = ['acik', 'koyu', 'sistem'];
export const temaMi = (d: unknown): d is Tema => typeof d === 'string' && TEMALAR.includes(d as Tema);
// Sistem seçiliyse telefonun koyu modu belirler
export const gorunenTema = (t: Tema, sistemKoyu: boolean): 'acik' | 'koyu' => (t === 'sistem' ? (sistemKoyu ? 'koyu' : 'acik') : t);
// Kazanma hareketi (Kemal, 5 Aralık): el kazanılınca oyun sonu kutusundan önce kısa, sakin bir hareket
// (src/ekranlar/KazanmaHareketi.tsx). Yelpaze varsayılan ve açık; "yok" hareketi kapatır. Akış ve damga
// kilitli (src/oyun/ozellestirme.ts → HAREKET_KILITLERI, onaylı 7 Aralık). Telefonda "hareketi azalt" açıksa oynamaz.
export type KazanmaHareketi = 'yelpaze' | 'akis' | 'damga' | 'yok';
export const KAZANMA_HAREKETLERI: KazanmaHareketi[] = ['yelpaze', 'akis', 'damga', 'yok'];
export const kazanmaMi = (d: unknown): d is KazanmaHareketi =>
  typeof d === 'string' && KAZANMA_HAREKETLERI.includes(d as KazanmaHareketi);
// Sürek destesi gelmeden önce saklanan "sade" bir seçim değildi (tek seçenekti). Bu sürüm
// işaretiyle saklanmamış kayıtta deste varsayılana (Sürek) döner.
const DESTE_SURUMU = 2;

export interface OyuncuAyarlari {
  ses: boolean; // kart sesleri (ses paketi gelince çalışır, 12. paket)
  mahalleSesi: boolean; // masanın ortam sesi (ses paketi gelince çalışır)
  titresim: boolean; // (ses paketiyle gelir)
  solEl: boolean; // alt şeritteki düğmeler ve deste yer değiştirir
  sayaclariGizle: boolean; // süre ve hamle görünmez
  puaniGoster: boolean; // masanın bilgi satırında puan ve aşama
  koyulastir: boolean; // o an oynanamayan açık kartlar bir iki ton koyu (Kemal, 15 Kasım); Spider 26 Kasım'dan beri farklı: yalnız sırası bozulan dizinin altındakiler
  dil: Dil | null; // null: henüz seçilmedi, telefonun diline göre açılır
  deste: Deste; // kart arka yüzü bu desteden (ön yüzler şimdilik iki destede de sade)
  masa: MasaRengi; // masanın rengi (5 Aralık)
  on: KartOnu; // kartın ön yüzü (5 Aralık)
  doku: MasaDokusu; // masanın dokusu (5 Aralık)
  kazanma: KazanmaHareketi; // el kazanılınca oynayan hareket (5 Aralık)
  surekDesen: SurekDesen; // Sürek destesinin arka deseni (5 Aralık; Kemal'in 24 Kasım seçimi)
  surekRenk: SurekRenk; // Sürek destesinin rengi; 2. set aynı desenin eş rengi
  tema: Tema; // menü ekranlarının teması (8 Aralık 2026); masa etkilenmez
}

// Varsayılanlar (öneri): sesler açık, sağ el, sayaçlar ve puan görünür. Oynanamayan kartları
// koyulaştırma açık (Kemal, 15 Kasım).
export const VARSAYILAN_AYARLAR: OyuncuAyarlari = {
  ses: true,
  mahalleSesi: true,
  titresim: true,
  solEl: false,
  sayaclariGizle: false,
  puaniGoster: true,
  koyulastir: true,
  dil: null,
  deste: 'surek',
  masa: 'lacivert',
  on: 'sade',
  doku: 'cuha',
  kazanma: 'yelpaze',
  surekDesen: VARSAYILAN_DESEN,
  surekRenk: VARSAYILAN_RENK,
  tema: 'sistem',
};

export interface Depo {
  getItem(anahtar: string): string | null;
  setItem(anahtar: string, deger: string): void;
}

export const AYAR_ANAHTARI = 'kartOyunu.ayarlar';

// Saklanan ayarları okur; bozuk ya da eksik alan varsayılana döner.
export function ayarlariOku(depo: Depo): OyuncuAyarlari {
  try {
    const ham = depo.getItem(AYAR_ANAHTARI);
    if (!ham) return { ...VARSAYILAN_AYARLAR };
    const v = JSON.parse(ham) as Partial<Record<keyof OyuncuAyarlari | 'desteSurumu' | 'dokuSurumu', unknown>>;
    const evetHayir = (k: 'ses' | 'mahalleSesi' | 'titresim' | 'solEl' | 'sayaclariGizle' | 'puaniGoster' | 'koyulastir') =>
      typeof v[k] === 'boolean' ? (v[k] as boolean) : VARSAYILAN_AYARLAR[k];
    return {
      ses: evetHayir('ses'),
      mahalleSesi: evetHayir('mahalleSesi'),
      titresim: evetHayir('titresim'),
      solEl: evetHayir('solEl'),
      sayaclariGizle: evetHayir('sayaclariGizle'),
      puaniGoster: evetHayir('puaniGoster'),
      koyulastir: evetHayir('koyulastir'),
      dil: DILLER.includes(v.dil as Dil) ? (v.dil as Dil) : null,
      deste:
        v.desteSurumu === DESTE_SURUMU && desteMi(v.deste) ? v.deste : VARSAYILAN_AYARLAR.deste,
      masa: masaMi(v.masa) ? v.masa : VARSAYILAN_AYARLAR.masa,
      on: kartOnuMu(v.on) ? v.on : VARSAYILAN_AYARLAR.on,
      doku: dokuMu(v.doku) && (v.doku !== 'duz' || v.dokuSurumu === DOKU_SURUMU) ? v.doku : VARSAYILAN_AYARLAR.doku,
      kazanma: kazanmaMi(v.kazanma) ? v.kazanma : VARSAYILAN_AYARLAR.kazanma,
      ...surekOku(v.surekDesen, v.surekRenk),
      tema: temaMi(v.tema) ? v.tema : VARSAYILAN_AYARLAR.tema,
    };
  } catch {
    return { ...VARSAYILAN_AYARLAR };
  }
}

// Sürek deseni ve rengi: bilinmeyen desen varsayılana, o desende olmayan renk desenin ilk rengine döner
function surekOku(d: unknown, r: unknown): { surekDesen: SurekDesen; surekRenk: SurekRenk } {
  const desen = surekDesenMi(d) ? d : VARSAYILAN_DESEN;
  return { surekDesen: desen, surekRenk: gecerliRenk(desen, surekRenkMi(r) ? r : VARSAYILAN_RENK) };
}

export function ayarlariYaz(depo: Depo, a: OyuncuAyarlari): void {
  try {
    depo.setItem(AYAR_ANAHTARI, JSON.stringify({ ...a, desteSurumu: DESTE_SURUMU, dokuSurumu: DOKU_SURUMU }));
  } catch {
    // Tarayıcı saklamaya izin vermezse ayar yalnız bu açılışta geçerli olur.
  }
}

// Açılıştaki dil: adreste ?dil= varsa o (deneme için), yoksa seçilmiş dil, yoksa telefonun dili
// (Türkçe ise Türkçe, değilse İngilizce; belge 0).
export function ilkDil(adresSorgusu: string, secili: Dil | null, telefonDili: string): Dil {
  const adres = new URLSearchParams(adresSorgusu).get('dil');
  if (adres === 'tr' || adres === 'en') return adres;
  if (secili) return secili;
  return (telefonDili || 'tr').toLowerCase().startsWith('tr') ? 'tr' : 'en';
}
