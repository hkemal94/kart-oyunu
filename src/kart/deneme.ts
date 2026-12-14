// Yalnız geliştirmede çalışan deneme elleri (adres sonuna ?deneme=kazan, ?deneme=dizi,
// ?deneme=klasik-kazan ya da ?deneme=klasik-orta).
// Ekran görüntüsü ve elle deneme için; yayındaki oyunda açılmaz (Uygulama.tsx, import.meta.env.DEV).
// - kazan: yedi dizi tamam; asa dokunup papazlı sütuna dokununca sekizinci dizi kalkar, oyun biter.
// - dizi: 2 renk, oyun ortası; kupa asını 4. sütundan 1. sütuna taşıyınca bir dizi kalkar.
//   Son sütun boş: "Dağıt" yine de dağıtır (Kemal, 13 Aralık; önceden uyarı çıkıyordu).
// - uzun: Spider, 1 renk, ileri el: üç dizi tamam, desteden iki dağıtım kaldı, sütunlar uzun
//   (masa düzeni denemesi; Kemal, 15 Kasım).
// - cift: Spider, 2 renk (Kemal'in telefon yorumları, 15 Kasım). 8♥'ye çift dokununca 9♠ yerine
//   9♥'nin altına kayar (aynı takım önce); 5♠'ye çift dokununca gidecek yer yok, sallanır. Masada
//   oynanamayan kartlar koyu.
// - klasik-kazan: klasik solitaire, 51 kart temelde; papaza çift dokununca oyun biter. Temeller soldan
//   maça, kupa, karo, sinek: kupa yığını kızda (Q♥) durur, kupa papazı (K♥) 1. sütunda; soldaki ilk
//   yığının K♠ olması doğru (testler/kart.test.ts).
// - klasik-orta: klasik solitaire, 3 kart çekme; hep aynı el, ipucunun ilk önerisiyle 40 hamle oynanmış.
// - klasik-bitir: klasik solitaire, bitmeye yakın el (4. paket, kendiliğinden bitirme): deste ve açılan
//   kartlar boş, sütunlardaki 30 kartın hepsi açık; masada "Otomatik çöz" düğmesi görünür.
// - klasik-coz1: klasik-bitir'in 1 kart çekmeli hâli; 9 kart destede ve açılanlarda (Kemal, 5 Aralık, soru 17).
// - tamamla: Spider, 2 renk (Kemal, 13 Aralık). A♥'ye çift dokununca papazdan ikiliye kupa dizisinin
//   altına gider ve dizi kalkar (soldaki tek 2♥ değil). Son sütun boş: "Dağıt" yine de dağıtır.
// - coz: Spider, 2 renk, kalan üç dizi karışık ve hepsi açık, deste boş; "Otomatik çöz" çıkar (5 Aralık).
// - takvim, gunluk-kazan: günlük mücadele için hazır yıldızlar (aşağıda gunlukDenemesi).
// - pullar: pul koleksiyonu için hazır yıldızlar (aşağıda pulDenemesi).

import type { Kart, RenkSayisi } from './kart';
import { karistir, spiderKartlari, type SpiderMasasi } from './spider.ts';
import { cek, ipuclari, klondikeDagit, tasi, TEMEL_TAKIMLARI, type KlondikeMasasi } from './klondike.ts';
import { ayinGunSayisi, oncekiAy, tarihOku, tarihYaz, type GunlukKaydi } from '../oyun/gunluk.ts';
import { GUN_MS, kareler, type EtkinlikEli, type EtkinlikKaydi } from '../oyun/etkinlik.ts';
import { PUL_GORSELLERI } from '../pul/pullar.ts';

export type DenemeTuru = 'kazan' | 'dizi' | 'uzun' | 'cift' | 'coz' | 'tamamla';

// Her seferinde aynı eli veren basit sayı üreteci
function sabitRastgele(tohum: number): () => number {
  let x = tohum;
  return () => {
    x = (x * 1103515245 + 12345) % 2147483648;
    return x / 2147483648;
  };
}

const ac = (k: Kart): Kart => ({ ...k, acik: true });
// d. dizinin kartları, papazdan asa
const dizisi = (kartlar: Kart[], d: number) =>
  kartlar.filter((k) => k.id.startsWith(`${d}-`)).sort((a, b) => b.deger - a.deger);

