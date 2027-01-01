import { useSesOlaylari } from '../ses/useSesOlaylari';
import { masayaAit, surukleniyor } from '../kart/ortak';
import { dagitma } from '../ses/ses';
import { KazanmaKatmani, useKazanmaHareketi } from './KazanmaHareketi';
import { useGeriTusuEtkisiz } from './geriTusu';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as TepkiOlayi } from 'react';
import { m, type MetinAnahtari } from '../metinler';
import type { OyuncuAyarlari } from '../oyun/oyuncuAyarlari';
import { yarimMi, type YarimEl } from '../oyun/yarimEl';
import {
  BilgiSatiri,
  ElBirakmaSorusu,
  HareketKalkani,
  hareketAzMi,
  konumYazisi,
  MasaDugmeleri,
  Mola,
  OyunSonu,
  ReklamKutusu,
  useElBirakma,
  useElKaydi,
  ayriKayit,
  useHaklar,
  useHareket,
  useKapaliGelen,
  useKayanlar,
  masaPayi,
  useMasaBlogu,
  usePuan,
  useSure,
  type Ucus,
} from './masaOrtak';
import { spiderOzeti } from '../kart/puan';
import { KartYuzu } from '../kart/KartYuzu';
import { gunlukRastgele, type GunlukEl } from '../oyun/gunluk';
import type { EtkinlikEli } from '../oyun/etkinlik';
import { useEtkinlikKaresi } from './Etkinlik';
import { tarihYazisi, useGunlukYildiz } from './Gunluk';
import { ekranaGoreAralik, KART_ORANI, kartOlcusu, sutunKonumlari, yelpazeEni } from '../kart/duzen';
import { AKIS_ADIMI, DAGITIM_ADIMI, DIZI_KART_SAYISI, HAREKET, toplamSure } from '../kart/hareket';
import type { Kart, RenkSayisi } from '../kart/kart';
import {
  ciftDokunusHedefi,
  dagitToparlamadan,
  destedenDagit,
  geriAl,
  ipuclari,
  kazandiMi,
  koyulasacakKartlar,
  spiderDagit,
  SPIDER_DIZI,
  SPIDER_SUTUN_SAYISI,
  tasi,
  tasinabilirMi,
  tasiToparlamadan,
  type Ipucu,
  type SpiderMasasi,
} from '../kart/spider';
import { cozumAranirMi, cozumuOyna, spiderCozumu, type CozumHamlesi } from '../kart/spiderCoz';

// Masa (yol haritası, 2. paket): Spider kurallarıyla oynanır (kurallar src/kart/spider.ts).
// Üstte ince bilgi satırı (süre, hamle), ortada kartlar, altta tamamlanan diziler ve deste,
// en altta düğmeler. Karta dokun, sonra sütuna dokun; ya da sürükle. Kurala uymayan taşımada
// kart yerine döner ve hafifçe sallanır. Altta "Geri al" ve "İpucu" (4. paket): geri al son
// hamleyi geri getirir; haklar toplamdır, elde yenilenmez; bitince reklam kutusu çıkar
// (src/oyun/haklar.ts). İpucu bir hamleyi kısa süre parlatır, arka arkaya basınca sıradaki gelir.
// Otomatik çöz (Kemal, 5 Aralık; belge 1.3, soru 16): deste bitmiş ve bütün kartlar açıkken oyun o masada
// kazanan bir hamle dizisi arar (src/kart/spiderCoz.ts, sınırlı arama); bulursa masanın altında "Otomatik
// çöz" düğmesi çıkar, basınca o dizi iki hamle arası kısa beklemeyle oynanır (hareket → cozum). Tek geri
// al adımıdır; sürerken masaya dokununca hemen biter. Bulamazsa düğme çıkmaz.
// Kemal'in telefon yorumları (15 Kasım): karta çift dokununca gidebileceği yere kayar (yer yoksa
// sallanır); yeni elde ve "Dağıt"ta kartlar desteden teker teker uçar; tamamlanan sıra astan papaza
// teker teker "Tamamlanan diziler"e akar; o an oynanamayan açık kartlar biraz koyu (ayardan kapanır).

