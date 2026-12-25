// Oyuncunun ayarları (yol haritası 5; belge 2, "Ayarlar"): efekt sesleri, müzik, ses seviyesi, titreşim, yazı boyu, animasyonları azalt, sol el
// düzeni, sayaçları gizle, her hamlede puanı göster, oynanamayan kartları koyulaştır, dil, deste (kartın arkası), masa rengi, masa dokusu, kartın önü, kazanma hareketi. Telefonun tarayıcısında saklanır.
// Ekrandan ayrı; testleri testler/ayarlar.test.ts. Bu dosya renk geçişli arkaların listesini ve kozmetik kataloğunu
// (src/oyun/kozmetikler.json; varsayılanlar, masa renkleri) içe alır.

import { GECIS_IDLERI, type GecisId } from './kartArkalari.ts';
import { butunOgeler, varsayilanId } from './kozmetikKatalogu.ts';

export type Dil = 'tr' | 'en' | 'pt';
export const DILLER: Dil[] = ['tr', 'en', 'pt'];
// Desteler, yani kartın arkası (belge 4). Aşağıdaki listeler kodun çizebildiği öğeler; hangisinin oyunda göründüğü,
// hangisinin varsayılan olduğu ve nasıl açıldığı kozmetik kataloğunda (src/oyun/kozmetikler.json, 8 Aralık 2026): renk geçişli arkalar ve sade deste, hepsi ücretsiz ve açık. Sürek Kulübü
// destesi oyundan kalktı (Kemal, 8 Aralık 2026: "çok karışık"); kayıtta "surek" kalmış telefon açılışta varsayılana
// döner. Varsayılan kozmetik kataloğunda (8 Aralık 2026: lacivert renk geçişli arka; öneri, Kemal'e soru).
// Kulüp etkinliğiyle açılan kart arkaları (Kemal, 1 Aralık 2026) "etkinlik-{no}" diye saklanır; hangisinin
// açık olduğu etkinlik kaydında (src/oyun/etkinlik.ts). Açılmamış arka seçiliyse açılışta varsayılana döner (Uygulama).
export type Deste = GecisId | 'sade' | `etkinlik-${number}`;
export const DESTELER: Deste[] = [...GECIS_IDLERI, 'sade'];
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
// Renkler 8 Aralık 2026'dan beri kozmetik kataloğunda (masaRengi grubu): lacivert (varsayılan, Kolej Laciverti), çuha
// yeşili (uygulama ikonunun çuhası, onaylı 30 Kasım), çam yeşili ve gri (marka kiti), koyu bordo (DENEME, ton onay
// bekliyor). Renk kodla çizilmediği için katalogda yeni renk açılabilir.
export type MasaRengi = string;
export const MASA_RENKLERI: Record<MasaRengi, string> = Object.fromEntries(butunOgeler('masaRengi').map((o) => [o.id, o.renk ?? '#0e1c4f']));
export const MASALAR = Object.keys(MASA_RENKLERI) as MasaRengi[];
export const masaMi = (d: unknown): d is MasaRengi => typeof d === 'string' && MASALAR.includes(d as MasaRengi);
// Kartın önü (Kemal, 8 Aralık 2026: dört tarz). Hepsi beyaz zeminde, köşede iri değer ve hemen yanında takım simgesi.
// İri ve sade (varsayılan): ortada tek büyük simge, J, Q, K'de de resim yok. Klasik resimli: J, Q, K'de Kennard'ın CC0
// resimleri. Düz çizim: J, Q, K ajansın kendi çizdiği düz renkli karakterler (src/kart/duzKarakterler.tsx). Dördüncü tarz
// (Düzada özel, Kol'un çizimi) henüz yok: Özelleştirme'de kilitli "Yakında" kartı, seçilemez; bu listeye girmez.
// Dört renkli (5 Aralık, onaylı 7 Aralık) artık ayrı bir çeşit değil, her tarzın üstüne açılan seçenek (dortRenk).
export type KartOnu = 'iri' | 'klasik' | 'duz';
export const KART_ONLERI: KartOnu[] = ['iri', 'klasik', 'duz'];
export const kartOnuMu = (d: unknown): d is KartOnu => typeof d === 'string' && KART_ONLERI.includes(d as KartOnu);
// 8 Aralık 2026'dan önceki seçimler: Sade ve İri köşeli "İri ve sade"ye geçer; dört renkli çeşitlerde dört renk açık kalır
const ESKI_ONLER: Record<string, { on: KartOnu; dortRenk: boolean }> = {
  sade: { on: 'iri', dortRenk: false },
  iriKose: { on: 'iri', dortRenk: false },
  dortRenk: { on: 'iri', dortRenk: true },
  dortRenkIri: { on: 'iri', dortRenk: true },
};
export const eskiOn = (d: unknown) => (typeof d === 'string' && Object.prototype.hasOwnProperty.call(ESKI_ONLER, d) ? ESKI_ONLER[d] : null);
// Masa dokusu (Kemal, 5 Aralık: kozmetik sırası "hepsi"): masa renginin üstüne ince, kodla çizilen bir yüzey.
// Görsel dosya yok (src/ekranlar/masaDokulari.ts). Düz: doku yok (bugünkü masa). Öbürleri kilitli; hangisinin
// hangi yoldan açıldığı kozmetik kataloğunda, src/oyun/kozmetikler.json (onaylı 7 Aralık).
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
// Yazı boyu (çıkışa hazırlık, 8 Aralık 2026): "Büyük" menü ve bilgi yazılarını büyütür; masadaki kartlar değişmez.
export type YaziBoyu = 'normal' | 'buyuk';
export const YAZI_BOYLARI: YaziBoyu[] = ['normal', 'buyuk'];
export const yaziBoyuMu = (d: unknown): d is YaziBoyu => typeof d === 'string' && YAZI_BOYLARI.includes(d as YaziBoyu);
// Animasyonları azalt (çıkışa hazırlık, 8 Aralık 2026): "sistem" telefonun "hareketi azalt" ayarını izler (bugüne kadarki
// davranış); "acik" hep azaltır, "kapali" telefon ayarı açık olsa da hareketleri oynatır.
export type Animasyon = 'sistem' | 'acik' | 'kapali';
export const ANIMASYONLAR: Animasyon[] = ['sistem', 'acik', 'kapali'];
export const animasyonMu = (d: unknown): d is Animasyon => typeof d === 'string' && ANIMASYONLAR.includes(d as Animasyon);
// Hareket azaltılsın mı: seçim ve telefonun ayarı
export const hareketAzaltilir = (a: Animasyon, sistemAz: boolean): boolean => (a === 'sistem' ? sistemAz : a === 'acik');
// Kazanma hareketi (Kemal, 5 Aralık): el kazanılınca oyun sonu kutusundan önce kısa, sakin bir hareket
// (src/ekranlar/KazanmaHareketi.tsx). Yelpaze varsayılan ve açık; "yok" hareketi kapatır. Akış ve damga
// kilitli (kozmetik kataloğu src/oyun/kozmetikler.json, onaylı 7 Aralık). Telefonda "hareketi azalt" açıksa oynamaz.
export type KazanmaHareketi = 'yelpaze' | 'akis' | 'damga' | 'yok';
export const KAZANMA_HAREKETLERI: KazanmaHareketi[] = ['yelpaze', 'akis', 'damga', 'yok'];
export const kazanmaMi = (d: unknown): d is KazanmaHareketi =>
  typeof d === 'string' && KAZANMA_HAREKETLERI.includes(d as KazanmaHareketi);
