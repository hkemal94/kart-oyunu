import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { useGeriTusu } from './geriTusu';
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
import { ETKINLIK_YARIM_ANAHTARI, etkinlikYarimElEki, type EtkinlikEli } from '../oyun/etkinlik';
import { elBasladi, elKazanildi as istatistikKazanildi, istatistikGuncelle } from '../oyun/istatistik';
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
// Üst ve alt pay (Kemal, 15 Kasım: "Altlı üstlü birer kart boyu kadar artırır mısın sayfa kenarını"):
// bilgi satırının üstünde ve düğmelerin altında birer kart boyu boşluk (masaPayi). Kart boyu payın
// eklenmediği yükseklikten (tamBoy) hesaplanır, kart değişmez; kartların alanı (boy) pay kadar kısalır.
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

// Masa bloğunun üst ve alt payı: birer kart boyu (yukarıda useMasaBlogu)
export function masaPayi(kartBoy: number) {
  return { paddingTop: kartBoy, paddingBottom: kartBoy };
}

// Süre: el başında başlar, el bitince durur; yeni elde sıfırlanır. Kaldığı yerden açılan elde
// saklanan süreden sürer (7. paket).
// Oyun arka plandayken süre durur (23 Aralık 2026; src/oyun/sure.ts).
// durdu: masanın üstünde Ayarlar, Hakkında ya da Özelleştirme açıkken de süre durur (Kemal, 23 Aralık 2026).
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
        istatistikGuncelle(localStorage, (i) => istatistikKazanildi(i, anahtar, saniye));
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
    // El bırakıldı (eli bırakma sorusunda "Evet"): yarım el silinir
    birak: () => {
      birakildi.current = true;
      yarimElSil(localStorage, depoAnahtari);
    },
    // Yeni el başlıyor
    yeniEl: () => {
      sayildi.current = false;
      kazancSayildi.current = false;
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

export function ElBirakmaSorusu({ evet, hayir }: { evet: () => void; hayir: () => void }) {
  useGeriTusu(hayir); // geri tuşu "Hayır" gibi: soru kapanır, el sürer (8 Aralık 2026)
  return (
    <div className="oyun-sonu hizli" onClick={hayir}>
      <section
        className="oyun-sonu-kutu"
        role="alertdialog"
        aria-label={m('masa.birak.soru')}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="birak-soru">{m('masa.birak.soru')}</p>
        <div className="birak-dugmeler">
          <button className="dugme ikincil" onClick={hayir}>
            {m('masa.birak.hayir')}
          </button>
          <button className="dugme ana" onClick={evet}>
            {m('masa.birak.evet')}
          </button>
        </div>
      </section>
    </div>
  );
}

// Üst bilgi (Kemal, 1 Aralık 2026; referans karşılaştırması soru 9): üstte solda oyun ve zorluk,
// sağda Özelleştirme ve ayar düğmeleri; ortada puan büyük, altında süre, hamle ve aşama; sağda küçük
// "En iyi". Ayarlarda "sayaçları gizle" açıksa süre ve hamle, "her hamlede puanı göster" kapalıysa
// puan, aşama ve en iyi görünmez (5. paket).
export function BilgiSatiri(o: {
  saniye: number;
  baslik: string;
  hamle: number;
  puan: number;
  asama: number;
  enIyi: number | null;
  ayarlar: OyuncuAyarlari;
  ayarAc: () => void;
  ozelAc: () => void;
  gunluk?: string; // günlük mücadele elinde günün tarihi (8. paket): başlığın yanında küçük işaret
  etkinlik?: number; // kulüp etkinliği elinde etkinliğin sırası (9. paket): başlığın yanında küçük işaret
}) {
  const sayac = !o.ayarlar.sayaclariGizle;
  const puan = o.ayarlar.puaniGoster;
  const alt = [
    ...(sayac ? [m('masa.sure', sureYazisi(o.saniye)), m('masa.hamle', o.hamle)] : []),
    ...(puan ? [m('masa.asama', o.asama)] : []),
  ];
  return (
    <header className="masa-bilgi">
      <div className="masa-bilgi-ust">
        <span className="masa-bilgi-baslik">
          {o.baslik}
          {o.gunluk && (
            <small className="gunluk-isaret" aria-label={m('gunluk.masaIsaret', o.gunluk)}>
              <YildizSimgesi />
              {o.gunluk}
            </small>
          )}
          {o.etkinlik !== undefined && (
            <small className="gunluk-isaret" aria-label={m('etkinlik.ad', o.etkinlik)}>
              <EtkinlikSimgesi />
              {o.etkinlik}
            </small>
          )}
        </span>
        <button className="ayar-dugmesi" onClick={o.ozelAc} aria-label={m('ozel.baslik')}>
          {/* Özelleştirme: iki kart üst üste (kodla çizilir) */}
          <svg className="simge" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M5.5 2.5h7v10h-7z" />
            <path d="M5.5 4.5 3 5.2l2.2 8.3 5.3-1" />
          </svg>
        </button>
        <button className="ayar-dugmesi" onClick={o.ayarAc} aria-label={m('masa.ayarlar')}>
          <svg className="simge" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2.5 4.5h7M12.5 4.5h1M2.5 11.5h1M6.5 11.5h7" />
            <circle cx="11" cy="4.5" r="1.5" />
            <circle cx="5" cy="11.5" r="1.5" />
          </svg>
        </button>
      </div>
      {(puan || alt.length > 0) && (
        <div className="masa-bilgi-puan">
          <span aria-hidden="true" />
          <div className="masa-puan">
            {puan && <strong aria-label={m('masa.puan', sayi(o.puan))}>{sayi(o.puan)}</strong>}
          </div>
          {puan ? (
            <span className="masa-en-iyi">
              <small>{m('masa.enIyi')}</small>
              {o.enIyi === null ? m('ana.enIyiYok') : sayi(o.enIyi)}
            </span>
          ) : (
            <span aria-hidden="true" />
          )}
          {/* Süre, hamle, aşama (Kemal, 5 Aralık: "skor sayıları sıkışık"): puanın altında, tam genişlikte
              kendi satırında, aralarında geniş boşluk; "En iyi"nin altına sıkışmaz */}
          {alt.length > 0 && (
            <div className="masa-sayaclar">
              {alt.map((y) => (
                <span key={y}>{y}</span>
              ))}
            </div>
          )}
        </div>
      )}
    </header>
  );
}

// Alt şerit (yol haritası 4): geri al, ipucu, yeni el, ana ekran. Simgeler kodla çizilir; düğmeler
// başparmak boyunda, simge üstte yazı altta (Kemal, 15 Kasım: örnek ekran).
// "Ana ekran" (7. paket) eli bırakmadan masadan çıkar: el saklanır, ana ekranda "Oyuna devam et".
// Sol el düzeninde (5. paket) sıra ayna gibi ters döner; deste de öbür yana geçer.
export function MasaDugmeleri(o: {
  solEl: boolean;
  geriAl: () => void;
  geriAlKapali: boolean;
  kalanHak: number;
  ipucu: () => void;
  kalanIpucu: number;
  yeniEl: () => void;
  anaEkran: () => void;
}) {
  return (
    <nav className={`masa-dugmeler ${o.solEl ? 'sol-el' : ''}`}>
      <button className="dugme ince" onClick={o.geriAl} disabled={o.geriAlKapali}>
        <svg className="simge" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M5.5 3.5 2.5 6.5l3 3M3 6.5h6.5a4 4 0 0 1 0 8H7" />
        </svg>
        {m('masa.geriAl')}
        <span className="hak" aria-label={m('masa.geriAlHak', o.kalanHak)}>
          {o.kalanHak}
        </span>
      </button>
      <button className="dugme ince" onClick={o.ipucu}>
        <svg className="simge" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M6 12.5h4M6.5 14.5h3M8 1.5a4.5 4.5 0 0 0-2.5 8.2c.4.3.5.7.5 1.3v.5h4V11c0-.6.1-1 .5-1.3A4.5 4.5 0 0 0 8 1.5Z" />
        </svg>
        {m('masa.ipucu')}
        <span className="hak" aria-label={m('masa.ipucuHak', o.kalanIpucu)}>
          {o.kalanIpucu}
        </span>
      </button>
      <button className="dugme ince" onClick={o.yeniEl}>
        <svg className="simge" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M12.5 1.5v3h-3" />
        </svg>
        {m('masa.yeniEl')}
      </button>
      <button className="dugme ince" onClick={o.anaEkran}>
        <svg className="simge" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2.5 7.5 8 2.5l5.5 5M4 6.5v7h8v-7" />
        </svg>
        {m('masa.anaEkran')}
      </button>
    </nav>
  );
}

// Klasik solitaire'de deste bir tur hamlesiz dönüp el kilitlenince (Kemal, 23 Aralık 2026). Oyunu bitirmez.
export function HamleKalmadi(o: { geriAl: () => void; geriAlKapali: boolean; yeniEl: () => void; kapat: () => void }) {
  useGeriTusu(o.kapat);
  return (
    <div className="oyun-sonu hizli" onClick={o.kapat}>
      <section className="oyun-sonu-kutu" role="alertdialog" aria-label={m('masa.kalmadi.baslik')} onClick={(e) => e.stopPropagation()}>
        <h2 className="kucuk">{m('masa.kalmadi.baslik')}</h2>
        <p className="reklam-yeri">{m('masa.kalmadi.metin')}</p>
        <div className="birak-dugmeler">
          <button className="dugme ikincil" onClick={o.geriAl} disabled={o.geriAlKapali}>
            {m('masa.geriAl')}
          </button>
          <button className="dugme ana" onClick={o.yeniEl}>
            {m('masa.yeniEl')}
          </button>
        </div>
        <button className="dugme ikincil genis" onClick={o.kapat}>
          {m('masa.kalmadi.kapat')}
        </button>
      </section>
    </div>
  );
}

// Geri al ya da ipucu hakkı bitince çıkan kutu (Kemal, 28 Aralık 2026): isteğe bağlı ödüllü reklam. Ne kazanılacağı ve "Hayır,
// teşekkürler" her zaman görünür. Reklam hazır değilse, bekleme sürüyorsa ya da günün sınırı dolduysa düğmenin yerinde sakin bir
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
        <p className="reklam-yeri">{m(TELEFONDA ? `masa.reklam.${tur}.odul` : `masa.reklam.web.${tur}`, SINIRLAR[tur].hak)}</p>
        {d.durum === 'hazir' ? (
          <button className="dugme ana genis" onClick={al}>
            {m(TELEFONDA ? 'masa.reklam.izle' : 'masa.reklam.web.al')}
          </button>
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

// Oyun sonu: süre, hamle, puan (bu el, seri, yeni aşama, yeni en iyi), "Yeni el", "Oyun seçimi"
// (belge 2 ve 8.3). "Yeni el" serinin bir sonraki elidir.
// Günlük mücadele elinde (8. paket): "Günün yıldızı" satırı (ay tamamlandıysa ayın pulu, çeyrek de
// tamamlandıysa büyük pul) ve
// tek düğme "Takvime dön"; seri sürer, sıradaki el takvimden seçilir.
export function OyunSonu(o: {
  altBaslik: string;
  saniye: number;
  hamle: number;
  puan: KazancSonucu | null;
  yeniEl: () => void;
  geri: () => void;
  gunluk?: { tarih: string; yildizli: boolean; ayTamam: boolean; ceyrekTamam?: boolean; odul: number } | null;
  etkinlik?: { no: number; acildi: boolean; yarimDoldu: boolean; tamamlandi: boolean; odul: number } | null; // kulüp etkinliği eli (9. paket)
  arkaKullan?: (no: number) => void;
}) {
  const odul = o.gunluk?.odul ?? o.etkinlik?.odul ?? 0; // iki cebe de eklenen hak (src/oyun/odul.ts)
  return (
    <div className="oyun-sonu">
      <section className="oyun-sonu-kutu" role="dialog" aria-label={m('sonu.baslik')}>
        <h2>{m('sonu.baslik')}</h2>
        <p className="oyun-sonu-alt">{o.altBaslik}</p>
        <dl>
          <div>
            <dt>{m('sonu.sure')}</dt>
            <dd>{sureYazisi(o.saniye)}</dd>
          </div>
          <div>
            <dt>{m('sonu.hamle')}</dt>
            <dd>{o.hamle}</dd>
          </div>
        </dl>
        {o.puan && (
          <>
            <dl className="puanlar">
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
            </dl>
            {o.puan.yeniEnIyi && <p className="yeni-en-iyi">{m('sonu.yeniEnIyi')}</p>}
          </>
        )}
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
            <small>{m('etkinlik.ad', o.etkinlik.no)}</small>
          </p>
        )}
        {odul > 0 && <p className="ayin-odulu-sonu odul-satiri">{m('sonu.odul', odul)}</p>}
        {o.etkinlik ? (
          <>
            {o.etkinlik.tamamlandi && o.arkaKullan && (
              <button className="dugme ana genis" onClick={() => o.arkaKullan?.(o.etkinlik!.no)}>
                {m('etkinlik.simdiKullan')}
              </button>
            )}
            <button className={`dugme genis ${o.etkinlik.tamamlandi ? 'ikincil' : 'ana'}`} onClick={o.geri}>
              {m('etkinlik.don')}
            </button>
          </>
        ) : o.gunluk ? (
          <button className="dugme ana genis" onClick={o.geri}>
            {m('sonu.takvim')}
          </button>
        ) : (
          <>
            <button className="dugme ana genis" onClick={o.yeniEl}>
              {m('sonu.yeniEl')}
            </button>
            <button className="dugme ikincil genis" onClick={o.geri}>
              {m('sonu.oyunSecimi')}
            </button>
          </>
        )}
      </section>
    </div>
  );
}
