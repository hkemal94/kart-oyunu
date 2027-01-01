// Kulüp etkinliği (yol haritası 9; belge 8.2; Kemal'in 8 cevabı, 1 Aralık 2026). Kurallar ekrandan
// ayrı; testleri testler/etkinlik.test.ts. Bu dosya ekrana dokunmaz.
//
// Kemal'in kararları (1 Aralık):
// - Adı "Kulüp etkinliği" / "Club event". Etkinlikler ekranda yalnız sırasıyla anılır (Kulüp etkinliği 1, 2…).
// - Her etkinlik bir kart arkası açar. Önce yedi kartpostal yeri (belgedeki sırayla), sonra 12 paket deste.
// - Izgara 4×5 = 20 kare. Kazanılan el bir kare açar; kayıpta ceza yok.
// - Izgarayı bitiren beklemeden sıradaki etkinliğe geçer (etkinlik günlük değil).
// - Karelerde Spider ve klasik solitaire karışık; renk zorluğu söyler (kolay krem, orta Sessiz Bej, zor kiremit;
//   karede 1, 2, 3 nokta da).
// - Her etkinlik 14 gün (ayarlar.json → etkinlik.gun).
// - Süresi biten etkinlik (Kemal, 1 Aralık; throwback yerine): geçmiş etkinlikler süresiz açık kalır,
//   yalnız bedeli iki kat: 14 gün bitince kalan her kare iki kazanılmış el ister (20 karenin 12'si
//   açıldıysa kalan 8 kare 16 el). Hiç başlanmamış geçmiş etkinlik 20 × 2 = 40 el. Süresi içinde
//   açılan kareler açık kalır.
//
// - Zorluk ↔ oyun (ZORLUK_OYUNLARI): kolay Spider 1 renk ya da klasik 1 kart, orta Spider 2 renk, zor
//   Spider 4 renk ya da klasik 3 kart.
// - İki katın gösterimi A: kalan kare ikiye bölünür, her kazanılan el bir yarıyı açar; sayaç "8 / 16 el · iki kat".
//
// Kemal onaylı (7 Aralık 2026): ilk etkinlik oyuncu oyunu ilk açtığında başlar (ilkAcilis); karelerdeki
// kolay / orta / zor sayıları (ayarlar.json → etkinlik: 10 kolay, 6 orta, 4 zor); 12 destenin sırası
// (belgedeki yazılış sırası).

import { ayarSayisi } from './ayarOku.ts';
import { tohumluRastgele } from './gunluk.ts';
import { KATALOG, oyundaMi, type KozmetikKatalogu } from './kozmetikKatalogu.ts';
import { yarimElOku, yarimElSil, yarimElYaz, type Depo, type YarimEl } from './yarimEl.ts';

// ---------------------------------------------------------------------------------------------
// Etkinlikler. Konu yalnız kod içinde: ekranda etkinliğin sıra numarası yazar. Kartpostal yerleri Kemal'in
// 15 Kasım seçimi (belge 8.2); metin dosyasındaki adları ekranda küçük "konu" satırı olarak görünür.
// Destelerin adı [Kemal] olduğu için ekranda konu yazmaz.

export interface Etkinlik {
  no: number; // 1'den başlar; kalıcı kimlik (kayıt ve görsel bununla tutulur). Ekranda ekranNo(no) yazar
  konu: string; // kod içi kimlik
  konuYazisi: boolean; // metin dosyasında "etkinlik.konu.{no}" var mı (yalnız Kemal'in seçtiği yer adları)
}

const YERLER = ['iskele', 'liman', 'stadyum', 'ciftlik', 'merkez', 'tepe', 'sahil'];
// 12 paket deste (belge 4.2): beş mahallenin her biri için iki deste, sonra iki renk destesi. Sıra onaylı 7 Aralık.
const DESTELER = ['liman', 'iskele', 'ciftlik', 'merkez', 'stadyum'].flatMap((m) => [`deste-${m}-1`, `deste-${m}-2`]).concat(['deste-renk-1', 'deste-renk-2']);

export const ETKINLIKLER: Etkinlik[] = [
  ...YERLER.map((y) => ({ konu: `kartpostal-${y}`, konuYazisi: true })),
  ...DESTELER.map((d) => ({ konu: d, konuYazisi: false })),
].map((e, i) => ({ ...e, no: i + 1 }));

export const ETKINLIK_SAYISI = ETKINLIKLER.length;

