import { useSesOlaylari } from '../ses/useSesOlaylari';
import { dagitma } from '../ses/ses';
import { KazanmaKatmani, useKazanmaHareketi } from './KazanmaHareketi';
import { useGeriTusuEtkisiz } from './geriTusu';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as TepkiOlayi } from 'react';
import { m, type MetinAnahtari } from '../metinler';
import type { OyuncuAyarlari } from '../oyun/oyuncuAyarlari';
import { yarimMi, type YarimEl } from '../oyun/yarimEl';
import { KartYuzu } from '../kart/KartYuzu';
import { gunlukRastgele, type GunlukEl } from '../oyun/gunluk';
import type { EtkinlikEli } from '../oyun/etkinlik';
import { useEtkinlikKaresi } from './Etkinlik';
import { tarihYazisi, useGunlukYildiz } from './Gunluk';
import { ekranaGoreAralik, kartOlcusu, sutunKonumlari } from '../kart/duzen';
import { TAKIM_SIMGESI, type Kart } from '../kart/kart';
import { DAGITIM_ADIMI, HAREKET } from '../kart/hareket';
import { masayaAit, surukleniyor } from '../kart/ortak';
import {
  bitirmeAdimlari,
  temeleGidenAdimlar,
  cek,
  cekmeDurumu,
  ciftDokunusHedefi,
  geriAl,
  ipucuTemeli,
  kazandiMi,
  klondikeDagit,
  KLONDIKE_SUTUN_SAYISI,
  koyulasacakKartlar,
  tasi,
  tasinabilirMi,
  TEMEL_TAKIMLARI,
  type CekmeSayisi,
  type Hedef,
  type KlondikeIpucu,
  type KlondikeMasasi,
  type Yer,
} from '../kart/klondike';
import { hamleKalmadiMi, klondikeIpucu, turUzunlugu, type Yol } from '../kart/klondikeKilit';
import {
  BilgiSatiri,
  ElBirakmaSorusu,
  HamleKalmadi,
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
} from './masaOrtak';
import { klondikeOzeti } from '../kart/puan';

// Klasik solitaire masası (yol haritası, 3. paket; belge 1.1). Kurallar src/kart/klondike.ts'te.
// Üstte ince bilgi satırı (süre, hamle); altında dört temel yığın, açılan kartlar ve çekme
// destesi; onun altında yedi sütun; en altta düğmeler. Karta dokun, sonra gideceği yere dokun; ya
// da sürükle. Karta çift dokununca önce uygun temel yığına, gidemiyorsa uygun bir sütuna kayar; yer
// yoksa sallanır (Kemal, 15 Kasım). Desteye dokununca kart açılır; deste bitince açılanlar destenin
// altına döner. Geri al ve ipucu Spider'daki gibi. Yeni elde kartlar desteden teker teker uçar; o an
// oynanamayan açık kartlar biraz koyu (ayardan kapanır; Kemal'in telefon yorumları, 15 Kasım).
// Not: Spider 26 Kasım'dan beri farklı çalışır (yalnız sırası bozulan dizinin altındakiler koyu); klasik bu kuralda kalır.
// Kendiliğinden bitirme (4. paket; Kemal, 15 Kasım): bütün kartlar açık, deste ve açılanlar boşken
// (1 kart çekmede 5 Aralık'tan beri yalnız sütunlardaki kartlar açıkken; Kemal: "Evet, erken çıksın") masada "Otomatik çöz" düğmesi çıkar (5 Aralık'a kadar adı "Bitir"di; Kemal: "otomatik çöz butonu olsun,
// hızlandırılmış şekilde otomatik bitirsin"); basınca kartlar en küçükten birer birer temellere kayar
// (iki kart arası ayar dosyasında: hareket → cozum, onaylı 7 Aralık). Bitirme tek geri al adımıdır; sürerken masaya
// dokununca hemen biter. Bu durumda el her zaman kazanılır (src/kart/klondike.ts → bitirilebilirMi).

