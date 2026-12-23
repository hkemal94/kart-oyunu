// Klasik solitaire'de el kilitlendi mi (Kemal, 23 Aralık 2026: "deste bir tur hamlesiz dönünce uyarsın"). Ekrandan ayrı;
// testleri testler/klondikeKilit.test.ts.
//
// "Hamle kalmadı" yalnız kanıtlanınca denir. İlerleme üç şeydir: kapalı bir kartın açılması, desteden açılan bir kartın
// masaya ya da temele gitmesi, temeldeki kart sayısının artması. İlerleme olmadan yapılabilen bütün taşımalar (temelden
// geri almak dahil) denenir; hiçbiri ilerlemeye varmıyorsa el kazanılamaz. Arama sınırına takılırsa uyarı verilmez.
// Desteden gelebilecek kartlar her çekiş sayısı için (1 ya da 3) desteyi gerçekten çevirerek bulunur.

import type { Kart } from './kart';
import { birakilabilirMi, cek, ipuclari, KLONDIKE_SUTUN_SAYISI, tasi, type Hedef, type KlondikeIpucu, type KlondikeMasasi, type Yer } from './klondike.ts';

const ARAMA_SINIRI = 3000; // en çok bu kadar masa durumu (telefon donmasın); dolarsa "bilinmiyor"

// Bir turdaki dokunuş sayısı: destenin baştan sona açılması ve bir kez dönmesi. Destede ve açılanlarda kart yoksa 0.
export function turUzunlugu(masa: KlondikeMasasi): number {
  const n = masa.deste.length + masa.acilan.length;
  return n === 0 ? 0 : Math.ceil(n / masa.cekme) + 1;
}

// Hiçbir şey oynamadan yalnız desteye dokunarak en üste gelebilecek kartlar (şu an açık olan dahil). Yarım kalan tur
// biter, sonra baştan tam bir tur: 3 kart çekmede iki turun üste getirdiği kartlar farklı olabilir.
export function gelebilecekKartlar(masa: KlondikeMasasi): Kart[] {
  const gelen = new Map<string, Kart>();
  let m = masa;
  let donus = 0;
  for (;;) {
    const ust = m.acilan[m.acilan.length - 1];
    if (ust) gelen.set(ust.id, ust);
    if (m.deste.length === 0 && ++donus > 1) break;
    const yeni = cek(m);
    if (!yeni) break;
    m = yeni;
  }
  return [...gelen.values()];
}

// Masanın özü (deste hariç: arama sürerken deste değişmez)
const oz = (m: KlondikeMasasi) => `${m.temeller.map((t) => t.length).join(',')}|${m.sutunlar.map((s) => s.map((k) => k.id).join(',')).join('|')}`;
// Görülen masalar için: sütunların yeri fark etmez
const sirasizOz = (m: KlondikeMasasi) => `${m.temeller.map((t) => t.length).join(',')}|${m.sutunlar.map((s) => s.map((k) => k.id).join(',')).sort().join('|')}`;
const temeldeki = (m: KlondikeMasasi) => m.temeller.reduce((t, y) => t + y.length, 0);
const kapali = (m: KlondikeMasasi) => m.sutunlar.reduce((t, s) => t + s.filter((k) => !k.acik).length, 0);

const HEDEFLER: Hedef[] = [{ tur: 'temel' }, ...Array.from({ length: KLONDIKE_SUTUN_SAYISI }, (_, no): Hedef => ({ tur: 'sutun', no }))];

// Masadaki bütün kurala uygun taşımalar (açılan kart hariç); temelden sütuna geri almak da var
function tasimalar(m: KlondikeMasasi): { yer: Yer; hedef: Hedef }[] {
  const sonuc: { yer: Yer; hedef: Hedef }[] = [];
  const dene = (yer: Yer, kart: Kart) => {
    if (birakilabilirMi(m, yer, { tur: 'temel' })) sonuc.push({ yer, hedef: { tur: 'temel' } });
    m.sutunlar.forEach((h, no) => {
      // Değeri tutmayan sütun kural işlevine sorulmaz (hız)
      if (h.length > 0 && h[h.length - 1].deger !== kart.deger + 1) return;
      if (birakilabilirMi(m, yer, { tur: 'sutun', no })) sonuc.push({ yer, hedef: { tur: 'sutun', no } });
    });
  };
  m.sutunlar.forEach((s, no) => s.forEach((k, sira) => k.acik && dene({ tur: 'sutun', no, sira }, k)));
  m.temeller.forEach((t, no) => t.length && dene({ tur: 'temel', no }, t[t.length - 1]));
  return sonuc;
}