// Oynanış sırası (Kemal, 1 Ocak 2027: "hazır olana kadar görünmez"). Oyuncu yalnız kart arkası çizilmiş, yani kozmetik
// kataloğunda (kozmetikler.json → kartArkasi → etkinlik-N) "oyunda: true" olan etkinliklere gelir. Çizilmemişler bu listenin
// sonunda bekler: görseli gelip "oyunda: true" yapılan etkinlik sona eklenir, süren oyuncuların sırası kaymaz (3'ten önce
// başka biri çizilirse o, burada 3'ün önüne alınır).
const OYNANIS_SIRASI = [1, 2, 8, 9, 10, 11, 12, 13, 18, 19, 3, 4, 5, 6, 7, 14, 15, 16, 17];
export const etkinlikSirasi = (k: KozmetikKatalogu = KATALOG): number[] => OYNANIS_SIRASI.filter((no) => oyundaMi('kartArkasi', `etkinlik-${no}`, k));
const SIRA = etkinlikSirasi();

// Ekranda yazan sıra: oynanan etkinlikler 1, 2, 3… diye atlamadan sayılır. Sırada olmayan etkinlik ekrana çıkmaz.
export const ekranNo = (no: number, sira: number[] = SIRA): number => (sira.includes(no) ? sira.indexOf(no) + 1 : no);

// ---------------------------------------------------------------------------------------------
// Izgara: 4 sütun × 5 satır (Kemal). Kare sırası soldan sağa, yukarıdan aşağıya.

export const SUTUN = 4;
export const SATIR = 5;
export const KARE_SAYISI = SUTUN * SATIR;

export type Zorluk = 'kolay' | 'orta' | 'zor';
export const ZORLUKLAR: Zorluk[] = ['kolay', 'orta', 'zor'];
export const NOKTA: Record<Zorluk, number> = { kolay: 1, orta: 2, zor: 3 };

export interface Kare {
  zorluk: Zorluk;
  oyun: 'spider' | 'klasik';
  oyunZorluk: number; // Spider: renk sayısı (1/2/4); klasik: çekme (1/3)
}

// Zorluk ↔ oyun (Kemal, 1 Aralık): kolay Spider 1 renk ya da klasik 1 kart; orta Spider 2 renk; zor
// Spider 4 renk ya da klasik 3 kart.
export const ZORLUK_OYUNLARI: Record<Zorluk, { oyun: Kare['oyun']; oyunZorluk: number }[]> = {
  kolay: [
    { oyun: 'spider', oyunZorluk: 1 },
    { oyun: 'klasik', oyunZorluk: 1 },
  ],
  orta: [{ oyun: 'spider', oyunZorluk: 2 }],
  zor: [
    { oyun: 'spider', oyunZorluk: 4 },
    { oyun: 'klasik', oyunZorluk: 3 },
  ],
};

// Bir ızgarada kaç kolay, orta, zor kare (onaylı 7 Aralık; ayarlar.json → etkinlik; 10 + 6 + 4 = 20, testi
// ayar dosyasındaki toplamı ızgarayla karşılaştırır). Toplam 20'yi tutmazsa fazlası zordan, ortadan
// kesilir; kolay kalan kareler olur.
export function zorlukSayilari(oku = ayarSayisi): Record<Zorluk, number> {
  const tam = (v: number) => Math.max(0, Math.floor(v));
  const zor = Math.min(KARE_SAYISI, tam(oku('etkinlik', 'zor', 4)));
  const orta = Math.min(KARE_SAYISI - zor, tam(oku('etkinlik', 'orta', 6)));
  const kolay = KARE_SAYISI - zor - orta;
  return { kolay, orta, zor };
}

// Etkinliğin kareleri: etkinlik numarasından türeyen sabit karıştırma; her telefonda aynı ızgara.
export function kareler(no: number, sayilar = zorlukSayilari()): Kare[] {
  const r = tohumluRastgele(0x9e3779b1 ^ (no * 2654435761));
  const liste: Zorluk[] = ZORLUKLAR.flatMap((z) => Array.from({ length: sayilar[z] }, () => z));
  for (let i = liste.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [liste[i], liste[j]] = [liste[j], liste[i]];
  }
  return liste.map((zorluk) => {
    const secenek = ZORLUK_OYUNLARI[zorluk];
    return { zorluk, ...secenek[Math.floor(r() * secenek.length)] };
  });
}