const ARALIK = 4; // sütunlar arası boşluk (piksel)
const UST_ARALIK = 12; // üst sıra ile sütunlar arası boşluk
const CIFT_DOKUNMA = 350; // iki dokunuş arası bu kadar kısaysa çift dokunuş (milisaniye)
const UYARI_SURESI = 2600; // uyarı ekranda bu kadar kalır (milisaniye)
const RED_SURESI = 380; // reddedilen kartın sallanma süresi (milisaniye)
const IPUCU_SURESI = 1600; // ipucunun parlama süresi (milisaniye)
// Üst sıra: temel yığınlar 1-4. sütunun, açılan kartlar 5. ve 6.nın, deste 7.nin üstünde.
// Sol el düzeninde (5. paket) ayna gibi: deste 1., açılanlar 2. ve 3., temeller 4-7. sütunun üstünde.
const UST_SIRA = {
  sag: { temel: 0, acilan: 4, deste: 6 },
  sol: { temel: 3, acilan: 1, deste: 0 },
};
// Kemal, 15 Kasım: aralık ekran yüksekliğine göre (src/kart/duzen.ts); düzen ve kart boyu aynı.
// Aralık bu uzunluktaki sütun sıkışmadan sığacak kadar açılır (6 kapalı, 8 açık), ama kartın bu
// paylarından fazla açılmaz.
const BEKLENEN_KAPALI = 6;
const BEKLENEN_ACIK = 8;
const EN_COK_ACIK = 0.42;
const EN_COK_KAPALI = 0.18; // kapalı kartlar sık (Kemal, 15 Kasım: örnek ekran)
const EN_AZ_KAPALI = 0.08;

interface Surukleme {
  yer: Yer;
  baslaX: number;
  baslaY: number;
  x: number;
  y: number;
  tutX: number; // parmağın kartın sol üst köşesine uzaklığı
  tutY: number;
  basladi: boolean;
  isaretci: number; // sürükleyen parmak; ikinci bir parmak bu kartı oynatamaz, bırakamaz (24 Aralık 2026)
  masa: KlondikeMasasi; // hangi masada tutuldu
}

// Çizilen her kart: nerede, hangi yerden alınabilir (alınamayan kartta yer yok)
interface Cizim {
  k: Kart;
  yer: Yer | null;
  x: number;
  y: number;
  z: number;
  ortu?: number; // üstü başka kartla örtülen sütun kartında görünen şerit; en alttaki kart tam boy (Kemal, 8 Aralık)
}

// Her kartın hangi yığında olduğu (son hamlede yer değiştirenler kayarken üstte çizilir)
const yerler = (masa: KlondikeMasasi) => {
  const h = new Map<string, string>();
  masa.sutunlar.forEach((s, no) => s.forEach((k) => h.set(k.id, `s${no}`)));
  masa.temeller.forEach((t, no) => t.forEach((k) => h.set(k.id, `t${no}`)));
  masa.acilan.forEach((k) => h.set(k.id, 'a'));
  masa.deste.forEach((k) => h.set(k.id, 'd'));
  return h;
};

// Kart (yer b) seçili yerin (a) içinde mi: aynı sütunda ve daha üstte, ya da aynı yığının üstü
function icindeMi(a: Yer | null | undefined, b: Yer | null): boolean {
  if (!a || !b || a.tur !== b.tur) return false;
  if (a.tur === 'sutun' && b.tur === 'sutun') return a.no === b.no && b.sira >= a.sira;
  if (a.tur === 'temel' && b.tur === 'temel') return a.no === b.no;
  return true; // ikisi de açılan
}

interface Ozellik {
  cekme: CekmeSayisi;
  anaEkran: () => void; // masadan çıkar; yarım el saklanır (7. paket)
  oyunSecimi: () => void; // oyun sonundan
  gunlukAc: () => void; // Kazandın'daki "Günlük": takvim sayfası (30 Aralık 2026)
  ayarlar: OyuncuAyarlari;
  ayarAc: () => void;
  ustAcik: boolean; // Ayarlar ya da Deste (Özelleştirme) masanın üstünde açık: süre durur, Mola kâğıdı altta bekler
  devam?: YarimEl; // kaldığı yerden açılan el (7. paket)
  baslangic?: KlondikeMasasi; // yalnız geliştirmedeki deneme eli için
  gunluk?: GunlukEl; // günlük mücadele eli (8. paket): dağıtım günün sabit karıştırmasıyla
  etkinlik?: EtkinlikEli; // kulüp etkinliği eli (9. paket): kazanınca o kare açılır; dağıtım her seferinde yeni
  arkaKullan?: (no: number) => void; // ızgara bitince oyun sonundaki "Şimdi kullan"
}