// Sürek destesi gelmeden önce saklanan "sade" bir seçim değildi (tek seçenekti). Bu sürüm
// işaretiyle saklanmamış kayıtta deste varsayılana döner.
const DESTE_SURUMU = 2;

export interface OyuncuAyarlari {
  ses: boolean; // efektler: kart, eşleşme, kazanma sesleri (src/ses/ses.ts; ses dosyası gelince duyulur)
  mahalleSesi: boolean; // müzik kanalı (Ayarlar'da "Müzik"; 8 Aralık 2026'dan önce "Mahalle sesi"); dosya gelince duyulur
  sesSeviyesi: number; // 0-100, iki kanala ortak (8 Aralık 2026)
  titresim: boolean; // telefon titreşimi (navigator.vibrate varsa; 8 Aralık 2026)
  solEl: boolean; // alt şeritteki düğmeler ve deste yer değiştirir
  sayaclariGizle: boolean; // süre ve hamle görünmez
  puaniGoster: boolean; // masanın bilgi satırında puan ve aşama
  koyulastir: boolean; // o an oynanamayan açık kartlar bir iki ton koyu (Kemal, 15 Kasım); Spider 26 Kasım'dan beri farklı: yalnız sırası bozulan dizinin altındakiler
  dil: Dil | null; // null: henüz seçilmedi, telefonun diline göre açılır
  deste: Deste; // kartın arka yüzü (ön yüz ayrı seçilir: on)
  masa: MasaRengi; // masanın rengi (5 Aralık)
  on: KartOnu; // kartın ön yüzünün tarzı (5 Aralık; 8 Aralık 2026'da dört tarz)
  dortRenk: boolean; // dört renkli takımlar, her tarzda (8 Aralık 2026)
  doku: MasaDokusu; // masanın dokusu (5 Aralık)
  kazanma: KazanmaHareketi; // el kazanılınca oynayan hareket (5 Aralık)
  tema: Tema; // menü ekranlarının teması (8 Aralık 2026); masa etkilenmez
  yaziBoyu: YaziBoyu; // menü ve bilgi yazıları (8 Aralık 2026)
  animasyon: Animasyon; // animasyonları azalt (8 Aralık 2026)
}