// ---------------------------------------------------------------------------------------------
// Kayıt. Telefonun tarayıcısında saklanır.

export interface EtkinlikKaydi {
  ilk: number | null; // ilk etkinliğin başladığı an (ms); onaylı 7 Aralık: oyunun ilk açılışı
  acilan: Record<string, number[]>; // etkinlik no → açılan kareler (ne zaman açıldığına bakmadan)
  sonradan: Record<string, number[]>; // etkinlik no → süresi bittikten sonra (iki elle) açılan kareler
  yarim: Record<string, number[]>; // etkinlik no → süresi bittikten sonra iki elin biri kazanılmış kareler
  biten: Record<string, number>; // etkinlik no → ızgaranın bittiği an (ms); kart arkası açıldı
}

export const ETKINLIK_ANAHTARI = 'kartOyunu.etkinlik';
export const bosEtkinlik = (): EtkinlikKaydi => ({ ilk: null, acilan: {}, sonradan: {}, yarim: {}, biten: {} });

const anMi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;
const noMu = (k: string) => /^\d+$/.test(k) && Number(k) >= 1 && Number(k) <= ETKINLIK_SAYISI;

export function etkinlikOku(depo: Pick<Depo, 'getItem'>): EtkinlikKaydi {
  try {
    const v = JSON.parse(depo.getItem(ETKINLIK_ANAHTARI) ?? 'null') as Partial<EtkinlikKaydi> | null;
    if (!v || typeof v !== 'object') return bosEtkinlik();
    const liste = (ham: unknown) => {
      const sonuc: Record<string, number[]> = {};
      for (const [k, l] of Object.entries((ham ?? {}) as Record<string, unknown>)) {
        if (!noMu(k) || !Array.isArray(l)) continue;
        sonuc[k] = [...new Set(l.filter((i) => Number.isInteger(i) && i >= 0 && i < KARE_SAYISI))].sort((a, b) => a - b);
      }
      return sonuc;
    };
    const acilan = liste(v.acilan);
    // Sonradan açılan kare açılanların içindedir; yarım kare açılmamıştır
    const sonradan = Object.fromEntries(Object.entries(liste(v.sonradan)).map(([k, l]) => [k, l.filter((i) => acilan[k]?.includes(i))]));
    const yarim = Object.fromEntries(Object.entries(liste(v.yarim)).map(([k, l]) => [k, l.filter((i) => !acilan[k]?.includes(i))]));
    const biten: Record<string, number> = {};
    for (const [k, t] of Object.entries(v.biten ?? {})) if (noMu(k) && anMi(t)) biten[k] = t;
    return { ilk: anMi(v.ilk) ? v.ilk : null, acilan, sonradan, yarim, biten };
  } catch {
    return bosEtkinlik();
  }
}

export function etkinlikYaz(depo: Pick<Depo, 'setItem'>, k: EtkinlikKaydi): void {
  try {
    depo.setItem(ETKINLIK_ANAHTARI, JSON.stringify(k));
  } catch {
    // saklama kapalıysa ilerleme yalnız bu açılışta durur
  }
}

// İlk açılış (Kemal onaylı, 7 Aralık 2026): kayıtta başlangıç yoksa şimdi yazılır. Bir kez çalışır.
export function ilkAcilis(k: EtkinlikKaydi, simdi: number): EtkinlikKaydi {
  return k.ilk === null ? { ...k, ilk: simdi } : k;
}

// ---------------------------------------------------------------------------------------------
// Etkinlik takvimi (tek yer). Her etkinlik başladığı andan 14 gün sürer; ızgara erken biterse sıradaki
// hemen başlar, bitmezse süre dolunca sıradaki başlar. Süresi biten etkinlik "geçmiş" olur: süresiz
// oynanır, kalan her kare iki el ister (Kemal, 1 Aralık).

export const GUN_MS = 24 * 60 * 60 * 1000;
export const etkinlikGunu = () => ayarSayisi('etkinlik', 'gun', 14); // Kemal, 1 Aralık

export type DonemDurumu = 'bitti' | 'gecmis' | 'etkin';

export interface Donem {
  no: number; // etkinlik
  baslangic: number; // ms
  bitis: number; // süre dolumu (ms)
  durum: DonemDurumu; // bitti: ızgara bitti · gecmis: süre bitti, iki kat bedelle oynanır · etkin: sürüyor
}

