import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { useGeriTusu } from './geriTusu';
import { BuyukDugme, Kagit, KaroDugme, Sahne, Simge, YuvarlakDugme } from './kaliplar';
import { KAZANDIN_YELPAZE, Yelpaze } from './Yelpaze';
import { HAREKET } from '../kart/hareket';
import { m, sayi } from '../metinler';
import { odulDurumu, odulIste, oyununUstuKapali, reklamDegisimi, reklamDinle, TELEFONDA } from '../reklam/reklam';
import { SINIRLAR, type OdulTuru } from '../reklam/sinir';
import type { OyuncuAyarlari } from '../oyun/oyuncuAyarlari';
import { sureBaslat, sureDurdur, sureSaniye, sureSurdur } from '../oyun/sure';
import { dagitmaTitresiminiDurdur } from '../ses/ses';
import { yarimElSil, yarimElYaz, yarimMi, type YarimEl } from '../oyun/yarimEl';
import { GUNLUK_YARIM_ANAHTARI } from '../oyun/gunluk';
import { EtkinlikSimgesi } from './etkinlikSimgesi';
import { ekranNo, ETKINLIK_YARIM_ANAHTARI, etkinlikYarimElEki, type EtkinlikEli } from '../oyun/etkinlik';
import { elBasladi, elKazanildi as istatistikKazanildi, istatistikGuncelle, istatistikOku, istatistikYukle } from '../oyun/istatistik';
import { geriAlHarca, hakDinle, hakEkle, ipucuHarca, kalanHak, type HakTuru } from '../oyun/haklar';
import {
  elKazanildi,
  elPuani,
  enIyiOku,
  kayitOku,
  kayitYaz,
  puanAnahtari,
  seriBitir,
  seriOku,
  type ElOzeti,
  type KazancSonucu,
  type Oyun,
} from '../kart/puan';

// İki masanın (Spider ve klasik solitaire) ortak parçaları: süre, geri al ve ipucu hakkı, alt şerit,
// reklam kutusu ve oyun sonu kutusu (belge 1.3 ve 2).

export function sureYazisi(saniye: number): string {
  const s = saniye % 60;
  const dk = Math.floor(saniye / 60) % 60;
  const sa = Math.floor(saniye / 3600);
  const iki = (n: number) => String(n).padStart(2, '0');
  return sa > 0 ? `${sa}:${iki(dk)}:${iki(s)}` : `${dk}:${iki(s)}`;
}

// Masa (Kemal, 15 Kasım: "İnce kenar, masa ekranı doldursun"; örnek ekran için "Bu uygun işte").
// Çerçeve yok; masa ekranın tamamını kaplar: üstte bilgi satırı, hemen altında kartlar, en altta
// alt şerit ve düğmeler. Kartların alanı aradaki bütün yükseklik; kart boyu ve aralık
// (src/kart/duzen.ts) bu alana göre hesaplanır. Kartlar üstten başlar, elin başında alt boş kalır.
// Üst ve alt pay (masaPayi): 15 Kasım'daki birer kart boyu boşluk yeni ekran düzeniyle (30 Aralık 2026) kalktı. Kart boyu payın
// eklenmediği yükseklikten (tamBoy) hesaplanır.
export function useMasaBlogu() {
  const masaRef = useRef<HTMLElement>(null);
  const blokRef = useRef<HTMLDivElement>(null);
  const alanRef = useRef<HTMLDivElement>(null);
  // olculdu: ilk ölçüm yapıldı (açılış dağıtımı doğru yerlere uçsun diye ondan sonra başlar)
  const [alan, setAlan] = useState({ en: 360, boy: 500, tamBoy: 500, olculdu: false });

  useLayoutEffect(() => {
    const a = alanRef.current;
    if (!a) return;
    const olc = () => {
      const b = blokRef.current;
      const s = b ? getComputedStyle(b) : null;
      const pay = s ? parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) : 0;
      const boy = Math.max(120, a.clientHeight);
      const yeni = { en: a.clientWidth, boy, tamBoy: boy + pay, olculdu: true };
      setAlan((o) => (o.olculdu && o.en === yeni.en && o.boy === yeni.boy && o.tamBoy === yeni.tamBoy ? o : yeni));
    };
    olc();
    const g = new ResizeObserver(olc);
    g.observe(a);
    return () => g.disconnect();
  }, []);

  return { masaRef, blokRef, alanRef, alan };
}

// ---------------------------------------------------------------------------------------------
// Kart hareketleri (Kemal'in telefon yorumları, 15 Kasım): teker teker dağıtma, çift dokunuşta
// kayma, tamamlanan sıranın akışı. Süreler src/kart/hareket.ts'te (ayar dosyasından; öneri).
// Telefonda akıcı olsun diye kartlar yalnız "transform" ile yer değiştirir (sayfa düzeni yeniden
// hesaplanmaz). Telefonun "hareketi azalt" tercihi açıksa hareketler atlanır, kartlar hemen yerinde.