export function KlondikeMasa({ cekme, anaEkran, oyunSecimi, gunlukAc, ayarlar, ayarAc, ustAcik, devam, baslangic, gunluk, etkinlik, arkaKullan }: Ozellik) {
  // Günlük elde "Yeni el" aynı günün elini baştan dağıtır (8. paket)
  const dagitim = () => klondikeDagit(cekme, gunluk ? gunlukRastgele(gunluk) : undefined);
  const [masa, setMasa] = useState<KlondikeMasasi>(() => (devam?.masa as KlondikeMasasi | undefined) ?? baslangic ?? dagitim());
  const [el, setEl] = useState(0); // yeni elde kartlar yeniden dağıtılarak gelsin diye
  const [secim, setSecim] = useState<Yer | null>(null);
  const [tutulan, setSurukleme] = useState<Surukleme | null>(null);
  const surukleme = masayaAit(tutulan, masa); // masa değiştiyse sürükleme düşer
  const [red, setRed] = useState<Yer | null>(null);
  const [uyari, setUyari] = useState<MetinAnahtari | null>(null);
  const [gecmis, setGecmis] = useState<KlondikeMasasi[]>([]); // geri al için önceki masalar
  // Mola kâğıdı (30 Aralık 2026): açıkken süre durur
  const [mola, setMola] = useState(false);
  const haklar = useHaklar();
  const [yananIpucu, setIpucu] = useState<{ masa: KlondikeMasasi; ipucu: KlondikeIpucu; sayi: number } | null>(null);
  const ipucu = masayaAit(yananIpucu, masa); // ipucu yalnız ait olduğu masada yanar
  const ipucuSirasi = useRef(0); // arka arkaya basınca sıradaki ipucu
  const ipucuYolu = useRef<Yol | null>(null); // ara adımlı ipucunun kalan adımları
  // Hamle kalmadı uyarısı: son taşımadan beri art arda kaç kez desteye dokunuldu, bu turda bakıldı mı
  const tur = useRef({ cekis: 0, bakildi: false });
  const [kalmadi, setKalmadi] = useState(false);
  const sonDokunus = useRef<{ id: string; zaman: number } | null>(null);
  // Masa ekranı doldurur; kart alanı bilgi satırı ile alt şerit arasındaki yükseklik (masaOrtak.tsx)
  const { masaRef, blokRef, alanRef, alan } = useMasaBlogu();
  const hareket = useHareket(alanRef);
  const kapaliGelen = useKapaliGelen();
  const kayan = useKayanlar();
  const koyulasacak = useMemo(() => koyulasacakKartlar(masa), [masa]);
  // Kendiliğinden bitirmede sırası gelen masalar (her biri bir kart daha temelde); boşsa bitirme yok
  const [bitirme, setBitirme] = useState<KlondikeMasasi[]>([]);
  // Otomatik çözün adımları: düğme yalnız bu dizi gerçekten kazanılmış elde bitiyorsa çıkar (kesin çözüm)
  // 1 kart çekmede deste doluyken de çıkar (Kemal, 5 Aralık, soru 17); desteden çekmeler arada kalır,
  // ekranda kart başına bir adım beklenir (temeleGidenAdimlar)
  const cozumAdimlari = useMemo(() => temeleGidenAdimlar(masa, bitirmeAdimlari(masa)), [masa]);

  const kazandi = kazandiMi(masa);
  // El kazanılınca geri tuşu etkisiz: kazanma hareketi ve oyun sonu kutusu (ödül akışı) bölünmez (8 Aralık 2026)
  useGeriTusuEtkisiz(kazandi);
  // Ses ve titreşim (src/ses/)
  useSesOlaylari('klasik', { hamle: masa.hamle, eslesme: masa.temeller.reduce((t, y) => t + y.length, 0), deste: masa.deste.length, kazandi }, surukleme?.basladi || secim, red);
  const { saniye, sifirla: sureyiSifirla } = useSure(kazandi, devam?.saniye, ustAcik || mola || !!haklar.kutu);
  // Puan ve seri (6. paket; src/kart/puan.ts). El yarımken bırakmak seriyi bitirir.
  const puan = usePuan('klasik', masa.cekme, klondikeOzeti(masa, saniye), kazandi);
  // Kaldığı yerden devam ve istatistik (7. paket)
  const kayit = useElKaydi({ oyun: 'klasik', zorluk: masa.cekme, masa } as Parameters<typeof useElKaydi>[0], saniye, kazandi, !!devam, ayriKayit(gunluk, etkinlik));
  const gunlukSonuc = useGunlukYildiz(gunluk, kazandi);
  const etkinlikSonuc = useEtkinlikKaresi(etkinlik, kazandi);
  const birakma = useElBirakma(yarimMi(masa.hamle, kazandi), () => {
    puan.seriyiBitir();
    kayit.birak();
  });

  // Uyarı, ipucu ve sallanma kendiliğinden kaybolur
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
  useEffect(() => {
    ipucuSirasi.current = 0; // masa değişince ipucu baştan sayılır
    setIpucu(null);
  }, [masa]);
  useEffect(() => {
    if (!red) return;
    const z = setTimeout(() => setRed(null), RED_SURESI);
    return () => clearTimeout(z);
  }, [red]);
  useEffect(() => setSecim(null), [el]);

  const { en: kartEn, boy: kartBoy } = kartOlcusu(alan.en, alan.tamBoy, KLONDIKE_SUTUN_SAYISI, ARALIK);
  const kose = Math.max(3, kartEn * 0.1);
  const sutunUstu = kartBoy + UST_ARALIK;
  const sutunAlani = alan.boy - sutunUstu;
  const aralik = ekranaGoreAralik(kartBoy, sutunAlani, {
    kapaliSayisi: BEKLENEN_KAPALI,
    acikSayisi: BEKLENEN_ACIK,
    enCokAcik: EN_COK_ACIK,
    enCokKapali: EN_COK_KAPALI,
  });
  const yelpazeAdim = kartEn * 0.32; // 3 kart çekmede açılan son üç kart yan yana kayar
  // Kart eni tam piksele yuvarlanınca artan pay sütun aralarına dağılır: sütunlar iki kenara eşit uzanır
  const ara = Math.max(ARALIK, (alan.en - kartEn * KLONDIKE_SUTUN_SAYISI) / (KLONDIKE_SUTUN_SAYISI - 1));
  const sutunX = (c: number) => c * (kartEn + ara);
  const ustSira = UST_SIRA[ayarlar.solEl ? 'sol' : 'sag'];
  const temelX = (no: number) => sutunX(ustSira.temel + no);

  // Her kartın yeri ve konumu. Uzun sütun alana sığsın diye sıkışır.
  const cizimler: Cizim[] = [];
  masa.temeller.forEach((t, no) =>
    t.forEach((k, i) =>
      cizimler.push({ k, yer: i === t.length - 1 ? { tur: 'temel', no } : null, x: temelX(no), y: 0, z: i }),
    ),
  );
  const yelpaze = masa.cekme === 3 ? Math.min(3, masa.acilan.length) : 1;
  masa.acilan.forEach((k, i) => {
    const kay = Math.max(0, i - (masa.acilan.length - yelpaze));
    const ust = i === masa.acilan.length - 1;
    cizimler.push({ k, yer: ust ? { tur: 'acilan' } : null, x: sutunX(ustSira.acilan) + kay * yelpazeAdim, y: 0, z: i });
  });
  masa.deste.forEach((k, i) => cizimler.push({ k, yer: null, x: sutunX(ustSira.deste), y: 0, z: i }));
  masa.sutunlar.forEach((s, no) => {
    const konum = sutunKonumlari(
      s.map((k) => k.acik),
      aralik,
      kartBoy,
      sutunAlani,
      kartBoy * EN_AZ_KAPALI,
    );
    s.forEach((k, sira) => {
      cizimler.push({ k, yer: { tur: 'sutun', no, sira }, x: sutunX(no), y: sutunUstu + konum[sira], z: sira, ortu: sira < s.length - 1 ? aralik.acik : 0 });
    });
  });

  // Ekrandaki noktanın hedefi: üst sırada temel yığınlar, altında sütunlar
  const hedefBul = (istemciX: number, istemciY: number): Hedef | null => {
    const r = alanRef.current!.getBoundingClientRect();
    const c = Math.min(KLONDIKE_SUTUN_SAYISI - 1, Math.max(0, Math.floor((istemciX - r.left + ara / 2) / (kartEn + ara))));
    if (istemciY - r.top < kartBoy + UST_ARALIK / 2) {
      const t = c - ustSira.temel;
      return t >= 0 && t < TEMEL_TAKIMLARI.length ? { tur: 'temel' } : null;
    }
    return { tur: 'sutun', no: c };
  };
  const yerinHedefi = (yer: Yer): Hedef | null =>
    yer.tur === 'sutun' ? { tur: 'sutun', no: yer.no } : yer.tur === 'temel' ? { tur: 'temel' } : null;

  // Her hamlede önceki masa geçmişe girer
  const hamleYap = (yeni: KlondikeMasasi, cekis = false) => {
    tur.current = cekis ? { ...tur.current, cekis: tur.current.cekis + 1 } : { cekis: 0, bakildi: false };
    setGecmis((g) => [...g, masa]);
    kayan.isaretle(yerler(masa), yerler(yeni));
    setMasa(yeni);
  };

  // Yeni elde sütunların kartları desteden teker teker gelir (kaldığı yerden açılan elde ve deneme
  // elinde değil). Hız Spider'ınkiyle aynı (src/kart/hareket.ts).
  const dagitilanEl = useRef(-1);
  useLayoutEffect(() => {
    if (!alan.olculdu || dagitilanEl.current === el) return;
    dagitilanEl.current = el;
    if (el === 0 && (devam || baslangic)) return;
    const sira = masa.sutunlar
      .flatMap((s, c) => s.map((k, i) => ({ id: k.id, n: i * KLONDIKE_SUTUN_SAYISI + c })))
      .sort((a, b) => a.n - b.n)
      .map((a) => a.id);
    const kimden = { x: sutunX(ustSira.deste), y: 0 };
    // Dağıtma sesi ve titreşimi: her kart masaya düştüğü an bir tık (Kemal, 8 Aralık; hareketi değiştirmez)
    dagitma(sira.length, DAGITIM_ADIMI, HAREKET.ucus);
    // Açık kartlar da kapalı gelir, dağıtım bitince soldan sağa açılır (Kemal, 1 Ocak 2027)
    kapaliGelen.gizle(masa.sutunlar.flatMap((s) => s.filter((k) => k.acik).map((k) => k.id)));
    hareket.baslat(sira.map((id, j) => ({ id, kimden, gecikme: j * DAGITIM_ADIMI, sure: HAREKET.ucus })), kapaliGelen.ac);
  }, [el, alan.olculdu]);

  // Deste bir tur döndü, arada kart oynanmadı: el gerçekten kilitliyse uyarı çıkar, o turda bir kez (Kemal, 23 Aralık 2026)
  useEffect(() => {
    const t = tur.current;
    if (t.bakildi || t.cekis === 0 || t.cekis < turUzunlugu(masa)) return;
    const z = setTimeout(() => {
      tur.current = { ...tur.current, bakildi: true };
      if (hamleKalmadiMi(masa)) setKalmadi(true);
    }, HAREKET.kayma);
    return () => clearTimeout(z);
  }, [masa]);

  const geriAlBas = () => {
    setSecim(null);
    const sonuc = geriAl(masa, gecmis);
    if (!sonuc || !haklar.geriAlKullan()) return;
    tur.current = { cekis: 0, bakildi: false };
    setMasa(sonuc.masa);
    setGecmis(sonuc.gecmis);
  };

  const ipucuBas = () => {
    setSecim(null);
    const { liste, yol, bilinmiyor } = klondikeIpucu(masa, ipucuYolu.current, tur.current.cekis >= turUzunlugu(masa));
    ipucuYolu.current = yol;
    if (liste.length === 0) {
      setUyari(bilinmiyor ? 'masa.uyari.ipucuYok' : 'masa.uyari.hamleYok');
      return;
    }
    haklar.ipucuIste(masa, () => {
      const sira = ipucuSirasi.current % liste.length;
      ipucuSirasi.current = sira + 1;
      setIpucu((o) => ({ masa, ipucu: liste[sira], sayi: (o?.sayi ?? 0) + 1 }));
    });
  };

  // "Otomatik çöz": önceki masa geçmişe bir kez girer (tek geri al adımı); kartlar birer birer temele gider
  const bitirBas = () => {
    setSecim(null);
    const adimlar = cozumAdimlari;
    if (adimlar.length === 0) return;
    setGecmis((g) => [...g, masa]);
    if (hareketAzMi()) {
      setMasa(adimlar[adimlar.length - 1]);
      return;
    }
    setBitirme(adimlar);
  };
  // Bitirme sürerken masaya dokununca kalan kartlar hemen temele geçer
  const bitirmeyiBitir = () => {
    if (bitirme.length === 0) return;
    setMasa(bitirme[bitirme.length - 1]);
    setBitirme([]);
  };
  useEffect(() => {
    if (bitirme.length === 0) return;
    const z = setTimeout(() => {
      const [siradaki, ...kalan] = bitirme;
      kayan.isaretle(yerler(masa), yerler(siradaki));
      setMasa(siradaki);
      setBitirme(kalan);
    }, HAREKET.cozum);
    return () => clearTimeout(z);
  }, [bitirme]);

  const yeniEl = () => {
    setBitirme([]);
    hareket.bitir();
    tur.current = { cekis: 0, bakildi: false };
    ipucuYolu.current = null;
    setKalmadi(false);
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
  const dene = (yer: Yer, hedef: Hedef | null) => {
    setSecim(null);
    if (!hedef) return;
    if (yer.tur === 'sutun' && hedef.tur === 'sutun' && yer.no === hedef.no) return;
    if (yer.tur === 'temel' && hedef.tur === 'temel') return;
    const sonuc = tasi(masa, yer, hedef);
    if (sonuc) hamleYap(sonuc);
    else setRed(yer);
  };

  const desteyeBas = () => {
    setSecim(null);
    const sonuc = cek(masa);
    if (sonuc) hamleYap(sonuc, true);
  };

  const kartBas = (e: TepkiOlayi<HTMLDivElement>, yer: Yer | null) => {
    e.stopPropagation();
    if (surukleme && !e.isPrimary) return; // bir parmak kart tutarken öbürü ikinci kart alamaz
    if (!yer || !tasinabilirMi(masa, yer)) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    setSurukleme({
      yer,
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

  const kartBirak = (e: TepkiOlayi<HTMLDivElement>, c: Cizim) => {
    e.stopPropagation();
    if (tutulan && tutulan.isaretci !== e.pointerId) return; // kartı tutan öbür parmak
    const s = surukleme;
    setSurukleme(null);
    if (tutulan && !s) return; // kart tutulurken masa değişti: bırakış hamle sayılmaz
    // Kısa sürüklemede parmak, ekran yeni konumu çizmeden kalkabilir: bırakılan yere de bakılır, yoksa dokunuş sanılırdı
    if (s && surukleniyor(s, e)) {
      dene(s.yer, hedefBul(e.clientX, e.clientY));
      return;
    }
    // Dokunuş. Çift dokunuş (Kemal, 15 Kasım): kart önce uygun temel yığına, gidemiyorsa uygun bir
    // sütuna kayar; gidecek yer yoksa sallanır.
    const simdi = Date.now();
    const onceki = sonDokunus.current;
    sonDokunus.current = { id: c.k.id, zaman: simdi };
    const { yer } = c;
    if (yer && onceki && onceki.id === c.k.id && simdi - onceki.zaman < CIFT_DOKUNMA) {
      sonDokunus.current = null;
      setSecim(null);
      const hedef = tasinabilirMi(masa, yer) ? ciftDokunusHedefi(masa, yer) : null;
      const sonuc = hedef && tasi(masa, yer, hedef);
      if (sonuc) hamleYap(sonuc);
      else if (c.k.acik) setRed(yer);
      return;
    }
    const ayniYigin =
      secim && yer && (secim.tur === yer.tur && (yer.tur !== 'sutun' || (secim.tur === 'sutun' && secim.no === yer.no)));
    const hedef = yer ? yerinHedefi(yer) : null;
    if (secim && !ayniYigin && hedef) {
      sonDokunus.current = null; // bu dokunuş bir taşımaydı
      dene(secim, hedef);
    } else if (secim && yer && icindeMi(secim, yer) && icindeMi(yer, secim)) {
      setSecim(null); // seçili karta yeniden dokunuldu
    } else if (yer && tasinabilirMi(masa, yer)) {
      setSecim(yer);
    } else if (c.k.acik && yer) {
      setSecim(null);
      setRed(yer);
    } else {
      setSecim(null);
    }
  };

  // Boş yuvaya ya da boş yere dokunuş: seçili kart oraya gitmeyi dener
  const alaniBirak = (e: TepkiOlayi<HTMLDivElement>) => {
    if (secim) dene(secim, hedefBul(e.clientX, e.clientY));
  };

  const tasinanMi = (c: Cizim) => !!surukleme?.basladi && icindeMi(surukleme.yer, c.yer);
  // İpucu: taşınacak kart ya da dizi ve gideceği yerin üstteki kartı (boşsa yuvası) parlar
  const ip = ipucu?.ipucu.tur === 'tasi' ? ipucu.ipucu : null;
  const ipHedefSutun = ip?.hedef.tur === 'sutun' ? ip.hedef.no : null;
  const ipTemel = ipucuTemeli(masa, ip);
  const ipucuMu = (c: Cizim) => {
    if (!ip || !c.yer) return false;
    if (icindeMi(ip.yer, c.yer)) return true;
    if (c.yer.tur === 'sutun') return ipHedefSutun === c.yer.no && c.yer.sira === masa.sutunlar[c.yer.no].length - 1;
    return c.yer.tur === 'temel' && c.yer.no === ipTemel;
  };

  const alanR = alanRef.current?.getBoundingClientRect();
  const desteDurumu = cekmeDurumu(masa);
  const cekIpucu = ipucu?.ipucu.tur === 'cek';
  // Sürüklenen dizinin ilk kartının konumu (öbürleri ona göre kayar)
  const surukIlk = surukleme?.basladi ? cizimler.find((c) => c.yer && icindeMi(c.yer, surukleme.yer) && icindeMi(surukleme.yer, c.yer)) : undefined;

  // Kazanma hareketi (5 Aralık): el kazanılınca, öbür hareketler bitince; sonra oyun sonu kutusu
  // Oyun sonu kutusu da aynı ana kadar bekler: son sıra akarken görünüp kaybolmasın (23 Aralık 2026)
  const elBitti = kazandi && !hareket.kilitli && bitirme.length === 0;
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
        {TEMEL_TAKIMLARI.map((t, no) => (
          <div
            key={`temel-${t}`}
            className={`yuva temel ${secim && secim.tur !== 'temel' ? 'hedef' : ''} ${
              ipTemel === no && masa.temeller[no].length === 0 ? 'ipucu' : ''
            }`}
            style={{ left: temelX(no), width: kartEn, height: kartBoy, borderRadius: kose, fontSize: kartEn * 0.5 }}
            aria-label={m('masa.temel')}
          >
            {TAKIM_SIMGESI[t]}
          </div>
        ))}
        {masa.sutunlar.map((_, no) => (
          <div
            key={`yuva-${no}`}
            className={`yuva ${secim && !(secim.tur === 'sutun' && secim.no === no) ? 'hedef' : ''} ${
              ipHedefSutun === no && masa.sutunlar[no].length === 0 ? 'ipucu' : ''
            }`}
            style={{ left: sutunX(no), top: sutunUstu, width: kartEn, height: kartBoy, borderRadius: kose }}
          />
        ))}
        <div className={`yuva deste-yuvasi ${desteDurumu === 'bos' ? 'bos' : ''}`} style={{ left: sutunX(ustSira.deste), width: kartEn, height: kartBoy, borderRadius: kose }}>
          {desteDurumu === 'dondur' && (
            <svg className="simge buyuk" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5v2.5h-2.5" />
            </svg>
          )}
        </div>

        <div key={el} className="kart-katmani" style={{ '--kayma': `${HAREKET.kayma}ms` } as CSSProperties}>
          {/* Kartlar hep aynı sırada çizilir: yer değişince yeniden dağıtılıyormuş gibi oynamasın */}
          {[...cizimler]
            .sort((a, b) => (a.k.id < b.k.id ? -1 : 1))
            .map((c) => {
              const tasinan = tasinanMi(c);
              let { x: left, y: top } = c;
              if (tasinan && surukleme && alanR && surukIlk) {
                left = surukleme.x - surukleme.tutX - alanR.left + (c.x - surukIlk.x);
                top = surukleme.y - surukleme.tutY - alanR.top + (c.y - surukIlk.y);
              }
              // O an hiçbir yere gidemeyen, arkada kalan açık kart biraz koyu; en öndeki kart hiç koyu olmaz (ayar; kurallar src/kart/klondike.ts)
              const soluk = ayarlar.koyulastir && koyulasacak.has(c.k.id);
              const sinif = [
                'kart-yeri',
                c.yer ? '' : 'sabit',
                tasinan ? 'tasiniyor' : '',
                icindeMi(secim, c.yer) ? 'secili' : '',
                icindeMi(red, c.yer) ? 'reddedildi' : '',
                ipucuMu(c) ? 'ipucu' : '',
                soluk ? 'soluk' : '',
              ].join(' ');
              return (
                <div
                  key={c.k.id}
                  data-kart={c.k.id}
                  className={sinif}
                  style={{
                    transform: konumYazisi(left, top),
                    zIndex: tasinan ? 500 + c.z : kayan.kayanlar.has(c.k.id) ? 300 + c.z : c.z,
                  }}
                  onPointerDown={(e) => kartBas(e, c.yer)}
                  onPointerMove={kartKay}
                  onPointerUp={(e) => kartBirak(e, c)}
                  onPointerCancel={kartIptal}
                  onLostPointerCapture={kartIptal}
                >
                  {/* İpucu her basışta yeniden parlasın diye kart yeniden çizilir */}
                  <KartYuzu key={ipucuMu(c) ? `ip-${ipucu?.sayi}` : 'k'} kart={kapaliGelen.gorunen(c.k)} genislik={kartEn} cevir govdeUstu={c.ortu ?? 0} />
                </div>
              );
            })}
        </div>

        {/* Çekme destesi: dokununca kart açılır; bitince açılanlar destenin altına döner */}
        <button
          key={cekIpucu ? `deste-${ipucu?.sayi}` : 'deste'}
          className={`deste klasik ${cekIpucu ? 'ipucu' : ''}`}
          style={{ left: sutunX(ustSira.deste), width: kartEn, height: kartBoy, borderRadius: kose }}
          disabled={desteDurumu === 'bos'}
          onPointerUp={(e) => e.stopPropagation()}
          onClick={desteyeBas}
          aria-label={m(desteDurumu === 'dondur' ? 'masa.desteDondur' : 'masa.cek')}
        />

        {/* Kendiliğinden bitirme: yalnız el bitirilebilirken görünür; oyun kendisi başlatmaz */}
        {cozumAdimlari.length > 0 && bitirme.length === 0 && !hareket.kilitli && !kazandi && (
          <button
            className="dugme ana bitir-dugmesi"
            onPointerUp={(e) => e.stopPropagation()}
            onClick={bitirBas}
          >
            {m('masa.otomatikCoz')}
          </button>
        )}

        {uyari && (
          <p className="uyari alt" role="status">
            {m(uyari)}
          </p>
        )}
      </div>

      <MasaDugmeleri
        solEl={ayarlar.solEl}
        geriAl={geriAlBas}
        geriAlKapali={gecmis.length === 0}
        kalanHak={haklar.geriAl}
        ipucu={ipucuBas}
        kalanIpucu={haklar.ipucu}
      />
      </div>

      {/* Dağıtım sürerken dokunma kapalı; masaya tek dokunuş dağıtımı hemen bitirir */}
      {hareket.kilitli && <HareketKalkani bitir={hareket.bitir} />}
      {bitirme.length > 0 && <HareketKalkani bitir={bitirmeyiBitir} />}

      {mola && !ustAcik && !kazandi && (
        <Mola
          oyunAdi={m('masa.baslikKlasik', masa.cekme)}
          puan={puan.puan}
          asama={puan.asama}
          enIyi={puan.enIyi}
          ilerleme={m('mola.temelde', masa.temeller.reduce((t, y) => t + y.length, 0), 52)}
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

      {kalmadi && (
        <HamleKalmadi
          geriAl={() => {
            setKalmadi(false);
            geriAlBas();
          }}
          geriAlKapali={gecmis.length === 0}
          kalanHak={haklar.geriAl}
          yeniEl={() => {
            setKalmadi(false);
            birakma.sor(yeniEl);
          }}
          kapat={() => setKalmadi(false)}
        />
      )}

      {haklar.kutu && <ReklamKutusu tur={haklar.kutu} kapat={haklar.kutuyuKapat} al={haklar.reklamlaAl} />}

      {kutlama.goster && <KazanmaKatmani tur={kutlama.tur} atla={kutlama.atla} />}
      {elBitti && !kutlama.goster && (
        <OyunSonu altBaslik={m('masa.baslikKlasik', masa.cekme)} saniye={saniye} hamle={masa.hamle} puan={puan.sonuc} enIyiSure={kayit.enIyiSure} yeniEl={yeniEl} geri={oyunSecimi} anaEkran={anaEkran} gunlukAc={gunlukAc} gunluk={gunlukSonuc} etkinlik={etkinlikSonuc} arkaKullan={arkaKullan} />
      )}
    </main>
  );
}