export interface Takvim {
  donemler: Donem[]; // başlamış dönemler, eskiden yeniye
  etkin: Donem | null;
  sirada: number | null; // etkin olanın arkasından gelecek etkinlik (kilitli)
}

export function takvim(k: EtkinlikKaydi, simdi: number, gun = etkinlikGunu()): Takvim {
  const donemler: Donem[] = [];
  if (k.ilk === null) return { donemler, etkin: null, sirada: null };
  let s = k.ilk;
  for (const [i, no] of SIRA.entries()) {
    const bitis = s + gun * GUN_MS;
    const biten = k.biten[no];
    if (biten !== undefined && biten >= s && biten < bitis) {
      donemler.push({ no, baslangic: s, bitis, durum: 'bitti' });
      s = biten;
      continue;
    }
    if (simdi < bitis) {
      const etkin: Donem = { no, baslangic: s, bitis, durum: 'etkin' };
      donemler.push(etkin);
      return { donemler, etkin, sirada: SIRA[i + 1] ?? null };
    }
    // Süresi biten: ızgara sonradan (iki kat bedelle) bittiyse kart arkası açıktır, yine "bitti" görünür
    donemler.push({ no, baslangic: s, bitis, durum: arkaAcikMi(k, no) ? 'bitti' : 'gecmis' });
    s = bitis;
  }
  return { donemler, etkin: null, sirada: null };
}

export const acilanKareler = (k: EtkinlikKaydi, no: number) => k.acilan[no] ?? [];
export const arkaAcikMi = (k: EtkinlikKaydi, no: number) => k.biten[no] !== undefined;
// Açılan kart arkaları, etkinlik sırasıyla
export const acilanArkalar = (k: EtkinlikKaydi) =>
  ETKINLIKLER.filter((e) => arkaAcikMi(k, e.no)).map((e) => e.no);

// Kalan süre: gün, saat, dakika (aşağı yuvarlanır). Telefonun saati geri alınmışsa bir etkinliğin süresini aşmaz
// (önceden "113 gün kaldı" diyebiliyordu; 25 Aralık 2026).
export function kalanSure(bitis: number, simdi: number, sureGun = etkinlikGunu()): { gun: number; saat: number; dakika: number } {
  const dk = Math.max(0, Math.floor(Math.min(bitis - simdi, sureGun * GUN_MS) / 60000));
  return { gun: Math.floor(dk / 1440), saat: Math.floor((dk % 1440) / 60), dakika: dk % 60 };
}

export const sonradanAcilan = (k: EtkinlikKaydi, no: number) => k.sonradan[no] ?? [];
export const yarimKareler = (k: EtkinlikKaydi, no: number) => k.yarim[no] ?? [];

// Süresi bitmiş etkinliğin el bedeli: kalan kareler × 2 (Kemal, 1 Aralık). toplam: süre bittiğinde
// kalan karelerin istediği el; yapilan: o zamandan beri kazanılan el (yarım kareler dahil).
export function gecmisEl(k: EtkinlikKaydi, no: number): { yapilan: number; toplam: number } {
  const zamanindaAcilan = acilanKareler(k, no).length - sonradanAcilan(k, no).length;
  return {
    toplam: (KARE_SAYISI - zamanindaAcilan) * 2,
    yapilan: sonradanAcilan(k, no).length * 2 + yarimKareler(k, no).length,
  };
}

// Bir kare daha kaç el ister: açık kare 0; etkin etkinlikte 1; geçmişte 2 (yarım dolu kare 1)
export function kareBedeli(k: EtkinlikKaydi, no: number, kare: number, durum: DonemDurumu): number {
  if (acilanKareler(k, no).includes(kare) || durum === 'bitti') return 0;
  if (durum === 'etkin') return 1;
  return yarimKareler(k, no).includes(kare) ? 1 : 2;
}

export interface KareSonucu {
  kayit: EtkinlikKaydi;
  acildi: boolean; // bu kazançla kare açıldı
  yarimDoldu: boolean; // geçmiş etkinlikte iki elin ilki kazanıldı, kare yarım
  tamamlandi: boolean; // bu kareyle ızgara bitti, kart arkası açıldı
}