// Hareket azaltılsın mı: telefonun ayarı ya da Ayarlar → Animasyonları azalt (8 Aralık 2026); Uygulama html'e yazar
export const hareketAzMi = () => typeof document !== 'undefined' && document.documentElement.dataset.hareket === 'az';

// Kartın masadaki yeri: sol üst köşesinin oyun alanına göre konumu
export const konumYazisi = (x: number, y: number) => `translate3d(${x}px, ${y}px, 0)`;

// Bir kartın uçuşu. kimden: kart oradan kendi yerine gelir (dağıtma; o ana kadar görünmez).
// kime: kart kendi yerinden oraya gider ve orada kalır (tamamlanan sıranın akışı).
export interface Ucus {
  id: string;
  kimden?: { x: number; y: number };
  kime?: { x: number; y: number };
  gecikme: number;
  sure: number;
}

// Hareketin bittiği (ya da kesildiği) an. Chrome 84'ten eskisinde "finished" yok, masa boş ekran veriyordu (24 Aralık 2026).
const bitisi = (a: Animation): Promise<unknown> =>
  a.finished?.catch(() => undefined) ?? new Promise((bitti) => (a.onfinish = a.oncancel = bitti));

// Uçuşları başlatır; sürerken masa dokunmaya kapalıdır (kilitli). Masaya tek dokunuş (bitir) hepsini
// hemen sonuna getirir. Kartlar data-kart özelliğiyle bulunur.
export function useHareket(alanRef: RefObject<HTMLDivElement | null>) {
  const [kilitli, setKilitli] = useState(false);
  const animler = useRef<Animation[]>([]);
  const parti = useRef(0);

  const bitir = () => {
    for (const a of animler.current) {
      try {
        a.finish();
      } catch {
        a.cancel();
      }
    }
  };

  const baslat = (ucuslar: Ucus[], bitince?: () => void) => {
    const alan = alanRef.current;
    const no = ++parti.current;
    bitir(); // önceki hareket yarım kaldıysa sonuna getirilir
    const yeni: Animation[] = [];
    if (alan && !hareketAzMi()) {
      for (const u of ucuslar) {
        const el = alan.querySelector<HTMLElement>(`[data-kart="${u.id}"]`);
        if (!el || typeof el.animate !== 'function') continue;
        const yeri = el.style.transform || 'none';
        if (u.kimden) {
          const bas = konumYazisi(u.kimden.x, u.kimden.y);
          yeni.push(el.animate([{ transform: bas }, { transform: yeri }], { duration: u.sure, delay: u.gecikme, easing: 'ease-out', fill: 'backwards' }));
          // Sırası gelene kadar görünmez
          if (u.gecikme > 0) yeni.push(el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: u.gecikme }));
        } else if (u.kime) {
          const son = konumYazisi(u.kime.x, u.kime.y);
          yeni.push(el.animate([{ transform: yeri }, { transform: son }], { duration: u.sure, delay: u.gecikme, easing: 'ease-in-out', fill: 'forwards' }));
        }
      }
    }
    animler.current = yeni;
    if (yeni.length === 0) {
      setKilitli(false);
      bitince?.();
      return;
    }
    setKilitli(true);
    Promise.all(yeni.map(bitisi)).then(() => {
      if (parti.current === no) {
        animler.current = [];
        setKilitli(false);
      }
      bitince?.();
    });
  };

  // Masadan çıkınca yarım kalan hareket durur
  useEffect(() => () => animler.current.forEach((a) => a.cancel()), []);

  return { kilitli, baslat, bitir };
}

// Dağıtımda açık gelecek kartlar masaya kapalı gelir; dağıtım bitince soldan sağa birer birer açılır (Kemal, 1 Ocak 2027: "biter
// bitmez küt diye açılmasını sevmiyorum"). Yalnız görünüştür: kurallar ve kayıt kartı baştan açık bilir. Hareket azaltılmışsa yok.
export function useKapaliGelen() {
  const [kapali, setKapali] = useState<readonly string[]>([]);
  const [aciliyor, setAciliyor] = useState(false);
  useEffect(() => {
    if (!aciliyor || kapali.length === 0) return;
    const z = setTimeout(() => setKapali((l) => l.slice(1)), HAREKET.acilisDalgasi);
    return () => clearTimeout(z);
  }, [aciliyor, kapali]);
  const gizle = (idler: string[]) => {
    setAciliyor(false);
    setKapali(hareketAzMi() || HAREKET.acilis === 0 ? [] : idler);
  };
  const gorunen = <K extends { id: string; acik: boolean }>(k: K): K => (k.acik && kapali.includes(k.id) ? { ...k, acik: false } : k);
  return { gizle, ac: () => setAciliyor(true), gorunen };
}

// Hareket sürerken masanın üstünde görünmez kalkan: dokunuşu kartlara geçirmez, hareketi bitirir
export function HareketKalkani({ bitir }: { bitir: () => void }) {
  return (
    <div
      className="hareket-kalkani"
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        dagitmaTitresiminiDurdur(); // kartlar yerine oturunca dağıtma tıkları da biter (23 Aralık 2026)
        bitir();
      }}
    />
  );
}