// Varsayılanlar (öneri): sesler açık, sağ el, sayaçlar ve puan görünür. Oynanamayan kartları
// koyulaştırma açık (Kemal, 15 Kasım).
export const VARSAYILAN_AYARLAR: OyuncuAyarlari = {
  ses: true,
  mahalleSesi: true,
  sesSeviyesi: 100,
  titresim: true,
  solEl: false,
  sayaclariGizle: false,
  puaniGoster: true,
  koyulastir: true,
  dil: null,
  // Görünüm varsayılanları kozmetik kataloğundan (8 Aralık 2026: lacivert arka, lacivert masa, iri ve sade ön, çuha, yelpaze)
  deste: varsayilanId('kartArkasi') as Deste,
  masa: varsayilanId('masaRengi'),
  on: varsayilanId('kartOnu') as KartOnu,
  dortRenk: false,
  doku: varsayilanId('masaDokusu') as MasaDokusu,
  kazanma: varsayilanId('kazanma') as KazanmaHareketi,
  tema: 'sistem',
  yaziBoyu: 'normal',
  animasyon: 'sistem',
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
      sesSeviyesi:
        typeof v.sesSeviyesi === 'number' && v.sesSeviyesi >= 0 && v.sesSeviyesi <= 100 ? Math.round(v.sesSeviyesi) : VARSAYILAN_AYARLAR.sesSeviyesi,
      titresim: evetHayir('titresim'),
      solEl: evetHayir('solEl'),
      sayaclariGizle: evetHayir('sayaclariGizle'),
      puaniGoster: evetHayir('puaniGoster'),
      koyulastir: evetHayir('koyulastir'),
      dil: DILLER.includes(v.dil as Dil) ? (v.dil as Dil) : null,
      deste:
        v.desteSurumu === DESTE_SURUMU && desteMi(v.deste) ? v.deste : VARSAYILAN_AYARLAR.deste,
      masa: masaMi(v.masa) ? v.masa : VARSAYILAN_AYARLAR.masa,
      on: kartOnuMu(v.on) ? v.on : (eskiOn(v.on)?.on ?? VARSAYILAN_AYARLAR.on),
      dortRenk: typeof v.dortRenk === 'boolean' ? v.dortRenk : (eskiOn(v.on)?.dortRenk ?? VARSAYILAN_AYARLAR.dortRenk),
      doku: dokuMu(v.doku) && (v.doku !== 'duz' || v.dokuSurumu === DOKU_SURUMU) ? v.doku : VARSAYILAN_AYARLAR.doku,
      kazanma: kazanmaMi(v.kazanma) ? v.kazanma : VARSAYILAN_AYARLAR.kazanma,
      tema: temaMi(v.tema) ? v.tema : VARSAYILAN_AYARLAR.tema,
      yaziBoyu: yaziBoyuMu(v.yaziBoyu) ? v.yaziBoyu : VARSAYILAN_AYARLAR.yaziBoyu,
      animasyon: animasyonMu(v.animasyon) ? v.animasyon : VARSAYILAN_AYARLAR.animasyon,
    };
  } catch {
    return { ...VARSAYILAN_AYARLAR };
  }
}

export function ayarlariYaz(depo: Depo, a: OyuncuAyarlari): void {
  try {
    depo.setItem(AYAR_ANAHTARI, JSON.stringify({ ...a, desteSurumu: DESTE_SURUMU, dokuSurumu: DOKU_SURUMU }));
  } catch {
    // Tarayıcı saklamaya izin vermezse ayar yalnız bu açılışta geçerli olur.
  }
}

// Açılıştaki dil: adreste ?dil= varsa o (deneme için), yoksa seçilmiş dil, yoksa telefonun dili
// (Türkçe ise Türkçe, Portekizce ise Portekizce, öbürlerinde İngilizce; belge 0).
export function ilkDil(adresSorgusu: string, secili: Dil | null, telefonDili: string): Dil {
  const adres = new URLSearchParams(adresSorgusu).get('dil');
  if (DILLER.includes(adres as Dil)) return adres as Dil;
  if (secili) return secili;
  const telefon = (telefonDili || 'tr').toLowerCase();
  return telefon.startsWith('tr') ? 'tr' : telefon.startsWith('pt') ? 'pt' : 'en';
}