// Etkinlik eli kazanıldı. Etkin etkinlikte kare açılır; süresi bitmiş etkinlikte kare iki elde açılır
// (ilk el yarım doldurur). Henüz başlamamış (sıradaki) etkinlikte bir şey olmaz. Izgara bitince kart
// arkası açılır; süresi içinde bittiyse sıradaki etkinlik (takvimde) o an başlar.
export function kareAc(k: EtkinlikKaydi, no: number, kare: number, simdi: number, gun = etkinlikGunu()): KareSonucu {
  const yok = { kayit: k, acildi: false, yarimDoldu: false, tamamlandi: false };
  const donem = takvim(k, simdi, gun).donemler.find((d) => d.no === no);
  if (!donem || donem.durum === 'bitti' || kare < 0 || kare >= KARE_SAYISI) return yok;
  const eski = acilanKareler(k, no);
  if (eski.includes(kare)) return yok;
  const sirala = (l: number[]) => [...l].sort((a, b) => a - b);
  if (donem.durum === 'gecmis' && !yarimKareler(k, no).includes(kare)) {
    return { kayit: { ...k, yarim: { ...k.yarim, [no]: sirala([...yarimKareler(k, no), kare]) } }, acildi: false, yarimDoldu: true, tamamlandi: false };
  }
  const yeni = sirala([...eski, kare]);
  const kayit: EtkinlikKaydi = { ...k, acilan: { ...k.acilan, [no]: yeni } };
  if (donem.durum === 'gecmis') {
    kayit.yarim = { ...k.yarim, [no]: yarimKareler(k, no).filter((i) => i !== kare) };
    kayit.sonradan = { ...k.sonradan, [no]: sirala([...sonradanAcilan(k, no), kare]) };
  }
  const tamamlandi = yeni.length === KARE_SAYISI;
  if (tamamlandi) kayit.biten = { ...k.biten, [no]: simdi };
  return { kayit, acildi: true, yarimDoldu: false, tamamlandi };
}

// ---------------------------------------------------------------------------------------------
// Etkinlik elinin yarısı: normal ve günlük yarım elden ayrı saklanır. Tek etkinlik yarım eli olur;
// hangi etkinliğin hangi karesi olduğu yanında durur.

export const ETKINLIK_YARIM_ANAHTARI = 'kartOyunu.etkinlikYarimEl';

export interface EtkinlikEli {
  no: number;
  kare: number;
}

export interface EtkinlikYarimEl extends EtkinlikEli {
  el: YarimEl;
}

export function etkinlikYarimElOku(depo: Pick<Depo, 'getItem'>): EtkinlikYarimEl | null {
  const el = yarimElOku(depo, ETKINLIK_YARIM_ANAHTARI);
  if (!el) return null;
  try {
    const v = JSON.parse(depo.getItem(ETKINLIK_YARIM_ANAHTARI) ?? 'null');
    const no = v?.etkinlik;
    const kare = v?.kare;
    if (!Number.isInteger(no) || no < 1 || no > ETKINLIK_SAYISI) return null;
    if (!Number.isInteger(kare) || kare < 0 || kare >= KARE_SAYISI) return null;
    return { no, kare, el };
  } catch {
    return null;
  }
}

export const etkinlikYarimElEki = (e: EtkinlikEli) => ({ etkinlik: e.no, kare: e.kare });

export const etkinlikYarimElYaz = (depo: Depo, e: EtkinlikEli, el: YarimEl) =>
  yarimElYaz(depo, { ...el, ...etkinlikYarimElEki(e) } as unknown as YarimEl, ETKINLIK_YARIM_ANAHTARI);

export const etkinlikYarimElSil = (depo: Depo) => yarimElSil(depo, ETKINLIK_YARIM_ANAHTARI);

export const ayniKareMi = (y: EtkinlikYarimEl, e: EtkinlikEli) => y.no === e.no && y.kare === e.kare;

// ---------------------------------------------------------------------------------------------
// Eski kayıt (1.0.4 ve öncesi): çizilmemiş etkinlikler de sıradaydı. Oyuncu onlardan birinde kare açmış, yarım el bırakmış ya
// da ızgarayı bitirmiş olabilir. Emeği, aynı sırada artık oynanan etkinliğe taşınır (3. sıradaki 3 → 8, 4 → 9…; o etkinliğe
// zaten dokunulmuşsa sıradaki dokunulmamışa): açık ve yarım kare sayısı, süre ve açılan arka korunur. Çizilmiş etkinliklerin
// kaydına dokunulmaz. Taşınacak bir şey yoksa kayıt aynen döner; taşınan kayıt ikinci kez taşınmaz.