// Son hamlede yer değiştiren kartlar kaydıkları sürece öbürlerinin üstünde çizilir (kayarken
// başka bir kartın altına girmesin). Kartın yeri: hangi yığında (ör. "s3", "t0", "a").
export function useKayanlar() {
  const [kayanlar, setKayanlar] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    if (kayanlar.size === 0) return;
    const z = setTimeout(() => setKayanlar(new Set()), HAREKET.kayma + 40);
    return () => clearTimeout(z);
  }, [kayanlar]);
  const isaretle = (once: Map<string, string>, sonra: Map<string, string>) => {
    const s = new Set<string>();
    sonra.forEach((yer, id) => {
      if (once.get(id) !== yer) s.add(id);
    });
    if (s.size) setKayanlar(s);
  };
  return { kayanlar, isaretle };
}

// Masa bloğunun üst ve alt payı. Yeni ekran düzeninde (Kemal, 30 Aralık 2026) haplar ekranın üstünden, düğmeler altından
// başlar; 15 Kasım'daki birer kart boyu boşluk kalktı. Kart boyu yine payın eklenmediği yükseklikten hesaplanır.
export function masaPayi(_kartBoy: number) {
  return { paddingTop: 6, paddingBottom: 8 };
}

// Süre: el başında başlar, el bitince durur; yeni elde sıfırlanır. Kaldığı yerden açılan elde
// saklanan süreden sürer (7. paket).
// Oyun arka plandayken süre durur (23 Aralık 2026; src/oyun/sure.ts).
// durdu: masanın üstünde Ayarlar, Hakkında ya da Özelleştirme açıkken de süre durur (Kemal, 23 Aralık 2026).
// Hak bitti kutusu açıkken de durur (Kemal, 31 Aralık 2026).
// Reklam (ya da Google'ın onay formu) oyunun üstündeyken de durur (28 Aralık 2026).
export function useSure(bitti: boolean, baslangicSaniye = 0, ustAcik = false) {
  const reklamda = useSyncExternalStore(reklamDinle, oyununUstuKapali);
  const durdu = ustAcik || reklamda;
  const [sure, setSure] = useState(() => sureBaslat(Date.now(), baslangicSaniye));
  const [simdi, setSimdi] = useState(() => Date.now());
  const [bitis, setBitis] = useState<number | null>(null);
  useEffect(() => {
    if (bitis !== null) return;
    const z = setInterval(() => setSimdi(Date.now()), 1000);
    // İki durdurma nedeni birlikte çalışır: ikisi de bitince süre sürer
    const gorunum = () => {
      const an = Date.now();
      setSure((s) => (durdu || document.visibilityState === 'hidden' ? sureDurdur(s, an) : sureSurdur(s, an)));
      setSimdi(an);
    };
    gorunum();
    document.addEventListener('visibilitychange', gorunum);
    return () => {
      clearInterval(z);
      document.removeEventListener('visibilitychange', gorunum);
    };
  }, [bitis, durdu]);
  useEffect(() => {
    if (bitti && bitis === null) setBitis(Date.now());
  }, [bitti, bitis]);
  const sifirla = () => {
    setBitis(null);
    setSure(sureBaslat(Date.now()));
    setSimdi(Date.now());
  };
  return { saniye: sureSaniye(sure, bitis ?? simdi), sifirla };
}

// Geri al ve ipucu hakları (Kemal, 28 Aralık 2026): telefonda saklanan iki cep, başta toplam 3'er; elde yenilenmez
// (src/oyun/haklar.ts). Bitince reklam kutusu açılır. Kutu: istenen iş; reklam izlenirse (web'de düğmeye dokununca) hak gelir ve
// ipucu hemen gösterilir. Reklam yarıda kapanırsa ya da gelmezse kutu açık kalır.
export function useHaklar() {
  const geriAl = useSyncExternalStore(hakDinle, () => kalanHak(localStorage, 'geriAl'));
  const ipucu = useSyncExternalStore(hakDinle, () => kalanHak(localStorage, 'ipucu'));
  const [kutu, setKutu] = useState<{ tur: HakTuru; sonra?: () => void } | null>(null);
  // Hak varsa (ya da bu masa için zaten harcandıysa) ipucunu gösterir. Yalnız gösterecek ipucu varken çağrılır.
  const ipucuIste = (masa: object, goster: () => void) => {
    if (!ipucuHarca(localStorage, masa)) return setKutu({ tur: 'ipucu', sonra: () => ipucuIste(masa, goster) });
    goster();
  };
  return {
    geriAl,
    ipucu,
    kutu: kutu?.tur,
    // Bir geri al hakkı kullanır; hak yoksa kutuyu açar ve false döner
    geriAlKullan: () => {
      const oldu = geriAlHarca(localStorage);
      if (!oldu) setKutu({ tur: 'geriAl' });
      return oldu;
    },
    ipucuIste,
    reklamlaAl: async () => {
      if (!kutu || !(await odulIste(kutu.tur))) return;
      hakEkle(localStorage, kutu.tur, SINIRLAR[kutu.tur].hak);
      setKutu(null);
      kutu.sonra?.();
    },
    kutuyuKapat: () => setKutu(null),
  };
}