const ARALIK = 3; // sütunlar arası boşluk (piksel; Kemal, 15 Kasım: örnek ekran)
// Kemal, 15 Kasım: kart boyu ve aralık ekran yüksekliğine göre (src/kart/duzen.ts). Kart uzun
// ekranda en çok bu orana kadar uzar; aralık kartın bu paylarından fazla açılmaz.
const EN_COK_ORAN = 1.6;
const EN_COK_ACIK = 0.52;
const EN_COK_KAPALI = 0.22; // kapalı kartlar sık, açıklar daha geniş (Kemal, 15 Kasım: örnek ekran)
const EN_AZ_KAPALI = 0.1;
// Ekrana göre aralık bu uzunluktaki sütun sıkışmadan sığacak kadar açılır (5 kapalı, 10 açık)
const BEKLENEN_KAPALI = 5;
const BEKLENEN_ACIK = 10;
// Alt şeritteki dar yelpaze: her kart bir öncekinin bu kadarını açık bırakır (kart eninin payı)
const YELPAZE_ADIMI = 0.3;
const UYARI_SURESI = 2600; // boş sütun uyarısı ekranda bu kadar kalır (milisaniye)
const RED_SURESI = 380; // reddedilen kartın sallanma süresi (milisaniye)
const IPUCU_SURESI = 1600; // ipucunun parlama süresi (milisaniye)
const CIFT_DOKUNMA = 350; // iki dokunuş arası bu kadar kısaysa çift dokunuş (milisaniye)

// Tamamlanıp masadan kalkan, "Tamamlanan diziler"e akan kart: kalkmadan önceki yeri
interface Akan {
  k: Kart;
  x: number;
  y: number;
}
// Başlatılacak hareket: desteden teker teker gelen kartlar ve akan kartlar
interface Istek {
  no: number;
  dagitilan: string[];
  akanlar: Akan[];
}
// Her kartın hangi sütunda olduğu (son hamlede yer değiştirenler kayarken üstte çizilir)
const yerler = (masa: SpiderMasasi) => {
  const h = new Map<string, string>();
  masa.sutunlar.forEach((s, c) => s.forEach((k) => h.set(k.id, `s${c}`)));
  return h;
};

interface Secim {
  sutun: number;
  sira: number;
}
interface Surukleme extends Secim {
  baslaX: number;
  baslaY: number;
  x: number;
  y: number;
  tutX: number; // parmağın kartın sol üst köşesine uzaklığı
  tutY: number;
  basladi: boolean;
  isaretci: number; // sürükleyen parmak; ikinci bir parmak bu kartı oynatamaz, bırakamaz (24 Aralık 2026)
  masa: SpiderMasasi; // hangi masada tutuldu
}

interface Ozellik {
  renk: RenkSayisi;
  anaEkran: () => void; // masadan çıkar; yarım el saklanır (7. paket)
  oyunSecimi: () => void; // oyun sonundan
  gunlukAc: () => void; // Kazandın'daki "Günlük": takvim sayfası (30 Aralık 2026)
  ayarlar: OyuncuAyarlari;
  ayarAc: () => void;
  ustAcik: boolean; // Ayarlar ya da Deste (Özelleştirme) masanın üstünde açık: süre durur, Mola kâğıdı altta bekler
  devam?: YarimEl; // kaldığı yerden açılan el (7. paket)
  baslangic?: SpiderMasasi; // yalnız geliştirmedeki deneme eli için
  gunluk?: GunlukEl; // günlük mücadele eli (8. paket): dağıtım günün sabit karıştırmasıyla
  etkinlik?: EtkinlikEli; // kulüp etkinliği eli (9. paket): kazanınca o kare açılır; dağıtım her seferinde yeni
  arkaKullan?: (no: number) => void; // ızgara bitince oyun sonundaki "Şimdi kullan"
}