export function denemeMasasi(tur: DenemeTuru): { renk: RenkSayisi; masa: SpiderMasasi } {
  if (tur === 'coz') {
    // Otomatik çöz (Kemal, 5 Aralık): 2 renk, beş dizi tamam, kalan üç dizinin 39 kartı karışık ama hepsi
    // açık, deste boş. Oyun bu masada çözümü bulur, "Otomatik çöz" düğmesi çıkar (testler/spiderCoz.test.ts).
    const r = sabitRastgele(2);
    const kartlar = karistir(spiderKartlari(2).slice(0, 39), r).map(ac);
    const sutunlar: Kart[][] = Array.from({ length: 10 }, () => []);
    kartlar.forEach((k, i) => sutunlar[i < 10 ? i : Math.floor(r() * 10)].push(k));
    return { renk: 2, masa: { sutunlar, deste: [], tamamlanan: ['maca', 'kupa', 'maca', 'kupa', 'kupa'], hamle: 0 } };
  }
  if (tur === 'tamamla') {
    // Kemal, 13 Aralık: "iki tık basınca bitebilecek bir sütun olmasına rağmen başka sütuna gidiyor".
    // 2. sütunda tek 2♥, 5. sütunda papazdan ikiliye kupa dizisi, 7. sütunda A♥; son sütun boş.
    const havuz = karistir(spiderKartlari(2), sabitRastgele(11));
    const al = (takim: Kart['takim'], deger: number) => {
      const i = havuz.findIndex((k) => k.takim === takim && k.deger === deger);
      return ac(havuz.splice(i, 1)[0]);
    };
    const dizi = Array.from({ length: 12 }, (_, i) => al('kupa', 13 - i)); // papazdan ikiliye
    const as = al('kupa', 1);
    const ust = [al('maca', 9), al('kupa', 2), al('maca', 12), al('maca', 6), null, al('kupa', 7), as, al('maca', 4), al('maca', 11)];
    const kapali = [4, 4, 3, 4, 2, 4, 3, 4, 4]; // son sütun boş
    const sutunlar: Kart[][] = kapali.map((n, c) => [...havuz.splice(0, n), ...(c === 4 ? dizi : [ust[c]!])]);
    sutunlar.push([]);
    const deste = havuz.splice(0, 40);
    return { renk: 2, masa: { sutunlar, deste, tamamlanan: [], hamle: 0 } };
  }
  if (tur === 'cift') {
    const havuz = karistir(spiderKartlari(2), sabitRastgele(3));
    const al = (takim: Kart['takim'], deger: number) => {
      const i = havuz.findIndex((k) => k.takim === takim && k.deger === deger);
      return ac(havuz.splice(i, 1)[0]);
    };
    // Sütunların en üstteki açık kartları: 9♥, 8♥, 9♠, 5♠ ve öbürleri (5♠'nin gideceği 6 yok)
    const acik = [al('kupa', 9), al('kupa', 8), al('maca', 9), al('maca', 5), al('maca', 13), al('kupa', 2), al('kupa', 11), al('maca', 3), al('maca', 12), al('maca', 7)];
    const kapali = [5, 4, 5, 4, 4, 4, 5, 4, 5, 4]; // 44 kapalı kart; 50 kart destede
    const sutunlar = kapali.map((n, c) => [...havuz.splice(0, n), acik[c]]);
    return { renk: 2, masa: { sutunlar, deste: havuz, tamamlanan: [], hamle: 0 } };
  }
  if (tur === 'kazan') {
    const kartlar = spiderKartlari(1);
    const son = dizisi(kartlar, 7).map(ac);
    const sutunlar: Kart[][] = Array.from({ length: 10 }, () => []);
    sutunlar[0] = son.slice(0, 12); // papazdan ikiliye
    sutunlar[1] = [son[12]]; // as
    return { renk: 1, masa: { sutunlar, deste: [], tamamlanan: Array(7).fill('maca'), hamle: 0 } };
  }
  if (tur === 'uzun') {
    const kartlar = spiderKartlari(1);
    const a = dizisi(kartlar, 3).map(ac); // papazdan asa
    const b = dizisi(kartlar, 4).map(ac);
    const kalan = karistir(
      kartlar.filter((k) => ['0-', '1-', '2-', '3-', '4-'].every((on) => !k.id.startsWith(on))),
      sabitRastgele(5),
    );
    const deste = kalan.splice(0, 20);
    const adetler = [6, 2, 1, 5, 1, 1, 1, 1, 1, 0]; // kalan 19 kart
    const sutunlar = adetler.map((n) => kalan.splice(0, n));
    sutunlar.forEach((s) => {
      if (s.length) s[s.length - 1] = ac(s[s.length - 1]);
    });
    sutunlar[0].push(...a.slice(0, 12)); // papazdan ikiliye uzun açık dizi
    sutunlar[3].push(...b.slice(0, 12));
    sutunlar[9].push(b[12]);
    sutunlar[7].push(a[12]);
    return { renk: 1, masa: { sutunlar, deste, tamamlanan: ['maca', 'maca', 'maca'], hamle: 0 } };
  }
  const kartlar = spiderKartlari(2);
  const hazir = dizisi(kartlar, 3).map(ac); // kupa dizisi
  const kalan = karistir(
    kartlar.filter((k) => !k.id.startsWith('1-') && !k.id.startsWith('3-')),
    sabitRastgele(7),
  );
  const deste = kalan.splice(0, 40);
  const adetler = [2, 5, 5, 3, 5, 5, 5, 4, 4, 0]; // son sütun boş: boşken dağıtma denensin
  const sutunlar = adetler.map((a) => kalan.splice(0, a));
  sutunlar.forEach((s, c) => {
    if (c !== 0 && c !== 3 && s.length) s[s.length - 1] = ac(s[s.length - 1]);
  });
  sutunlar[0].push(...hazir.slice(0, 12));
  sutunlar[3].push(hazir[12]);
  return { renk: 2, masa: { sutunlar, deste, tamamlanan: ['kupa'], hamle: 0 } };
}