// Puan ve seri (yol haritası 6; belge 8.3). Kurallar ve formül (a · çarpanlı taban) src/kart/puan.ts'te.
// Seri ve en iyi puan telefonun tarayıcısında saklanır.
export function usePuan(oyun: Oyun, zorluk: number, ozet: ElOzeti, kazandi: boolean) {
  const anahtar = puanAnahtari(oyun, zorluk);
  const [kayit, setKayit] = useState(() => kayitOku(localStorage));
  const [sonuc, setSonuc] = useState<KazancSonucu | null>(null);
  const yazildi = useRef(false); // bir el yalnız bir kez kazanılır

  const kaydet = (k: typeof kayit) => {
    setKayit(k);
    kayitYaz(localStorage, k);
  };

  useEffect(() => {
    if (!kazandi || yazildi.current) return;
    yazildi.current = true;
    const s = elKazanildi(kayitOku(localStorage), anahtar, ozet);
    kaydet(s.kayit);
    setSonuc(s);
  }, [kazandi]);

  const seri = seriOku(kayit, anahtar);
  return {
    sonuc,
    // Masada görünen: biriken seri puanı ve bu elin "şimdi bitse" puanı; el kazanılınca kesin puan
    puan: sonuc ? sonuc.seriPuani : seri.puan + elPuani(ozet, seri.asama),
    asama: seri.asama,
    enIyi: enIyiOku(kayit, anahtar), // bu oyun ve zorluğun en iyi puanı (masanın sağ üstünde; 1 Aralık)
    // El yarımken bırakıldı (ya da kaybedildi): seri biter
    seriyiBitir: () => kaydet(seriBitir(kayitOku(localStorage), anahtar)),
    // Yeni el: kazanılan elden sonra seri sürer
    yeniEl: () => {
      yazildi.current = false;
      setSonuc(null);
    },
  };
}

// Elin kaydı (7. paket): kaldığı yerden devam ve istatistik.
// - Yarım el (en az bir hamle, kazanılmamış) her hamlede, sayfa gizlenince ve masadan çıkınca
//   telefonun tarayıcısına yazılır (src/oyun/yarimEl.ts). Kazanınca ya da bırakınca silinir.
// - İstatistik: ilk hamlede "oynanan", kazanınca "kazanılan" ve en iyi süre (src/oyun/istatistik.ts).
//   Kaldığı yerden açılan el yeniden sayılmaz.
// - Günlük mücadele eli (8. paket) ve kulüp etkinliği eli (9. paket) ayrı yerde saklanır (ayri: anahtar
//   ve yanında duran bilgi, ör. günün tarihi); normal yarım elle karışmaz (src/oyun/gunluk.ts, etkinlik.ts).
type ElBilgisi = Omit<YarimEl, 'saniye'>;
export interface AyriKayit {
  anahtar: string;
  ek: Record<string, unknown>;
}
export function ayriKayit(gunluk?: { tarih: string }, etkinlik?: EtkinlikEli): AyriKayit | undefined {
  if (gunluk) return { anahtar: GUNLUK_YARIM_ANAHTARI, ek: { tarih: gunluk.tarih } };
  if (etkinlik) return { anahtar: ETKINLIK_YARIM_ANAHTARI, ek: etkinlikYarimElEki(etkinlik) };
  return undefined;
}
export function useElKaydi(el: ElBilgisi, saniye: number, kazandi: boolean, devam: boolean, ayri?: AyriKayit) {
  const anahtar = puanAnahtari(el.oyun, el.zorluk);
  const depoAnahtari = ayri?.anahtar;
  const ek = ayri?.ek ?? {};
  const sayildi = useRef(devam); // bu elin "oynanan"ı sayıldı mı
  const kazancSayildi = useRef(false);
  const birakildi = useRef(false); // el bırakıldıysa bir daha yazılmaz
  // Kazandın ekranı için: bu elin süresi o oyun ve zorluğun en iyisi mi (kazanç yazılırken, eski kayıtla karşılaştırılır)
  const [enIyiSure, setEnIyiSure] = useState<{ yeni: boolean; sure: number } | null>(null);
  const son = useRef({ el, saniye, kazandi });
  son.current = { el, saniye, kazandi };

  const yaz = () => {
    const s = son.current;
    if (birakildi.current || !yarimMi(s.el.masa.hamle, s.kazandi)) return;
    yarimElYaz(localStorage, { ...s.el, saniye: s.saniye, ...ek } as YarimEl, depoAnahtari);
  };

  // Her hamlede
  useEffect(() => {
    if (el.masa.hamle > 0 && !sayildi.current) {
      sayildi.current = true;
      istatistikGuncelle(localStorage, (i) => elBasladi(i, anahtar));
    }
    if (kazandi) {
      if (!kazancSayildi.current) {
        kazancSayildi.current = true;
        const onceki = istatistikOku(istatistikYukle(localStorage), anahtar).enIyiSure;
        istatistikGuncelle(localStorage, (i) => istatistikKazanildi(i, anahtar, saniye));
        setEnIyiSure({ yeni: onceki === null || saniye <= onceki, sure: onceki === null ? saniye : Math.min(onceki, saniye) });
      }
      yarimElSil(localStorage, depoAnahtari);
    } else yaz();
  }, [el.masa, kazandi]);

  // Sayfa gizlenince (telefonda uygulamadan çıkınca) ve masadan çıkınca son süreyle
  useEffect(() => {
    const gizlenince = () => {
      if (document.visibilityState === 'hidden') yaz();
    };
    document.addEventListener('visibilitychange', gizlenince);
    window.addEventListener('pagehide', yaz);
    return () => {
      document.removeEventListener('visibilitychange', gizlenince);
      window.removeEventListener('pagehide', yaz);
      yaz();
    };
  }, []);

  return {
    enIyiSure,
    // El bırakıldı (eli bırakma sorusunda "Evet"): yarım el silinir
    birak: () => {
      birakildi.current = true;
      yarimElSil(localStorage, depoAnahtari);
    },
    // Yeni el başlıyor
    yeniEl: () => {
      sayildi.current = false;
      kazancSayildi.current = false;
      setEnIyiSure(null);
      birakildi.current = false;
    },
  };
}