export function Masa({ renk, anaEkran, oyunSecimi, gunlukAc, ayarlar, ayarAc, ustAcik, devam, baslangic, gunluk, etkinlik, arkaKullan }: Ozellik) {
  // Günlük elde "Yeni el" aynı günün elini baştan dağıtır (8. paket)
  const dagitim = () => spiderDagit(renk, gunluk ? gunlukRastgele(gunluk) : undefined);
  const [masa, setMasa] = useState<SpiderMasasi>(() => (devam?.masa as SpiderMasasi | undefined) ?? baslangic ?? dagitim());
  const [el, setEl] = useState(0); // yeni elde kartlar yeniden dağıtılarak gelsin diye
  const [secim, setSecim] = useState<Secim | null>(null);
  const [tutulan, setSurukleme] = useState<Surukleme | null>(null);
  const surukleme = masayaAit(tutulan, masa); // masa değiştiyse sürükleme düşer
  const [red, setRed] = useState<Secim | null>(null);
  const [uyari, setUyari] = useState<MetinAnahtari | null>(null);
  const [gecmis, setGecmis] = useState<SpiderMasasi[]>([]); // geri al için önceki masalar
  // Geri al ve ipucu hakları, bitince reklam kutusu (masaOrtak.tsx)
  // Mola kâğıdı (30 Aralık 2026): açıkken süre durur
  const [mola, setMola] = useState(false);
  const haklar = useHaklar();
  const [yananIpucu, setIpucu] = useState<{ masa: SpiderMasasi; ipucu: Ipucu; sayi: number } | null>(null);
  const ipucu = masayaAit(yananIpucu, masa); // ipucu yalnız ait olduğu masada yanar
  const ipucuSirasi = useRef(0); // arka arkaya basınca sıradaki ipucu
  const sonDokunus = useRef<{ id: string; zaman: number } | null>(null);
  const [akanlar, setAkanlar] = useState<Akan[]>([]);
  const [istek, setIstek] = useState<Istek | null>(null);
  const desteRef = useRef<HTMLSpanElement>(null);
  const tamamRef = useRef<HTMLSpanElement>(null);
  const kayan = useKayanlar();
  // Masa ekranı doldurur; kart alanı bilgi satırı ile alt şerit arasındaki yükseklik (masaOrtak.tsx)
  const { masaRef, blokRef, alanRef, alan } = useMasaBlogu();
  const hareket = useHareket(alanRef);
  const kapaliGelen = useKapaliGelen();
  const koyulasacak = useMemo(() => koyulasacakKartlar(masa), [masa]);
  // Otomatik çöz: bulunan çözüm (hangi masa için bulunduğuyla) ve oynanmakta olan hamleleri
  const [cozum, setCozum] = useState<{ masa: SpiderMasasi; hamleler: CozumHamlesi[] } | null>(null);
  const [kuyruk, setKuyruk] = useState<CozumHamlesi[]>([]);

  const kazandi = kazandiMi(masa);
  // El kazanılınca geri tuşu etkisiz: kazanma hareketi ve oyun sonu kutusu (ödül akışı) bölünmez (8 Aralık 2026)
  useGeriTusuEtkisiz(kazandi);
  // Ses ve titreşim (src/ses/)
  useSesOlaylari('spider', { hamle: masa.hamle, eslesme: masa.tamamlanan.length, deste: masa.deste.length, kazandi }, surukleme?.basladi || secim, red);
  // Süre: el başında başlar, kazanınca durur
  const { saniye, sifirla: sureyiSifirla } = useSure(kazandi, devam?.saniye, ustAcik || mola || !!haklar.kutu);
  // Puan ve seri (6. paket; src/kart/puan.ts). El yarımken bırakmak seriyi bitirir.
  const puan = usePuan('spider', renk, spiderOzeti(masa, saniye), kazandi);
  // Kaldığı yerden devam ve istatistik (7. paket)
  const kayit = useElKaydi({ oyun: 'spider', zorluk: renk, masa } as Parameters<typeof useElKaydi>[0], saniye, kazandi, !!devam, ayriKayit(gunluk, etkinlik));
  const gunlukSonuc = useGunlukYildiz(gunluk, kazandi);
  const etkinlikSonuc = useEtkinlikKaresi(etkinlik, kazandi);
  const birakma = useElBirakma(yarimMi(masa.hamle, kazandi), () => {
    puan.seriyiBitir();
    kayit.birak();
  });

  // Uyarı ve sallanma kendiliğinden kaybolur
  useEffect(() => {
    if (!uyari) return;
    const z = setTimeout(() => setUyari(null), UYARI_SURESI);
    return () => clearTimeout(z);
  }, [uyari]);
  useEffect(() => {
    if (!yananIpucu) return;
    const z = setTimeout(() => setIpucu(null), IPUCU_SURESI);
    return () => clearTimeout(z);
  }, [yananIpucu]);
  // Masa değişince ipucu baştan sayılır
  useEffect(() => {
    ipucuSirasi.current = 0;
    setIpucu(null);
  }, [masa]);
  useEffect(() => {
    if (!red) return;
    const z = setTimeout(() => setRed(null), RED_SURESI);
    return () => clearTimeout(z);
  }, [red]);

  useEffect(() => setSecim(null), [el]);

  const { en: kartEn, boy: kartBoy } = kartOlcusu(alan.en, alan.tamBoy, SPIDER_SUTUN_SAYISI, ARALIK, KART_ORANI, EN_COK_ORAN);
  const aralik = ekranaGoreAralik(kartBoy, alan.boy, {
    kapaliSayisi: BEKLENEN_KAPALI,
    acikSayisi: BEKLENEN_ACIK,
    enCokAcik: EN_COK_ACIK,
    enCokKapali: EN_COK_KAPALI,
  });
  const kose = Math.max(3, kartEn * 0.1);
  // Alt şerit: tamamlanan diziler ve deste standart boyda, dar yelpaze
  const altBoy = Math.round(kartEn * KART_ORANI);
  const yelpazeAdim = Math.max(6, Math.round(kartEn * YELPAZE_ADIMI));

  // Her sütundaki kartın üstten uzaklığı; uzun sütun alana sığsın diye sıkışır (önce kapalılar).
  const sutunKonumu = (s: Kart[]) =>
    sutunKonumlari(
      s.map((k) => k.acik),
      aralik,
      kartBoy,
      alan.boy,
      kartBoy * EN_AZ_KAPALI,
    );
  const konumlar = masa.sutunlar.map(sutunKonumu);


  // Kart eni tam piksele yuvarlanınca artan pay sütun aralarına dağılır: sütunlar iki kenara eşit uzanır
  const ara = Math.max(ARALIK, (alan.en - kartEn * SPIDER_SUTUN_SAYISI) / (SPIDER_SUTUN_SAYISI - 1));
  const sutunX = (c: number) => c * (kartEn + ara);
  const sutunBul = (istemciX: number) => {
    const r = alanRef.current!.getBoundingClientRect();
    const c = Math.floor((istemciX - r.left + ara / 2) / (kartEn + ara));
    return Math.min(SPIDER_SUTUN_SAYISI - 1, Math.max(0, c));
  };

  // Her hamlede önceki masa geçmişe girer. ara: toparlanmadan önceki hâl; bir dizi tamamlandıysa
  // kartları oradaki yerlerinden akar. dagitilan: desteden teker teker gelen kartlar.
  const hamleYap = (yeni: SpiderMasasi, ara?: SpiderMasasi | null, dagitilan: string[] = [], gecmiseYaz = true) => {
    if (gecmiseYaz) setGecmis((g) => [...g, masa]);
    kayan.isaretle(yerler(masa), yerler(yeni));
    let akan: Akan[] = [];
    if (ara && yeni.tamamlanan.length > masa.tamamlanan.length) {
      const kalan = new Set(yeni.sutunlar.flatMap((s) => s.map((k) => k.id)));
      ara.sutunlar.forEach((s, c) => {
        const konum = sutunKonumu(s);
        s.forEach((k, i) => {
          if (!kalan.has(k.id)) akan.push({ k, x: sutunX(c), y: konum[i] });
        });
      });
      // En alttaki astan başlayarak papaza
      akan = akan.sort((a, b) => a.k.deger - b.k.deger);
    }
    setAkanlar(akan);
    setMasa(yeni);
    if (akan.length || dagitilan.length) setIstek((o) => ({ no: (o?.no ?? 0) + 1, dagitilan, akanlar: akan }));
  };

  // Yeni elde kartlar desteden teker teker gelir (kaldığı yerden açılan elde ve deneme elinde değil)
  const dagitilanEl = useRef(-1);
  useLayoutEffect(() => {
    if (!alan.olculdu || dagitilanEl.current === el) return;
    dagitilanEl.current = el;
    if (el === 0 && (devam || baslangic)) return;
    const sira = masa.sutunlar
      .flatMap((s, c) => s.map((k, i) => ({ id: k.id, n: i * SPIDER_SUTUN_SAYISI + c })))
      .sort((a, b) => a.n - b.n)
      .map((a) => a.id);
    setIstek((o) => ({ no: (o?.no ?? 0) + 1, dagitilan: sira, akanlar: [] }));
  }, [el, alan.olculdu]);

  // Hareketi başlatır: önce desteden gelenler, sonra akan kartlar (kart önce yerine kayar)
  useLayoutEffect(() => {
    if (!istek) return;
    // Dağıtma sesi ve titreşimi: her kart masaya düştüğü an bir tık (Kemal, 8 Aralık; hareketi değiştirmez)
    if (istek.dagitilan.length) dagitma(istek.dagitilan.length, DAGITIM_ADIMI, HAREKET.ucus);
    const alanR = alanRef.current?.getBoundingClientRect();
    if (!alanR) return;
    const desteR = desteRef.current?.getBoundingClientRect();
    const kimden = desteR
      ? { x: desteR.right - kartEn - alanR.left, y: desteR.top - alanR.top }
      : { x: alan.en - kartEn, y: alan.boy };
    const ucuslar: Ucus[] = istek.dagitilan.map((id, j) => ({ id, kimden, gecikme: j * DAGITIM_ADIMI, sure: HAREKET.ucus }));
    const akisBasi = istek.dagitilan.length ? toplamSure(istek.dagitilan.length, DAGITIM_ADIMI, HAREKET.ucus) : HAREKET.kayma;
    const tamamR = tamamRef.current?.getBoundingClientRect();
    const akanDizi = istek.akanlar.length / DIZI_KART_SAYISI;
    istek.akanlar.forEach((a, j) => {
      if (!tamamR) return;
      const sira = masa.tamamlanan.length - akanDizi + Math.floor(j / DIZI_KART_SAYISI);
      const kime = { x: tamamR.left + sira * yelpazeAdim - alanR.left, y: tamamR.top - alanR.top };
      ucuslar.push({ id: a.k.id, kime, gecikme: akisBasi + j * AKIS_ADIMI, sure: HAREKET.akisUcusu });
    });
    // Gelen açık kartlar kapalı uçar, hepsi yerine oturunca açılır; dizi tamamlayan dağıtımda akış bekletilmez
    if (istek.dagitilan.length) {
      const gelen = new Set(istek.dagitilan);
      kapaliGelen.gizle(istek.akanlar.length ? [] : masa.sutunlar.flatMap((s) => s.filter((k) => k.acik && gelen.has(k.id)).map((k) => k.id)));
    }
    hareket.baslat(ucuslar, () => {
      kapaliGelen.ac();
      if (istek.akanlar.length) setAkanlar([]);
    });
  }, [istek?.no]);

  // Çözüm araması: koşul tutunca, ekran çizildikten hemen sonra (arama sınırlı; src/kart/spiderCoz.ts)
  useEffect(() => {
    setCozum(null);
    if (kuyruk.length > 0 || !cozumAranirMi(masa)) return;
    const z = setTimeout(() => {
      const hamleler = spiderCozumu(masa);
      if (hamleler) setCozum({ masa, hamleler });
    }, 0);
    return () => clearTimeout(z);
  }, [masa]);

  // "Otomatik çöz": önceki masa geçmişe bir kez girer; hamleler sırayla oynanır
  const cozBas = () => {
    if (!cozum || cozum.masa !== masa) return;
    setSecim(null);
    setGecmis((g) => [...g, masa]);
    if (hareketAzMi()) {
      const adimlar = cozumuOyna(masa, cozum.hamleler);
      if (adimlar?.length) setMasa(adimlar[adimlar.length - 1]);
      return;
    }
    setKuyruk(cozum.hamleler);
  };
  useEffect(() => {
    if (kuyruk.length === 0 || hareket.kilitli) return; // tamamlanan sıra akarken bekler
    const z = setTimeout(() => {
      const [h, ...kalan] = kuyruk;
      const sonuc = tasi(masa, h.kaynak, h.sira, h.hedef);
      if (!sonuc) {
        setKuyruk([]);
        return;
      }
      hamleYap(sonuc, tasiToparlamadan(masa, h.kaynak, h.sira, h.hedef), [], false);
      setKuyruk(kalan);
    }, HAREKET.cozum);
    return () => clearTimeout(z);
  }, [kuyruk, hareket.kilitli]);
  // Sürerken masaya dokununca kalan hamleler hemen oynanır
  const cozumuBitir = () => {
    hareket.bitir();
    if (kuyruk.length === 0) return;
    const adimlar = cozumuOyna(masa, kuyruk);
    setAkanlar([]);
    if (adimlar?.length) setMasa(adimlar[adimlar.length - 1]);
    setKuyruk([]);
  };

  const geriAlBas = () => {
    setSecim(null);
    const sonuc = geriAl(masa, gecmis);
    if (!sonuc) return;
    if (!haklar.geriAlKullan()) return;
    setMasa(sonuc.masa);
    setGecmis(sonuc.gecmis);
  };

  const ipucuBas = () => {
    setSecim(null);
    const liste = ipuclari(masa);
    if (liste.length === 0) {
      setUyari('masa.uyari.hamleYok');
      return;
    }
    haklar.ipucuIste(masa, () => {
      const sira = ipucuSirasi.current % liste.length;
      ipucuSirasi.current = sira + 1;
      setIpucu((o) => ({ masa, ipucu: liste[sira], sayi: (o?.sayi ?? 0) + 1 }));
    });
  };

  const yeniEl = () => {
    hareket.bitir();
    setKuyruk([]);
    setAkanlar([]);
    setMasa(dagitim());
    setEl((e) => e + 1);
    setGecmis([]);
    puan.yeniEl();
    kayit.yeniEl();
    setSurukleme(null);
    setUyari(null);
    sureyiSifirla();
  };

  // Taşımayı dener; kurala uymazsa kart yerinde kalır (sürüklenen kart yumuşakça geri döner)
  const dene = (kaynak: number, sira: number, hedef: number) => {
    setSecim(null);
    if (kaynak === hedef) return;
    const sonuc = tasi(masa, kaynak, sira, hedef);
    if (sonuc) hamleYap(sonuc, tasiToparlamadan(masa, kaynak, sira, hedef));
    else setRed({ sutun: kaynak, sira });
  };

  // Çift dokunuş (Kemal, 15 Kasım): dizi gidebileceği en iyi yere kayar; yer yoksa sallanır
  const ciftDokun = (sutun: number, sira: number) => {
    setSecim(null);
    const hedef = ciftDokunusHedefi(masa, sutun, sira);
    if (hedef === null) setRed({ sutun, sira });
    else dene(sutun, sira, hedef);
  };

  const dagit = () => {
    setSecim(null);
    // Boş sütun varken de dağıtılır (Kemal, 13 Aralık); deste bitince destedenDagit null döner
    const sonuc = destedenDagit(masa);
    if (!sonuc) return;
    // "Dağıt": on kart desteden teker teker sütunlara uçar
    const once = new Set(masa.sutunlar.flatMap((s) => s.map((k) => k.id)));
    const ara = dagitToparlamadan(masa);
    const gelen = (ara ?? sonuc).sutunlar.map((s) => s[s.length - 1]).filter((k) => k && !once.has(k.id)).map((k) => k.id);
    hamleYap(sonuc, ara, gelen);
  };

  const kartBas = (e: TepkiOlayi<HTMLDivElement>, sutun: number, sira: number) => {
    e.stopPropagation();
    // Yalnız birlikte taşınabilen dizi (açık, aynı takım, sıralı) sürüklenir
    if (surukleme && !e.isPrimary) return; // bir parmak kart tutarken öbürü ikinci kart alamaz
    if (!tasinabilirMi(masa, sutun, sira)) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    setSurukleme({
      sutun,
      sira,
      baslaX: e.clientX,
      baslaY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      tutX: e.clientX - r.left,
      tutY: e.clientY - r.top,
      basladi: false,
      isaretci: e.pointerId,
      masa,
    });
  };

  const kartKay = (e: TepkiOlayi<HTMLDivElement>) => {
    if (!surukleme || surukleme.isaretci !== e.pointerId) return;
    const basladi = surukleniyor(surukleme, e);
    setSurukleme({ ...surukleme, x: e.clientX, y: e.clientY, basladi });
    if (basladi && !surukleme.basladi) setSecim(null);
  };

  // Sistem dokunuşu kesti (ya da kart parmaktan koptu): yalnız o parmağın sürüklemesi biter
  const kartIptal = (e: TepkiOlayi<HTMLDivElement>) => setSurukleme((o) => (o?.isaretci === e.pointerId ? null : o));

  const kartBirak = (e: TepkiOlayi<HTMLDivElement>, sutun: number, sira: number) => {
    e.stopPropagation();
    if (tutulan && tutulan.isaretci !== e.pointerId) return; // kartı tutan öbür parmak
    const s = surukleme;
    setSurukleme(null);
    if (tutulan && !s) return; // kart tutulurken masa değişti: bırakış hamle sayılmaz
    // Kısa sürüklemede parmak, ekran yeni konumu çizmeden kalkabilir: bırakılan yere de bakılır, yoksa dokunuş sanılırdı
    if (s && surukleniyor(s, e)) {
      dene(s.sutun, s.sira, sutunBul(e.clientX));
      return;
    }
    // Dokunuş. Aynı karta iki kez hızlı dokununca çift dokunuş.
    const id = masa.sutunlar[sutun][sira].id;
    const simdi = Date.now();
    const onceki = sonDokunus.current;
    sonDokunus.current = { id, zaman: simdi };
    if (onceki && onceki.id === id && simdi - onceki.zaman < CIFT_DOKUNMA) {
      sonDokunus.current = null;
      ciftDokun(sutun, sira);
      return;
    }
    if (secim && secim.sutun !== sutun) {
      sonDokunus.current = null; // bu dokunuş bir taşımaydı
      dene(secim.sutun, secim.sira, sutun);
    } else if (secim && secim.sutun === sutun && secim.sira === sira) {
      setSecim(null);
    } else if (tasinabilirMi(masa, sutun, sira)) {
      setSecim({ sutun, sira });
    } else if (masa.sutunlar[sutun][sira].acik) {
      setSecim(null);
      setRed({ sutun, sira });
    } else {
      setSecim(null);
    }
  };

  const alaniBirak = (e: TepkiOlayi<HTMLDivElement>) => {
    if (secim) dene(secim.sutun, secim.sira, sutunBul(e.clientX));
  };

  const tasinanMi = (c: number, i: number) => surukleme?.basladi && surukleme.sutun === c && i >= surukleme.sira;
  const seciliMi = (c: number, i: number) => secim && secim.sutun === c && i >= secim.sira;
  const reddedildiMi = (c: number, i: number) => red && red.sutun === c && i >= red.sira;
  // İpucu: taşınacak dizi ve gideceği sütunun üstteki kartı (boşsa yuvası) parlar
  const ip = ipucu?.ipucu.tur === 'tasi' ? ipucu.ipucu : null;
  const ipucuMu = (c: number, i: number) =>
    !!ip && ((ip.kaynak === c && i >= ip.sira) || (ip.hedef === c && i === masa.sutunlar[c].length - 1));

  const alanR = alanRef.current?.getBoundingClientRect();
  const destedenKalan = masa.deste.length / SPIDER_SUTUN_SAYISI;

  // Kazanma hareketi (5 Aralık): el kazanılınca, öbür hareketler bitince; sonra oyun sonu kutusu
  // Oyun sonu kutusu da aynı ana kadar bekler: son sıra akarken görünüp kaybolmasın (23 Aralık 2026)
  const elBitti = kazandi && !hareket.kilitli && kuyruk.length === 0;
  const kutlama = useKazanmaHareketi(elBitti);

  return (
    <main className="masa" ref={masaRef}>
      <div className="masa-blok" ref={blokRef} style={masaPayi(kartBoy)}>
      <BilgiSatiri
        saniye={saniye}
        hamle={masa.hamle}
        ayarlar={ayarlar}
        mola={() => setMola(true)}
        gunluk={gunluk && tarihYazisi(gunluk.tarih, true)}
        etkinlik={etkinlik?.no}
      />

      <div className="oyun-alani" ref={alanRef} onPointerUp={alaniBirak}>
        {masa.sutunlar.map((_, c) => (
          <div
            key={`yuva-${c}`}
            className={`yuva ${secim && secim.sutun !== c ? 'hedef' : ''} ${
              ip && ip.hedef === c && masa.sutunlar[c].length === 0 ? 'ipucu' : ''
            }`}
            style={{ left: sutunX(c), width: kartEn, height: kartBoy, borderRadius: kose }}
          />
        ))}
        <div key={el} className="kart-katmani" style={{ '--kayma': `${HAREKET.kayma}ms` } as CSSProperties}>
          {/* Kartlar hep aynı sırada çizilir: sütun değişince yeniden dağıtılıyormuş gibi oynamasın.
              Akan kartlar (tamamlanan sıra) da aynı sıranın içinde, yerlerinden "Tamamlanan diziler"e gider. */}
          {[
            ...masa.sutunlar.flatMap((s, c) => s.map((k, i) => ({ k, c, i, akan: -1 }))),
            ...akanlar.map((a, j) => ({ k: a.k, c: -1, i: j, akan: j })),
          ]
            .sort((a, b) => (a.k.id < b.k.id ? -1 : 1))
            .map(({ k, c, i, akan }) => {
              if (akan >= 0) {
                const a = akanlar[akan];
                return (
                  <div key={k.id} data-kart={k.id} className="kart-yeri akan" style={{ transform: konumYazisi(a.x, a.y), zIndex: 600 + akan }}>
                    <KartYuzu kart={k} genislik={kartEn} yukseklik={kartBoy} />
                  </div>
                );
              }
              const tasinan = tasinanMi(c, i);
              let left = sutunX(c);
              let top = konumlar[c][i];
              if (tasinan && surukleme && alanR) {
                left = surukleme.x - surukleme.tutX - alanR.left;
                top = surukleme.y - surukleme.tutY - alanR.top + (konumlar[c][i] - konumlar[c][surukleme.sira]);
              }
              // O an hiçbir yere gidemeyen, arkada kalan açık kart biraz koyu; en öndeki kart hiç koyu olmaz (ayar; kurallar src/kart/spider.ts)
              const soluk = ayarlar.koyulastir && koyulasacak.has(k.id);
              const sinif = [
                'kart-yeri',
                tasinan ? 'tasiniyor' : '',
                seciliMi(c, i) ? 'secili' : '',
                reddedildiMi(c, i) ? 'reddedildi' : '',
                ipucuMu(c, i) ? 'ipucu' : '',
                soluk ? 'soluk' : '',
              ].join(' ');
              return (
                <div
                  key={k.id}
                  data-kart={k.id}
                  className={sinif}
                  style={{
                    transform: konumYazisi(left, top),
                    zIndex: tasinan ? 500 + i : kayan.kayanlar.has(k.id) ? 300 + i : i,
                  }}
                  onPointerDown={(e) => kartBas(e, c, i)}
                  onPointerMove={kartKay}
                  onPointerUp={(e) => kartBirak(e, c, i)}
                  onPointerCancel={kartIptal}
                  onLostPointerCapture={kartIptal}
                >
                  {/* İpucu her basışta yeniden parlasın diye kart yeniden çizilir. Gövde şeridin altından yalnız
                      üstü örtülen kartta başlar; sütunun en alttaki kartı tam boy (Kemal, 8 Aralık) */}
                  <KartYuzu key={ipucuMu(c, i) ? `ip-${ipucu?.sayi}` : 'k'} kart={kapaliGelen.gorunen(k)} genislik={kartEn} yukseklik={kartBoy} cevir govdeUstu={i < masa.sutunlar[c].length - 1 ? aralik.acik : 0} />
                </div>
              );
            })}
        </div>

        {/* Otomatik çöz: yalnız oyun bu masada kazanan diziyi bulduysa görünür; oyun kendisi başlatmaz */}
        {cozum && cozum.masa === masa && kuyruk.length === 0 && !hareket.kilitli && !kazandi && (
          <button className="dugme ana bitir-dugmesi" onPointerUp={(e) => e.stopPropagation()} onClick={cozBas}>
            {m('masa.otomatikCoz')}
          </button>
        )}
      </div>

      {/* Alt şerit (Kemal, 15 Kasım): solda tamamlanan diziler, sağda deste; ikisi de dar yelpaze.
          Boş dizi yuvası çizilmez, yalnız sayaç kalır. Sol el düzeninde ikisi yer değiştirir. */}
      <section className={`masa-alt ${ayarlar.solEl ? 'sol-el' : ''}`}>
        <div className="masa-alt-sira">
          <div className="tamamlanan" aria-label={`${m('masa.tamamlanan')} ${masa.tamamlanan.length}/${SPIDER_DIZI}`}>
            {masa.tamamlanan.length > 0 && (
              <span ref={tamamRef} className="alt-yelpaze" style={{ width: yelpazeEni(masa.tamamlanan.length, kartEn, yelpazeAdim), height: altBoy }}>
                {masa.tamamlanan.map((takim, i) => (
                  <KartYuzu
                    key={`dolu-${i}`}
                    kart={{ takim, deger: 13, acik: true }}
                    genislik={kartEn}
                    sinif="tamam"
                    // Akan sıra yerine varana kadar görünmez
                    stil={{
                      position: 'absolute',
                      left: i * yelpazeAdim,
                      top: 0,
                      visibility: i >= masa.tamamlanan.length - akanlar.length / DIZI_KART_SAYISI ? 'hidden' : undefined,
                    }}
                  />
                ))}
              </span>
            )}
            <span className="sayac">
              {masa.tamamlanan.length}/{SPIDER_DIZI}
            </span>
          </div>
          <button
            key={ipucu?.ipucu.tur === 'dagit' ? `deste-${ipucu.sayi}` : 'deste'}
            className={`deste ${ipucu?.ipucu.tur === 'dagit' ? 'ipucu' : ''}`}
            style={{ height: altBoy }}
            disabled={masa.deste.length === 0}
            onClick={dagit}
            aria-label={m('masa.deste')}
          >
            <span className="deste-yazi">{masa.deste.length ? m('masa.deste') : m('masa.desteBos')}</span>
            <span
              ref={desteRef}
              className={`deste-yigin ${destedenKalan === 0 ? 'bos' : ''}`}
              style={{ width: Math.max(kartEn, yelpazeEni(destedenKalan, kartEn, yelpazeAdim)), height: altBoy, borderRadius: kose }}
            >
              {Array.from({ length: destedenKalan }, (_, i) => (
                <KartYuzu
                  key={i}
                  // Her yığın bir dağıtımın ilk kartının setini (arka yüzünü) gösterir
                  kart={{ takim: 'maca', deger: 1, acik: false, id: masa.deste[i * SPIDER_SUTUN_SAYISI]?.id }}
                  genislik={kartEn}
                  stil={{ position: 'absolute', left: i * yelpazeAdim, top: 0 }}
                />
              ))}
            </span>
          </button>
        </div>
        {uyari && (
          <p className="uyari" role="status">
            {m(uyari)}
          </p>
        )}
      </section>

      <MasaDugmeleri
        solEl={ayarlar.solEl}
        geriAl={geriAlBas}
        geriAlKapali={gecmis.length === 0}
        kalanHak={haklar.geriAl}
        ipucu={ipucuBas}
        kalanIpucu={haklar.ipucu}
      />
      </div>

      {/* Dağıtım ve akış sürerken dokunma kapalı; masaya tek dokunuş hareketi hemen bitirir */}
      {hareket.kilitli && <HareketKalkani bitir={hareket.bitir} />}
      {kuyruk.length > 0 && <HareketKalkani bitir={cozumuBitir} />}

      {mola && !ustAcik && !kazandi && (
        <Mola
          oyunAdi={m('masa.baslik', renk)}
          puan={puan.puan}
          asama={puan.asama}
          enIyi={puan.enIyi}
          ilerleme={m('mola.tamamlanan', masa.tamamlanan.length, SPIDER_DIZI)}
          puaniGoster={ayarlar.puaniGoster}
          devam={() => setMola(false)}
          yeniEl={() => {
            setMola(false);
            birakma.sor(yeniEl);
          }}
          ayarAc={ayarAc}
          anaEkran={anaEkran}
        />
      )}

      {birakma.soruAcik && <ElBirakmaSorusu evet={birakma.evet} hayir={birakma.hayir} />}

      {haklar.kutu && <ReklamKutusu tur={haklar.kutu} kapat={haklar.kutuyuKapat} al={haklar.reklamlaAl} />}

      {kutlama.goster && <KazanmaKatmani tur={kutlama.tur} atla={kutlama.atla} />}
      {elBitti && !kutlama.goster && (
        <OyunSonu altBaslik={m('masa.baslik', renk)} saniye={saniye} hamle={masa.hamle} puan={puan.sonuc} enIyiSure={kayit.enIyiSure} yeniEl={yeniEl} geri={oyunSecimi} anaEkran={anaEkran} gunlukAc={gunlukAc} gunluk={gunlukSonuc} etkinlik={etkinlikSonuc} arkaKullan={arkaKullan} />
      )}
    </main>
  );
}
