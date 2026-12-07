// Spider'da "Otomatik çöz" (Kemal, 5 Aralık 2026; belge 1.3, 7. bölüm soru 16: "Hayır, çözüm kesine
// yakınsa konsun"). Klasikteki gibi bir kesinlik Spider'da yok: bütün kartlar dağıtılmış ve açık olsa da
// el kilitlenebilir. Bu yüzden oyun o anki masada kazanan bir hamle dizisi arar; bulursa düğme çıkar ve
// düğme o diziyi oynar. Bulamazsa ya da arama sınırı dolarsa düğme çıkmaz.
// Ne zaman aranır: deste boş, masadaki bütün kartlar açık, el kazanılmamış. Arama sınırlıdır (en çok
// kaç masa durumuna ve en çok kaç milisaniye bakılacağı ayar dosyasında: otomatikCoz →
// spiderAramaSiniri, spiderAramaSuresi; ikisi de Kemal onaylı, 7 Aralık 2026); böylece telefon donmaz. Ekrandan ayrı; testleri testler/spiderCoz.test.ts.

import type { Kart } from './kart';
import { birakilabilirMi, kazandiMi, tasi, tasinabilirMi, type SpiderMasasi } from './spider.ts';
import { ayarSayisi } from '../oyun/ayarOku.ts';

// En çok kaç masa durumuna, en çok kaç milisaniye bakılır (Kemal onaylı, 7 Aralık 2026). Hangisi önce dolarsa
// arama durur ve çözüm "yok" sayılır.
export const SPIDER_ARAMA_SINIRI = Math.max(0, ayarSayisi('otomatikCoz', 'spiderAramaSiniri', 5000));
export const SPIDER_ARAMA_SURESI = Math.max(0, ayarSayisi('otomatikCoz', 'spiderAramaSuresi', 150));

// Çözümün bir adımı: kaynak sütunun sira'dan sonuna kadarki kartları hedef sütuna
export interface CozumHamlesi {
  kaynak: number;
  sira: number;
  hedef: number;
}

// Arama yalnız bu durumda yapılır: deste boş, bütün kartlar açık, el bitmemiş
export function cozumAranirMi(masa: SpiderMasasi): boolean {
  return masa.deste.length === 0 && !kazandiMi(masa) && masa.sutunlar.every((s) => s.every((k) => k.acik));
}

// Masanın özü: aynı kartlar aynı dizilişte (sütunların yeri fark etmez; iki destedeki eş kartlar aynı sayılır)
const kartYazisi = (k: Kart) => `${k.takim[0]}${k.deger}`;
function masaOzu(masa: SpiderMasasi): string {
  return masa.sutunlar
    .map((s) => s.map(kartYazisi).join(','))
    .sort()
    .join('|');
}

// Bir masadaki denenecek hamleler, umut verenden başlayarak (aynı takıma konan, sütunu boşaltan, kartı
// bir büyük kartın üstünden alan önce). Sütunu olduğu gibi boş sütuna taşımak denenmez; aynı masaya
// ikinci kez bakılmaz (masaOzu).
function hamleler(masa: SpiderMasasi): { h: CozumHamlesi; puan: number }[] {
  const sonuc: { h: CozumHamlesi; puan: number }[] = [];
  const ilkBos = masa.sutunlar.findIndex((s) => s.length === 0);
  masa.sutunlar.forEach((s, kaynak) => {
    if (s.length === 0) return;
    // Sütunun sonundaki taşınabilir dizinin başı; yalnız oradan taşınır
    let sira = s.length - 1;
    while (sira > 0 && tasinabilirMi(masa, kaynak, sira - 1)) sira--;
    const kart = s[sira];
    const alt = s[sira - 1];
    const altUygun = !!alt && alt.deger === kart.deger + 1; // alttaki kart zaten bir büyük (başka takım)
    masa.sutunlar.forEach((h, hedef) => {
      if (h.length === 0 && (hedef !== ilkBos || sira === 0)) return;
      if (!birakilabilirMi(masa, kaynak, sira, hedef)) return;
      const ust = h[h.length - 1];
      const ayniTakim = !!ust && ust.takim === kart.takim;
      const puan = (ayniTakim ? 8 : 0) + (sira === 0 ? 4 : 0) + (h.length > 0 ? 2 : 0) + (altUygun ? 0 : 1);
      sonuc.push({ h: { kaynak, sira, hedef }, puan });
    });
  });
  return sonuc.sort((a, b) => b.puan - a.puan);
}

// Kazanan hamle dizisini arar; bulamazsa ya da sınır dolarsa null. sinir: en çok kaç masaya bakılır;
// sure: en çok kaç milisaniye (testler süreyi kapatır: Infinity).
export function spiderCozumu(
  masa: SpiderMasasi,
  sinir: number = SPIDER_ARAMA_SINIRI,
  sure: number = SPIDER_ARAMA_SURESI,
): CozumHamlesi[] | null {
  if (!cozumAranirMi(masa)) return null;
  const bitis = Date.now() + sure;
  const gorulen = new Set<string>();
  const yol: CozumHamlesi[] = [];
  let bakilan = 0;
  let doldu = false;

  const ara = (m: SpiderMasasi): boolean => {
    if (kazandiMi(m)) return true;
    const oz = masaOzu(m);
    if (gorulen.has(oz)) return false;
    gorulen.add(oz);
    // Süreye her 100 masada bir bakılır
    if (++bakilan > sinir || (bakilan % 100 === 0 && Date.now() > bitis)) {
      doldu = true;
      return false;
    }
    for (const { h } of hamleler(m)) {
      const yeni = tasi(m, h.kaynak, h.sira, h.hedef);
      if (!yeni) continue;
      yol.push(h);
      if (ara(yeni)) return true;
      yol.pop();
      if (doldu) return false;
    }
    return false;
  };

  return ara(masa) ? [...yol] : null;
}

// Çözümü baştan sona uygular; her adımdaki masalar (sonuncusu kazanılmış el). Bir adım uymazsa null.
export function cozumuOyna(masa: SpiderMasasi, cozum: CozumHamlesi[]): SpiderMasasi[] | null {
  const adimlar: SpiderMasasi[] = [];
  let m = masa;
  for (const h of cozum) {
    const yeni = tasi(m, h.kaynak, h.sira, h.hedef);
    if (!yeni) return null;
    adimlar.push(yeni);
    m = yeni;
  }
  return adimlar;
}