// El yarımken "Yeni el" ya da "Oyun seçimi"ne basınca: önce soru (belge 2, "Eli bırakma").
// Evet denirse el kaybedilmiş sayılır, seri biter. Hamle yapılmadıysa ya da el bittiyse soru yok.
export function useElBirakma(yarim: boolean, seriyiBitir: () => void) {
  const [bekleyen, setBekleyen] = useState<(() => void) | null>(null);
  return {
    soruAcik: bekleyen !== null,
    sor: (is: () => void) => {
      if (yarim) setBekleyen(() => is);
      else is();
    },
    evet: () => {
      seriyiBitir();
      bekleyen?.();
      setBekleyen(null);
    },
    hayir: () => setBekleyen(null),
  };
}

// "Yeni el mi?" kâğıdı (Kemal, 30 Aralık 2026; eski evet / hayır kutusu). Büyük düğme vazgeçer ve ele döner; el, altındaki
// küçük bağlantıyla bırakılır. Boşluğa dokunma ve geri tuşu da vazgeçer (8 Aralık 2026).
export function ElBirakmaSorusu({ evet, hayir }: { evet: () => void; hayir: () => void }) {
  return (
    <Kagit baslik={m('yeniEl.baslik')} kapat={hayir} uyari sinif="soru-kagidi yeni-el-kagidi">
      <p className="kagit-metin">{m('yeniEl.metin')}</p>
      <BuyukDugme ust={m('yeniEl.vazgec')} alt={m('yeniEl.eleDon')} onClick={hayir} sinif="yeni-el-vazgec" />
      <button type="button" className="kagit-baglanti yeni-el-basla" onClick={evet}>
        {m('yeniEl.basla')}
      </button>
    </Kagit>
  );
}

// Üst bilgi (Kemal, 30 Aralık 2026: yeni ekran düzeni): solda iki hap, Süre ve Hamle; günlük ya da etkinlik elinde yanlarında
// küçük işaret; sağda Mola düğmesi. Puan, aşama, en iyi, tamamlanan, Yeni el, Ayarlar ve Ana sayfa Mola'dadır. Ayarlarda
// "sayaçları gizle" açıksa süre ve hamle görünmez (5. paket). Sol el düzeninde Mola sola geçer.
const hap = (yazi: (deger: string) => string, deger: string | number) => {
  const [on, arka] = yazi('\u0001').split('\u0001');
  return (
    <span className="hap">
      {on}
      <b>{deger}</b>
      {arka}
    </span>
  );
};
export function BilgiSatiri(o: {
  saniye: number;
  hamle: number;
  ayarlar: OyuncuAyarlari;
  mola: () => void;
  gunluk?: string; // günlük mücadele elinde günün tarihi (8. paket): hapların yanında küçük işaret
  etkinlik?: number; // kulüp etkinliği elinde etkinliğin sırası (9. paket): hapların yanında küçük işaret
}) {
  const sayac = !o.ayarlar.sayaclariGizle;
  return (
    <header className={`masa-bilgi ${o.ayarlar.solEl ? 'sol-el' : ''}`}>
      <div className="masa-sayaclar">
        {sayac && hap((d) => m('masa.sure', d), sureYazisi(o.saniye))}
        {sayac && hap((d) => m('masa.hamle', d), o.hamle)}
        {o.gunluk && (
          <small className="gunluk-isaret" aria-label={m('gunluk.masaIsaret', o.gunluk)}>
            <YildizSimgesi />
            {o.gunluk}
          </small>
        )}
        {o.etkinlik !== undefined && (
          <small className="gunluk-isaret" aria-label={m('etkinlik.ad', ekranNo(o.etkinlik))}>
            <EtkinlikSimgesi />
            {ekranNo(o.etkinlik)}
          </small>
        )}
      </div>
      <YuvarlakDugme simge="mola" ad={m('masa.mola')} onClick={o.mola} sinif="mola-dugmesi" />
    </header>
  );
}