// Kareler taşınırken zorluğu (olabiliyorsa oyunu da) aynı olan kareyle eşleşir; ızgaraların zorluk sayıları aynı olduğu için
// kalan iş değişmez. once: yarım elin karesi; eldeki oyun sürsün diye ilk o eşleşir.
function kareEslemesi(eski: number, yeni: number, once?: number): number[] {
  const a = kareler(eski);
  const b = kareler(yeni);
  const esi: number[] = Array(KARE_SAYISI).fill(-1);
  const bos = new Set(b.keys());
  const sira = [...a.keys()].sort((x, y) => Number(y === once) - Number(x === once));
  const ayniZorluk = (x: Kare, y: Kare) => x.zorluk === y.zorluk;
  for (const uyar of [(x: Kare, y: Kare) => ayniZorluk(x, y) && ayniEl(x, y), ayniZorluk, () => true])
    for (const i of sira) {
      if (esi[i] >= 0) continue;
      const j = [...bos].find((n) => uyar(a[i], b[n]));
      if (j === undefined) continue;
      esi[i] = j;
      bos.delete(j);
    }
  return esi;
}
const ayniEl = (x: Pick<Kare, 'oyun' | 'oyunZorluk'>, y: Pick<Kare, 'oyun' | 'oyunZorluk'>) => x.oyun === y.oyun && x.oyunZorluk === y.oyunZorluk;

export interface Tasima {
  kayit: EtkinlikKaydi;
  el: EtkinlikEli | null; // yarım elin yeni yeri
  tasinan: Record<number, number>; // eski etkinlik → yeni etkinlik
}

export function eskiKaydiTasi(k: EtkinlikKaydi, el: EtkinlikEli | null, sira: number[] = SIRA): Tasima {
  const dolu = (no: number) => !!k.acilan[no]?.length || !!k.yarim[no]?.length || k.biten[no] !== undefined || el?.no === no;
  const tasinacak = ETKINLIKLER.map((e) => e.no).filter((no) => !sira.includes(no) && dolu(no));
  const sonuc: Tasima = { kayit: k, el, tasinan: {} };
  for (const no of tasinacak) {
    const bosMu = (n: number | undefined): n is number => n !== undefined && !dolu(n) && !Object.values(sonuc.tasinan).includes(n);
    const yeni = [sira[no - 1], ...sira].find(bosMu);
    if (yeni === undefined) continue; // yer kalmadı: kayıtta durur, ekranda görünmez
    const esi = kareEslemesi(no, yeni, el?.no === no ? el.kare : undefined);
    const tasi = (l: Record<string, number[]>) => {
      const { [no]: eski, ...kalan } = l;
      return eski ? { ...kalan, [yeni]: eski.map((i) => esi[i]).sort((a, b) => a - b) } : l;
    };
    const { [no]: an, ...biten } = sonuc.kayit.biten;
    sonuc.kayit = {
      ...sonuc.kayit,
      acilan: tasi(sonuc.kayit.acilan),
      sonradan: tasi(sonuc.kayit.sonradan),
      yarim: tasi(sonuc.kayit.yarim),
      biten: an === undefined ? sonuc.kayit.biten : { ...biten, [yeni]: an },
    };
    if (el?.no === no) sonuc.el = { no: yeni, kare: esi[el.kare] };
    sonuc.tasinan[no] = yeni;
  }
  return sonuc;
}

// Açılışta bir kez: kaydı ve etkinlik yarım elini taşır, telefona yazar. Dönen eşleme seçili kart arkası içindir (Uygulama).
export function eskiKaydiYenile(depo: Depo): Record<number, number> {
  const y = etkinlikYarimElOku(depo);
  const t = eskiKaydiTasi(etkinlikOku(depo), y && { no: y.no, kare: y.kare });
  if (!Object.keys(t.tasinan).length) return {};
  // Yarım elin oyunu yeni karede yoksa (bugünkü ızgaralarda olmaz) el kapanır: kayıp sayılmaz, kare kapalı kalır
  if (y && t.el && t.el.no !== y.no) {
    if (ayniEl(kareler(t.el.no)[t.el.kare], { oyun: y.el.oyun, oyunZorluk: y.el.zorluk })) etkinlikYarimElYaz(depo, t.el, y.el);
    else etkinlikYarimElSil(depo);
  }
  etkinlikYaz(depo, t.kayit);
  return t.tasinan;
}