// İlerlemeye giden yol: hangi masada hangi adım. Son adım desteden gelecek bir kartsa "kart" onun kimliği.
export interface Yol {
  adimlar: Map<string, { yer: Yer; hedef: Hedef } | null>; // null: desteden "kart" beklenir
  kart: string | null;
}
export type KilitDurumu =
  | { tur: 'hamleVar'; yol: Yol }
  | { tur: 'kilitli' }
  | { tur: 'bilinmiyor' };

export function kilitDurumu(masa: KlondikeMasasi, sinir = ARAMA_SINIRI): KilitDurumu {
  const gelen = gelebilecekKartlar(masa);
  const basTemel = temeldeki(masa);
  const basKapali = kapali(masa);
  type Dugum = { m: KlondikeMasasi; once: Dugum | null; h: { yer: Yer; hedef: Hedef } | null };
  const kuyruk: Dugum[] = [{ m: masa, once: null, h: null }];
  const gorulen = new Set([sirasizOz(masa)]);
  const yolu = (d: Dugum, son: Dugum['h'], kart: string | null): KilitDurumu => {
    const adimlar: Yol['adimlar'] = new Map([[oz(d.m), son]]);
    for (let x: Dugum = d; x.once; x = x.once) adimlar.set(oz(x.once.m), x.h);
    return { tur: 'hamleVar', yol: { adimlar, kart } };
  };
  for (let i = 0; i < kuyruk.length; i++) {
    const d = kuyruk[i];
    for (const k of gelen) {
      const el = { ...d.m, acilan: [k] };
      if (HEDEFLER.some((h) => birakilabilirMi(el, { tur: 'acilan' }, h))) return yolu(d, null, k.id);
    }
    for (const t of tasimalar(d.m)) {
      const yeni = tasi(d.m, t.yer, t.hedef)!;
      if (kapali(yeni) < basKapali || temeldeki(yeni) > basTemel) return yolu(d, t, null);
      const o = sirasizOz(yeni);
      if (gorulen.has(o)) continue;
      if (gorulen.size >= sinir) return { tur: 'bilinmiyor' };
      gorulen.add(o);
      kuyruk.push({ m: yeni, once: d, h: t });
    }
  }
  return { tur: 'kilitli' };
}

// Uyarı çıksın mı: masada ipucu olan bir taşıma da yoksa ve el kilitliyse
export const hamleKalmadiMi = (masa: KlondikeMasasi): boolean =>
  ipuclari(masa).every((i) => i.tur === 'cek') && kilitDurumu(masa).tur === 'kilitli';

// İpucu düğmesinin göstereceği (Kemal, 23 Aralık 2026: "sonsuza kadar kart çek demesin"). Masada ya da desteden işe yarar
// hamle varsa eskisi gibi. Yalnız "kart çek" kaldıysa: el kilitliyse boş liste (ekran "hamle kalmadı" der); ilerleme ancak
// ara adımlarla geliyorsa (ör. temelden kart indirip üstüne desteden kart koymak) sıradaki adım. "yol" bir önceki ipucunun
// döndürdüğü yoldur: ipucu indirttiği kartı hemen geri göndertmesin. bilinmiyor: arama yetmedi, liste boşsa ekran "hamle
// kalmadı" demez, yalnız gösterecek ipucu olmadığını söyler (turDoldu: deste bir tur hamlesiz döndü).
export function klondikeIpucu(masa: KlondikeMasasi, yol: Yol | null, turDoldu = false): { liste: KlondikeIpucu[]; yol: Yol | null; bilinmiyor?: boolean } {
  const adim = (y: Yol): KlondikeIpucu[] | null => {
    if (!y.adimlar.has(oz(masa))) return null;
    const a = y.adimlar.get(oz(masa));
    if (a) return [{ tur: 'tasi', ...a }];
    const ust = masa.acilan[masa.acilan.length - 1];
    if (ust?.id !== y.kart) return [{ tur: 'cek' }];
    const hedef = HEDEFLER.find((h) => birakilabilirMi(masa, { tur: 'acilan' }, h));
    return hedef ? [{ tur: 'tasi', yer: { tur: 'acilan' }, hedef }] : null;
  };
  // Beklenen kart artık üste gelmiyorsa (3 kart çekmede tur değişince olabilir) yol bırakılır
  if (yol && (yol.kart === null || gelebilecekKartlar(masa).some((k) => k.id === yol.kart))) {
    const liste = adim(yol);
    if (liste) return { liste, yol };
  }
  const liste = ipuclari(masa);
  if (liste.some((i) => i.tur !== 'cek')) return { liste, yol: null };
  const durum = kilitDurumu(masa);
  if (durum.tur === 'kilitli') return { liste: [], yol: null };
  if (durum.tur === 'bilinmiyor') return { liste: turDoldu ? [] : liste, yol: null, bilinmiyor: true };
  return { liste: adim(durum.yol) ?? liste, yol: durum.yol };
}