// Mola kâğıdı (Kemal, 30 Aralık 2026): masadaki Mola düğmesinden açılır; açıkken süre durur. İçinde puan ve tamamlanan
// (Spider'da dizi, klasikte temeldeki kart), altında aşama ve en iyi puan; "Devam et" ele döner; Yeni el, Ayarlar, Ana sayfa.
// "Her hamlede puanı göster" kapalıysa puan, aşama ve en iyi burada da görünmez.
export function Mola(o: {
  oyunAdi: string;
  puan: number;
  asama: number;
  enIyi: number | null;
  ilerleme: string; // "tamamlanan 2 / 8" ya da "temelde 12 / 52"
  puaniGoster: boolean;
  devam: () => void;
  yeniEl: () => void;
  ayarAc: () => void;
  anaEkran: () => void;
}) {
  return (
    <Kagit baslik={m('masa.mola')} kapat={o.devam} sinif="mola-kagidi">
      <div className="mola-bilgi">
        <p className="mola-satir">{[...(o.puaniGoster ? [m('masa.puan', sayi(o.puan))] : []), o.ilerleme].join(' · ')}</p>
        {o.puaniGoster && (
          <p className="mola-satir kucuk">{[m('masa.asama', o.asama), ...(o.enIyi === null ? [] : [m('mola.enIyi', sayi(o.enIyi))])].join(' · ')}</p>
        )}
      </div>
      <BuyukDugme ust={m('ana.devamKisa')} alt={o.oyunAdi} onClick={o.devam} sinif="mola-devam" />
      <div className="karo-sira">
        <KaroDugme simge="yenile" yazi={m('masa.yeniEl')} onClick={o.yeniEl} sinif="mola-yeni-el" />
        <KaroDugme simge="ayar" yazi={m('masa.ayarlar')} onClick={o.ayarAc} sinif="mola-ayarlar" />
        <KaroDugme simge="ev" yazi={m('mola.anaSayfa')} onClick={o.anaEkran} sinif="mola-ana-sayfa" />
      </div>
    </Kagit>
  );
}

// Alt şerit (Kemal, 30 Aralık 2026: yeni ekran düzeni): yalnız Geri al ve İpucu, her birinde kalan hak sayısı. Yeni el ve
// Ana sayfa Mola'da. Simgeler kodla çizilir. Sol el düzeninde (5. paket) sıra ayna gibi ters döner; deste de öbür yana geçer.
export function MasaDugmeleri(o: { solEl: boolean; geriAl: () => void; geriAlKapali: boolean; kalanHak: number; ipucu: () => void; kalanIpucu: number }) {
  return (
    <nav className={`masa-dugmeler ${o.solEl ? 'sol-el' : ''}`}>
      <button className="dugme ince" onClick={o.geriAl} disabled={o.geriAlKapali}>
        <Simge ad="geriAl" />
        {m('masa.geriAl')}
        <span className="hak" aria-label={m('masa.geriAlHak', o.kalanHak)}>
          {o.kalanHak}
        </span>
      </button>
      <button className="dugme ince" onClick={o.ipucu}>
        <Simge ad="ipucu" />
        {m('masa.ipucu')}
        <span className="hak" aria-label={m('masa.ipucuHak', o.kalanIpucu)}>
          {o.kalanIpucu}
        </span>
      </button>
    </nav>
  );
}

// "Hamle kalmadı" kâğıdı: klasik solitaire'de deste bir tur hamlesiz dönüp el kilitlenince (Kemal, 23 Aralık 2026; kâğıt
// düzeni 30 Aralık 2026). Oyunu bitirmez. Büyük düğme son hamleyi geri alır (kalan hak yazar; hak yoksa reklam kutusu açılır),
// çerçeveli düğme yeni el ister, bağlantı kâğıdı kapatır.
export function HamleKalmadi(o: { geriAl: () => void; geriAlKapali: boolean; kalanHak: number; yeniEl: () => void; kapat: () => void }) {
  return (
    <Kagit baslik={m('masa.kalmadi.baslik')} kapat={o.kapat} uyari sinif="soru-kagidi kalmadi-kagidi">
      <p className="kagit-metin">{m('kalmadi.metin')}</p>
      {!o.geriAlKapali && (
        <BuyukDugme ust={m('masa.geriAl')} alt={o.kalanHak > 0 ? m('kalmadi.sonHamle', o.kalanHak) : m('kalmadi.sonHamleHaksiz')} onClick={o.geriAl} sinif="kalmadi-geri-al" />
      )}
      <button type="button" className={`dugme genis ${o.geriAlKapali ? 'ana' : 'cerceveli'} kalmadi-yeni-el`} onClick={o.yeniEl}>
        {m('masa.yeniEl')}
      </button>
      <button type="button" className="kagit-baglanti kalmadi-kapat" onClick={o.kapat}>
        {m('masa.kalmadi.kapat')}
      </button>
    </Kagit>
  );
}