export type KlondikeDenemeTuru = 'klasik-kazan' | 'klasik-orta' | 'klasik-bitir' | 'klasik-coz1';

export function klondikeDenemesi(tur: KlondikeDenemeTuru): { masa: KlondikeMasasi } {
  if (tur === 'klasik-kazan') {
    const temeller: Kart[][] = TEMEL_TAKIMLARI.map((takim) =>
      Array.from({ length: takim === 'kupa' ? 12 : 13 }, (_, i) => ({ id: `${takim}-${i + 1}`, takim, deger: i + 1, acik: true })),
    );
    const sutunlar: Kart[][] = Array.from({ length: 7 }, () => []);
    sutunlar[0] = [{ id: 'kupa-13', takim: 'kupa', deger: 13, acik: true }];
    return { masa: { sutunlar, temeller, deste: [], acilan: [], cekme: 1, hamle: 0 } };
  }
  if (tur === 'klasik-bitir' || tur === 'klasik-coz1') {
    // Temelde maça ve karo altıya, kupa ve sinek beşe kadar; kalan 30 kart sütunlarda, ters renk sıralı
    const ust: Record<string, number> = { maca: 6, kupa: 5, karo: 6, sinek: 5 };
    const kart = (takim: Kart['takim'], deger: number): Kart => ({ id: `${takim}-${deger}`, takim, deger, acik: true });
    const temeller: Kart[][] = TEMEL_TAKIMLARI.map((takim) => Array.from({ length: ust[takim] }, (_, i) => kart(takim, i + 1)));
    const dizi = (bas: number, takimlar: Kart['takim'][], adet: number) =>
      Array.from({ length: adet }, (_, i) => kart(takimlar[i % 2], bas - i));
    const sutunlar: Kart[][] = [
      dizi(13, ['maca', 'kupa'], 5), // K♠ Q♥ J♠ 10♥ 9♠
      dizi(13, ['kupa', 'maca'], 4), // K♥ Q♠ J♥ 10♠
      dizi(13, ['karo', 'sinek'], 8), // K♦ Q♣ J♦ 10♣ 9♦ 8♣ 7♦ 6♣
      dizi(13, ['sinek', 'karo'], 4), // K♣ Q♦ J♣ 10♦
      dizi(8, ['kupa', 'maca'], 3), // 8♥ 7♠ 6♥
      dizi(9, ['kupa', 'maca'], 3), // 9♥ 8♠ 7♥
      dizi(9, ['sinek', 'karo'], 3), // 9♣ 8♦ 7♣
    ];
    if (tur === 'klasik-bitir') return { masa: { sutunlar, temeller, deste: [], acilan: [], cekme: 1, hamle: 0 } };
    // klasik-coz1 (Kemal, 5 Aralık, soru 17): 1 kart çekme; son üç sütunun 9 kartı destede (6) ve
    // açılanlarda (3). Sütunlardaki bütün kartlar açık olduğu için "Otomatik çöz" deste doluyken de çıkar.
    const desteye = sutunlar.splice(4, 3).flat();
    const acilan = desteye.splice(0, 3);
    const deste = desteye.map((k) => ({ ...k, acik: false }));
    return { masa: { sutunlar: [...sutunlar, [], [], []], temeller, deste, acilan, cekme: 1, hamle: 0 } };
  }
  let masa = klondikeDagit(3, sabitRastgele(11));
  for (let i = 0; i < 40; i++) {
    const ip = ipuclari(masa)[0];
    if (!ip) break;
    masa = (ip.tur === 'cek' ? cek(masa) : tasi(masa, ip.yer, ip.hedef)) ?? masa;
  }
  return { masa };
}