// Geri al ya da ipucu hakkı bitince çıkan kutu (Kemal, 28 Aralık 2026): isteğe bağlı ödüllü reklam. Ne kazanılacağı yalnız
// hak o an alınabiliyorsa yazar (31 Aralık 2026); "Hayır, teşekkürler" her zaman görünür. Reklam hazır değilse, bekleme sürüyorsa ya da günün sınırı dolduysa düğmenin yerinde sakin bir
// cümle yazar. Web sürümünde reklam yok: düğme hakkı hemen verir, sınırlar aynı.
export function ReklamKutusu({ tur, kapat, al }: { tur: OdulTuru; kapat: () => void; al: () => void }) {
  useGeriTusu(kapat);
  useSyncExternalStore(reklamDinle, reklamDegisimi); // reklam yüklenince düğme kendiliğinden gelir
  const [, yenile] = useState(0);
  useEffect(() => {
    const z = setInterval(() => yenile((n) => n + 1), 5000); // bekleme bitince de
    return () => clearInterval(z);
  }, []);
  const d = odulDurumu(tur);
  return (
    <div className="oyun-sonu hizli" onClick={kapat}>
      <section className="oyun-sonu-kutu" role="dialog" aria-label={m(`masa.reklam.${tur}.baslik`)} data-reklam={d.durum} onClick={(e) => e.stopPropagation()}>
        <h2 className="kucuk">{m(`masa.reklam.${tur}.baslik`)}</h2>
        {d.durum === 'hazir' ? (
          <>
            <p className="reklam-yeri">{m(TELEFONDA ? `masa.reklam.${tur}.odul` : `masa.reklam.web.${tur}`, SINIRLAR[tur].hak)}</p>
            <button className="dugme ana genis" onClick={al}>
              {m(TELEFONDA ? 'masa.reklam.izle' : 'masa.reklam.web.al')}
            </button>
          </>
        ) : (
          <p className="reklam-durumu" role="status">
            {d.durum === 'bekle' ? m('masa.reklam.bekle', d.dk) : m(d.durum === 'doldu' ? 'masa.reklam.doldu' : 'masa.reklam.yok')}
          </p>
        )}
        <button className="dugme ikincil genis" onClick={kapat}>
          {m('masa.reklam.hayir')}
        </button>
      </section>
    </div>
  );
}

// Yıldız (günlük mücadele, 8. paket): kodla çizilir; örnek oyunun kupası ve görseli kopyalanmaz
export function YildizSimgesi({ dolu = true }: { dolu?: boolean }) {
  return (
    <svg className={`yildiz ${dolu ? 'dolu' : ''}`} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 1.6 9.9 5.6l4.4.5-3.3 3 .9 4.3L8 11.2l-3.9 2.2.9-4.3-3.3-3 4.4-.5z" />
    </svg>
  );
}

// Kazandın (Kemal, 30 Aralık 2026: yeni ekran düzeni; belge 2 ve 8.3). Kalıbı Sahne: üstte oyunun kendi kartlarıyla diziliş
// (Yelpaze; masadaki kartın aynısı, hep kırmızı ve siyah), ortada büyük süre. Sürenin altındaki satır doğruyu söyler: bu süre
// o oyun ve zorluğun en iyisiyse "En iyi süren", değilse en iyi sürenin kendisi. Eski kutudaki her bilgi durur: hamle, bu elin
// puanı, seri puanı, yeni aşama, "Yeni en iyi", günün yıldızı, ayın pulu, büyük pul, etkinlik sonucu, ödül, "Şimdi kullan".
// Düğmeler: "Yeni el" (serinin sıradaki eli) ve altında Yeni oyun, Ana sayfa, Günlük. Günlük elde "Takvime dön", etkinlik
// elinde "Etkinliğe dön" (bugünkü yerleri); ikisinde de altta "Ana sayfa".
export function OyunSonu(o: {
  altBaslik: string;
  saniye: number;
  hamle: number;
  puan: KazancSonucu | null;
  enIyiSure: { yeni: boolean; sure: number } | null; // bu elin süresi en iyi mi, en iyi süre kaç (istatistikten)
  yeniEl: () => void;
  geri: () => void;
  anaEkran: () => void;
  gunlukAc: () => void;
  gunluk?: { tarih: string; yildizli: boolean; ayTamam: boolean; ceyrekTamam?: boolean; odul: number } | null;
  etkinlik?: { no: number; acildi: boolean; yarimDoldu: boolean; tamamlandi: boolean; odul: number } | null; // kulüp etkinliği eli (9. paket)
  arkaKullan?: (no: number) => void;
}) {
  const odul = o.gunluk?.odul ?? o.etkinlik?.odul ?? 0; // iki cebe de eklenen hak (src/oyun/odul.ts)
  return (
    <div className="kazandin-katman">
      <Sahne sinif="kazandin">
        <Yelpaze dizilis={KAZANDIN_YELPAZE} sinif="kazandin-yelpaze" />
        <section className="kazandin-govde" role="dialog" aria-label={m('sonu.baslik')}>
          <h2>{m('sonu.baslik')}</h2>
          <p className="kazandin-alt">{o.altBaslik}</p>
          <p className="kazandin-sure" aria-label={`${m('sonu.sure')} ${sureYazisi(o.saniye)}`}>
            {sureYazisi(o.saniye)}
          </p>
          {o.enIyiSure && (
            <p className={`kazandin-en-iyi ${o.enIyiSure.yeni ? 'yeni' : ''}`}>
              {o.enIyiSure.yeni ? m('sonu.enIyiSuren') : m('sonu.enIyiSure', sureYazisi(o.enIyiSure.sure))}
            </p>
          )}
          <dl className="puanlar">
            <div>
              <dt>{m('sonu.hamle')}</dt>
              <dd>{o.hamle}</dd>
            </div>
            {o.puan && (
              <>
                <div>
                  <dt>{m('sonu.elPuani')}</dt>
                  <dd>+{sayi(o.puan.elPuani)}</dd>
                </div>
                <div>
                  <dt>{m('sonu.seriPuani')}</dt>
                  <dd>{sayi(o.puan.seriPuani)}</dd>
                </div>
                <div>
                  <dt>{m('sonu.asama')}</dt>
                  <dd>{o.puan.yeniAsama}</dd>
                </div>
              </>
            )}
          </dl>
          {o.puan?.yeniEnIyi && <p className="yeni-en-iyi">{m('sonu.yeniEnIyi')}</p>}
          {o.gunluk?.yildizli && (
            <p className="gunun-yildizi">
              <YildizSimgesi />
              <span>{m('sonu.gununYildizi')}</span>
              <small>{o.gunluk.tarih}</small>
            </p>
          )}
          {o.gunluk?.ayTamam && <p className="ayin-odulu-sonu">{m('sonu.ayinPulu')}</p>}
          {o.gunluk?.ceyrekTamam && <p className="ayin-odulu-sonu">{m('gunluk.buyukPul')}</p>}
          {o.etkinlik && (
            <p className="gunun-yildizi">
              <EtkinlikSimgesi />
              <span>{m(o.etkinlik.tamamlandi ? 'etkinlik.sonu.arka' : o.etkinlik.acildi ? 'etkinlik.sonu.kare' : o.etkinlik.yarimDoldu ? 'etkinlik.sonu.yarim' : 'etkinlik.sonu.acilmadi')}</span>
              <small>{m('etkinlik.ad', ekranNo(o.etkinlik.no))}</small>
            </p>
          )}
          {odul > 0 && <p className="ayin-odulu-sonu odul-satiri">{m('sonu.odul', odul)}</p>}
        </section>
        <div className="kazandin-dugmeler">
          {o.etkinlik ? (
            <>
              {o.etkinlik.tamamlandi && o.arkaKullan && <BuyukDugme ust={m('etkinlik.simdiKullan')} onClick={() => o.arkaKullan?.(o.etkinlik!.no)} sinif="kazandin-kullan" />}
              {o.etkinlik.tamamlandi ? (
                <button type="button" className="dugme genis cerceveli kazandin-don" onClick={o.geri}>
                  {m('etkinlik.don')}
                </button>
              ) : (
                <BuyukDugme ust={m('etkinlik.don')} onClick={o.geri} sinif="kazandin-don" />
              )}
              <button type="button" className="dugme genis cerceveli kazandin-ana" onClick={o.anaEkran}>
                {m('mola.anaSayfa')}
              </button>
            </>
          ) : o.gunluk ? (
            <>
              <BuyukDugme ust={m('sonu.takvim')} onClick={o.geri} sinif="kazandin-don" />
              <button type="button" className="dugme genis cerceveli kazandin-ana" onClick={o.anaEkran}>
                {m('mola.anaSayfa')}
              </button>
            </>
          ) : (
            <>
              <BuyukDugme ust={m('sonu.yeniEl')} onClick={o.yeniEl} sinif="kazandin-yeni-el" />
              <div className="karo-sira">
                <KaroDugme simge="arti" yazi={m('ana.yeniOyun')} onClick={o.geri} sinif="kazandin-yeni-oyun" />
                <KaroDugme simge="ev" yazi={m('mola.anaSayfa')} onClick={o.anaEkran} sinif="kazandin-ana" />
                <KaroDugme simge="takvim" yazi={m('ana.gunlukKisa')} onClick={o.gunlukAc} sinif="kazandin-gunluk" />
              </div>
            </>
          )}
        </div>
      </Sahne>
    </div>
  );
}