// Günlük mücadele (8. paket): takvimde gerçekçi görünsün diye hazır yıldızlar. Yalnız geliştirmede
// (?deneme=takvim, ?deneme=gunluk-kazan). Geçen ayın bütün günleri yıldızlı (Ben → Pul koleksiyonu'nda
// bir pul), bu ayda bugünden önceki günlerin çoğu yıldızlı, birkaçı boş; bugün boş.
export function gunlukDenemesi(bugun: string): GunlukKaydi {
  const { yil, ay, gun } = tarihOku(bugun);
  const once = oncekiAy(yil, ay);
  const yildizlar: string[] = [];
  for (let g = 1; g <= ayinGunSayisi(once.yil, once.ay); g++) yildizlar.push(tarihYaz(once.yil, once.ay, g));
  for (let g = 1; g < gun; g++) if (g % 5 !== 3) yildizlar.push(tarihYaz(yil, ay, g));
  return { yildizlar };
}

// Pul koleksiyonu (?deneme=pullar): Ocak, Şubat ve Mart 2027'nin bütün günleri yıldızlı (üç pul ve
// çeyreğin büyük pulu), Mayıs ve Ağustos 2027 de tamam (iki pul daha); Haziran'da birkaç gün eksik.
// Pullar Ocak 2027 ile başlar (Kemal, 7 Aralık 2026); görmek için tarayıcının tarihi 2027'ye alınır.
// Bugünden sonraki aylar yazılmaz. Yalnız geliştirmede.
export function pulDenemesi(bugun: string): GunlukKaydi {
  const yildizlar: string[] = [];
  for (const ay of [1, 2, 3, 5, 6, 8]) {
    const tarih = tarihYaz(2027, ay, 1);
    if (tarih.slice(0, 7) > bugun.slice(0, 7)) continue;
    for (let g = 1; g <= ayinGunSayisi(2027, ay); g++) if (ay !== 6 || g % 7 !== 2) yildizlar.push(tarihYaz(2027, ay, g));
  }
  return { yildizlar: yildizlar.filter((t) => t <= bugun) };
}

// Onaylı pullar (?deneme=pullar-onayli): görseli olan pulların ayları tamam (8 Aralık 2026'dan beri 2027 ve
// 2028'in bütün ayları; kazanılmamış hâl ?deneme=pullar'da görünür). Bugünden sonraki günler yazılmaz
// (bütün pulları görmek için tarayıcının tarihi Ocak 2029'a alınır). Yalnız geliştirmede.
export function onayliPulDenemesi(bugun: string): GunlukKaydi {
  const yildizlar: string[] = [];
  const aylar = Object.keys(PUL_GORSELLERI)
    .filter((a) => /^\d{4}-\d{2}$/.test(a) && PUL_GORSELLERI[a])
    .map((a) => [Number(a.slice(0, 4)), Number(a.slice(5))] as [number, number]);
  for (const [yil, ay] of aylar) for (let g = 1; g <= ayinGunSayisi(yil, ay); g++) yildizlar.push(tarihYaz(yil, ay, g));
  return { yildizlar: yildizlar.filter((t) => t <= bugun) };
}

// Kulüp etkinliği (9. paket) için hazır kayıtlar (yalnız geliştirmede, ekran görüntüsü ve elle deneme):
// - etkinlik: 1. etkinlik bitmiş (kart arkası açık), 2. etkinlik sürüyor (7 kare açık, 8 gün kaldı),
//   3. etkinlik sırada.
// - etkinlik-gecmis: 1. ve 2. etkinliğin süresi bitmiş (1.'de 12 kare açık, iki kare yarım dolu;
//   2.'ye hiç başlanmamış), 3. etkinlik sürüyor.
// - etkinlik-kazan: 2. etkinliğin 19 karesi açık; kalan karenin eli bir hamlede biten Spider.
export function etkinlikDenemesi(tur: 'etkinlik' | 'etkinlik-gecmis' | 'etkinlik-kazan', simdi: number): { kayit: EtkinlikKaydi; el: EtkinlikEli } {
  const gun = GUN_MS;
  if (tur === 'etkinlik-gecmis') {
    const ilk = simdi - 31 * gun;
    return {
      kayit: { ilk, acilan: { 1: [0, 1, 2, 3, 5, 6, 8, 9, 12, 13, 16, 19] }, sonradan: {}, yarim: { 1: [4, 7] }, biten: {} },
      el: { no: 1, kare: 10 },
    };
  }
  const ilk = simdi - 9 * gun;
  const biten = { 1: ilk + 3 * gun };
  const hepsi = Array.from({ length: 20 }, (_, i) => i);
  if (tur === 'etkinlik-kazan') {
    const son = kareler(2).findIndex((k) => k.oyun === 'spider');
    return {
      kayit: { ilk, acilan: { 1: hepsi, 2: hepsi.filter((i) => i !== son) }, sonradan: {}, yarim: {}, biten },
      el: { no: 2, kare: son },
    };
  }
  return { kayit: { ilk, acilan: { 1: hepsi, 2: [0, 3, 5, 6, 10, 13, 17] }, sonradan: {}, yarim: {}, biten }, el: { no: 2, kare: 1 } };
}
