import { useEffect, useRef, useState } from 'react';
import { Acilis } from './ekranlar/Acilis';
import { YeniOyun } from './ekranlar/YeniOyun';
import { Masa } from './ekranlar/Masa';
import { KlondikeMasa } from './ekranlar/KlondikeMasa';
import { HataSiniri } from './ekranlar/HataSiniri';
import { AnaEkran } from './ekranlar/AnaEkran';
import { Album, type AlbumSekmesi } from './ekranlar/Album';
import { Mucadeleler } from './ekranlar/Gunluk';
import { EtkinlikEkrani } from './ekranlar/Etkinlik';
import {
  ayniKareMi,
  eskiKaydiYenile,
  etkinlikOku,
  etkinlikYarimElOku,
  etkinlikYarimElSil,
  etkinlikYaz,
  ilkAcilis,
  type EtkinlikEli,
  type Kare,
} from './oyun/etkinlik';
import { gecerliDeste, gecerliDoku, gecerliHareket, gecerliMasa, gecerliOn, kilitDurumuOku } from './oyun/ozellestirme';
import { kazanmaSec } from './ekranlar/KazanmaHareketi';
import { etkinlikDenemesi } from './kart/deneme';
import {
  ayniElMi,
  gunlukYarimElOku,
  gunlukYarimElSil,
  gunlukYaz,
  takvimAyi,
  takvimGunu,
  tarihOku,
  tarihtenBugun,
  type GunlukEl,
} from './oyun/gunluk';
import { ElBirakmaSorusu } from './ekranlar/masaOrtak';
import { kayitOku, kayitYaz, puanAnahtari, seriBitir } from './kart/puan';
import { GUNLUK_SECIM_ANAHTARI, sonSecimOku, sonSecimYaz, type SonSecim } from './oyun/sonSecim';
import { yarimElOku, yarimElSil, type YarimEl } from './oyun/yarimEl';
import { Ayarlar } from './ekranlar/Ayarlar';
import { Ozellestirme } from './ekranlar/Ozellestirme';
import { dilSec } from './metinler';
import { desteSec, onYuzSec } from './kart/KartYuzu';
import { ayarlariOku, ayarlariYaz, etkinlikArkasi, etkinlikNo, gorunenTema, hareketAzaltilir, ilkDil, MASA_RENKLERI, type Animasyon, type MasaDokusu, type MasaRengi, type OyuncuAyarlari, type Tema, type YaziBoyu } from './oyun/oyuncuAyarlari';
import { sesAyarla } from './ses/ses';
import { oyundanCik, useGeriTusu } from './ekranlar/geriTusu';
import { CikisSorusu } from './ekranlar/CikisSorusu';
import { MASA_DOKU_GORSELI } from './ekranlar/masaDokulari';

// Masa rengi (Kemal, 5 Aralık): masa ekranı (stil.css → .masa) bu değişkeni okur; seçim anında görünür
function masaRengiSec(r: MasaRengi) {
  document.documentElement.style.setProperty('--masa', MASA_RENKLERI[r]);
}
// Tema (Kemal, 8 Aralık 2026): menü ekranları açık ya da koyu (stil.css → [data-tema='koyu']); masa etkilenmez.
// "Sistem" telefonun koyu modunu izler, telefon ayarı değişince ekran da değişir.
const sistemKoyu = () => typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
function temaSec(t: Tema) {
  const g = gorunenTema(t, sistemKoyu());
  document.documentElement.dataset.tema = g;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', g === 'koyu' ? '#070f2c' : '#0e1c4f');
}
// Animasyonları azalt (8 Aralık 2026): html'e data-hareket="az" ya da "tam" yazılır; kart hareketleri, açılış ve
// kazanma hareketi bunu okur (masaOrtak.hareketAzMi, KartYuzu, stil.css). "Sistem" telefonun ayarını izler.
const sistemHareketAz = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function hareketSec(a: Animasyon) {
  document.documentElement.dataset.hareket = hareketAzaltilir(a, sistemHareketAz()) ? 'az' : 'tam';
}
// Yazı boyu (8 Aralık 2026): "Büyük"te menü ve bilgi yazıları büyür (stil.css → [data-yazi='buyuk']); masa değişmez
function yaziBoyuSec(y: YaziBoyu) {
  document.documentElement.dataset.yazi = y;
}
// Ses ve titreşim modülüne ayarlar (src/ses/ses.ts)
const sesAyarlariniVer = (a: OyuncuAyarlari) => sesAyarla({ efekt: a.ses, muzik: a.mahalleSesi, seviye: a.sesSeviyesi, titresim: a.titresim });
// Masa dokusu (5 Aralık): rengin üstüne binen yüzey; aynı yoldan
function masaDokusuSec(d: MasaDokusu) {
  document.documentElement.style.setProperty('--masa-doku', MASA_DOKU_GORSELI[d]);
}
import { denemeMasasi, gunlukDenemesi, klondikeDenemesi, onayliPulDenemesi, pulDenemesi, type DenemeTuru, type KlondikeDenemeTuru } from './kart/deneme';

type Ekran = 'acilis' | 'sekmeler' | 'secim' | 'spider' | 'klasik' | 'etkinlik';
// Menü ekranları: ana ekran (Sahne), Günlük (eski Mücadeleler) ve Albüm (eski Ben). Alt sekme çubuğu 30 Aralık 2026'da
// kalktı; Günlük ve Albüm ana ekrandaki düğmelerden açılır, üstlerindeki geri düğmesi ana ekrana döner.
type Sekme = 'ana' | 'mucadeleler' | 'ben';

// Yalnız geliştirmede: adres sonuna ?deneme=kazan, ?deneme=dizi, ?deneme=uzun, ?deneme=cift, ?deneme=tamamla, ?deneme=klasik-kazan ya da
// ?deneme=klasik-orta (ya da ?deneme=klasik-bitir: bitmeye yakın el, 4. paket; ?deneme=klasik-coz1 ve ?deneme=coz: otomatik çöz, 5 Aralık) yazılınca hazır bir el doğrudan masada açılır (ekran görüntüsü ve elle
// deneme için). ?deneme=gunluk-kazan bugünün günlük eli olarak bir hamlede biten Spider'ı açar;
// ?deneme=takvim takvime hazır yıldızlar koyar (8. paket); ?deneme=pullar pul koleksiyonu için
// hazır yıldızlar koyar (Albüm → Pullar); ?deneme=pullar-onayli görseli olan pulların
// aylarını tamamlar. Yayındaki oyunda çalışmaz.
function denemeOku() {
  if (!import.meta.env.DEV) return null;
  const tur = new URLSearchParams(location.search).get('deneme');
  if (tur === 'takvim' || tur === 'gunluk-kazan') gunlukYaz(localStorage, gunlukDenemesi(tarihtenBugun()));
  if (tur === 'pullar') gunlukYaz(localStorage, pulDenemesi(tarihtenBugun()));
  if (tur === 'pullar-onayli') gunlukYaz(localStorage, onayliPulDenemesi(tarihtenBugun()));
  // ?deneme=etkinlik: biri bitmiş, ikincisi süren (7 kare açık), üçüncüsü sırada üç kulüp etkinliği;
  // ?deneme=etkinlik-gecmis: süresi bitmiş iki etkinlik (biri yarım), üçüncüsü süren;
  // ?deneme=etkinlik-kazan: süren etkinliğin 19 karesi açık, son karenin eli bir hamlede biten Spider
  if (tur === 'etkinlik' || tur === 'etkinlik-gecmis' || tur === 'etkinlik-kazan') {
    const d = etkinlikDenemesi(tur, Date.now());
    etkinlikYaz(localStorage, d.kayit);
    if (tur === 'etkinlik-kazan') return { oyun: 'spider' as const, etkinlik: d.el, ...denemeMasasi('kazan') };
    return null;
  }
  if (tur === 'gunluk-kazan') return { oyun: 'spider' as const, gunluk: true, ...denemeMasasi('kazan') };
  if (tur === 'kazan' || tur === 'dizi' || tur === 'uzun' || tur === 'cift' || tur === 'coz' || tur === 'tamamla') return { oyun: 'spider' as const, ...denemeMasasi(tur as DenemeTuru) };
  if (tur === 'klasik-kazan' || tur === 'klasik-orta' || tur === 'klasik-bitir' || tur === 'klasik-coz1') {
    return { oyun: 'klasik' as const, ...klondikeDenemesi(tur as KlondikeDenemeTuru) };
  }
  return null;
}

// Açılışta ayarlar okunur ve dil seçilir (ilk çizimden önce)
function ilkAyarlar(): OyuncuAyarlari {
  // Kulüp etkinliği: ilk açılışta ilk etkinlik başlar (Kemal onaylı, 7 Aralık 2026; src/oyun/etkinlik.ts)
  const ek = etkinlikOku(localStorage);
  if (ek.ilk === null) etkinlikYaz(localStorage, ilkAcilis(ek, Date.now()));
  // Eski kayıttaki çizilmemiş etkinliğin emeği oynanan etkinliğe taşınır; seçili arkası da onunkine döner (1 Ocak 2027)
  const tasinan = eskiKaydiYenile(localStorage);
  let okunan = ayarlariOku(localStorage);
  const yeniArka = tasinan[etkinlikNo(okunan.deste) ?? 0];
  if (yeniArka) ayarlariYaz(localStorage, (okunan = { ...okunan, deste: etkinlikArkasi(yeniArka) }));
  // Açılmamış bir etkinlik arkası seçili kalmışsa (ör. kayıt silindi) varsayılan arkaya dönülür
  // Açılmamış (ya da deneme anahtarı kapanınca yeniden kilitlenen) doku seçili kalmışsa varsayılana (çuha) dönülür
  // Kozmetik kataloğunda oyundan çıkarılmış bir seçim kalmışsa da varsayılana dönülür (8 Aralık 2026)
  const kilit = kilitDurumuOku(localStorage, tarihtenBugun());
  const a = {
    ...okunan,
    deste: gecerliDeste(okunan.deste, kilit),
    masa: gecerliMasa(okunan.masa, kilit),
    on: gecerliOn(okunan.on, kilit),
    doku: gecerliDoku(okunan.doku, kilit),
    kazanma: gecerliHareket(okunan.kazanma, kilit),
  };
  dilSec(ilkDil(location.search, a.dil, navigator.language));
  desteSec(a.deste);
  onYuzSec(a.on, a.dortRenk);
  masaRengiSec(a.masa);
  masaDokusuSec(a.doku);
  kazanmaSec(a.kazanma);
  temaSec(a.tema);
  hareketSec(a.animasyon);
  yaziBoyuSec(a.yaziBoyu);
  sesAyarlariniVer(a);
  return a;
}

// Ekranlar arası geçiş (belge 2; yeni ekran düzeni, 30 Aralık 2026): açılış → ana ekran → Yeni oyun → masa (Spider ya da
// klasik solitaire). Ana ekrandan ayrıca Günlük, Deste, Albüm, Ayarlar ve (sürerken) kulüp etkinliği açılır. Masadan Mola →
// "Ana sayfa" ile ya da geri tuşuyla çıkılır; yarım el saklanır. Ayarlar ve Deste her ekranın üstüne açılır; kapanınca altta
// kalan ekran (masada Mola kâğıdı) olduğu gibi sürer.
export function Uygulama() {
  const [ayarlar, setAyarlar] = useState(ilkAyarlar);
  const [ayarAcik, setAyarAcik] = useState(false);
  const ayarDegistir = (yeni: Partial<OyuncuAyarlari>) => {
    const a = { ...ayarlar, ...yeni };
    if (yeni.dil) dilSec(yeni.dil); // bütün yazılar anında değişir
    if (yeni.deste) desteSec(yeni.deste); // kapalı kartların arka yüzü anında değişir
    if (yeni.masa) masaRengiSec(yeni.masa);
    if (yeni.doku) masaDokusuSec(yeni.doku);
    if (yeni.kazanma) kazanmaSec(yeni.kazanma);
    if (yeni.tema) temaSec(yeni.tema);
    if (yeni.on || yeni.dortRenk !== undefined) onYuzSec(a.on, a.dortRenk); // açık kartların ön yüzü anında değişir
    if (yeni.animasyon) hareketSec(yeni.animasyon);
    if (yeni.yaziBoyu) yaziBoyuSec(yeni.yaziBoyu);
    sesAyarlariniVer(a);
    ayarlariYaz(localStorage, a);
    setAyarlar(a);
  };
  const ayarAc = () => setAyarAcik(true);
  // Telefonun koyu modu değişince "Sistem" teması da değişir
  useEffect(() => {
    if (ayarlar.tema !== 'sistem' || typeof matchMedia !== 'function') return;
    const s = matchMedia('(prefers-color-scheme: dark)');
    const degisti = () => temaSec('sistem');
    s.addEventListener('change', degisti);
    return () => s.removeEventListener('change', degisti);
  }, [ayarlar.tema]);
  // Telefonun "hareketi azalt" ayarı değişince "Sistem" seçimi de değişir
  useEffect(() => {
    if (ayarlar.animasyon !== 'sistem' || typeof matchMedia !== 'function') return;
    const s = matchMedia('(prefers-reduced-motion: reduce)');
    const degisti = () => hareketSec('sistem');
    s.addEventListener('change', degisti);
    return () => s.removeEventListener('change', degisti);
  }, [ayarlar.animasyon]);
  // Deste (eski Özelleştirme; 1 Aralık 2026): ana ekrandan, Ayarlar'daki kapıdan ve masadaki Mola'dan; her ekranın üstüne koyu sayfa olarak açılır
  const [ozelAcik, setOzelAcik] = useState(false);
  const ozelAc = () => {
    setAyarAcik(false);
    setOzelAcik(true);
  };

  const [deneme] = useState(denemeOku);
  const [ekran, setEkran] = useState<Ekran>(deneme ? deneme.oyun : 'acilis');
  const [sekme, setSekme] = useState<Sekme>('ana');
  const [albumSekme, setAlbumSekme] = useState<AlbumSekmesi>('pullar');
  const [secim, setSecim] = useState<SonSecim>(() => {
    const s = sonSecimOku(localStorage);
    if (deneme?.oyun === 'spider') return { ...s, oyun: 'spider', renk: deneme.renk };
    if (deneme?.oyun === 'klasik') return { ...s, oyun: 'klasik', cekme: deneme.masa.cekme };
    return s;
  });
  const secimDegistir = (yeni: Partial<SonSecim>) => {
    const s = { ...secim, ...yeni };
    sonSecimYaz(localStorage, s);
    setSecim(s);
  };

  // Kaldığı yerden devam: saklanan yarım el masadan dönünce yeniden okunur (masa çıkarken yazar)
  const [yarimEl, setYarimEl] = useState<YarimEl | null>(() => yarimElOku(localStorage));
  useEffect(() => {
    if (ekran === 'sekmeler') setYarimEl(yarimElOku(localStorage));
  }, [ekran]);
  const [devam, setDevam] = useState<YarimEl | undefined>(undefined);
  const [elNo, setElNo] = useState(0); // her açılışta masa baştan kurulsun
  const [birakSoru, setBirakSoru] = useState(false);

  // Günlük mücadele (8. paket): masadaki el günlükse onun günü, oyunu ve zorluğu
  const [gunluk, setGunluk] = useState<GunlukEl | undefined>(() =>
    deneme && 'gunluk' in deneme ? { tarih: tarihtenBugun(), oyun: 'spider', zorluk: deneme.renk } : undefined,
  );
  const [gunlukSecim, setGunlukSecim] = useState<SonSecim>(() => sonSecimOku(localStorage, GUNLUK_SECIM_ANAHTARI));
  const gunlukSecimDegistir = (yeni: Partial<SonSecim>) => {
    const s = { ...gunlukSecim, ...yeni };
    sonSecimYaz(localStorage, s, GUNLUK_SECIM_ANAHTARI);
    setGunlukSecim(s);
  };
  // Takvim Ocak 2027'den başlar (8 Aralık 2026): bugün ondan önceyse 1 Ocak 2027 seçili, Ocak 2027 görünür
  const [seciliGun, setSeciliGun] = useState(() => takvimGunu(tarihtenBugun()));
  const ayi = (tarih: string) => {
    const { yil, ay } = tarihOku(takvimGunu(tarih));
    return { yil, ay };
  };
  const [gorulenAy, setGorulenAy] = useState(() => ayi(tarihtenBugun()));
  // Oyuna geri dönülünce ekran yenilenir (23 Aralık 2026): gece açık kalan oyun sabah hâlâ dünü "bugün" gösteriyor,
  // yeni gün takvimde kilitli duruyordu. Takvimde dünün "bugün"ü seçiliyse yeni güne geçilir.
  const [, yenile] = useState(0);
  const sonBugun = useRef(tarihtenBugun());
  useEffect(() => {
    const donuldu = () => {
      if (document.visibilityState === 'hidden') return;
      const dun = sonBugun.current;
      const bugun = tarihtenBugun();
      sonBugun.current = bugun;
      yenile((n) => n + 1); // etkinliğin kalan süresi de
      if (bugun === dun) return;
      setSeciliGun((g) => (g === takvimGunu(dun) ? takvimGunu(bugun) : g));
      setGorulenAy((a) => (a.yil === ayi(dun).yil && a.ay === ayi(dun).ay ? ayi(bugun) : a));
    };
    document.addEventListener('visibilitychange', donuldu);
    return () => document.removeEventListener('visibilitychange', donuldu);
  }, []);
  // Başka bir günlük yarım el varken yeni günlük el: önce eli bırakma sorusu (bekleyen el burada)
  const [gunlukBirak, setGunlukBirak] = useState<GunlukEl | null>(null);

  // Kulüp etkinliği (9. paket): masadaki el etkinlik eliyse etkinliğin ve karenin numarası. Etkinlik
  // ekranından geri dönülecek sekme. Başka bir karenin yarım eli varken yeni kare: önce eli bırakma sorusu.
  const [etkinlik, setEtkinlik] = useState<EtkinlikEli | undefined>(() => (deneme && 'etkinlik' in deneme ? deneme.etkinlik : undefined));
  const [etkinlikGeri, setEtkinlikGeri] = useState<Sekme>('ana');
  const [etkinlikBirak, setEtkinlikBirak] = useState<{ el: EtkinlikEli; kare: Kare } | null>(null);

  const anaEkranaDon = () => {
    setSekme('ana');
    setEkran('sekmeler');
  };
  const masayaGit = (oyun: 'spider' | 'klasik', d?: YarimEl, g?: GunlukEl, e?: EtkinlikEli) => {
    setDevam(d);
    setGunluk(g);
    setEtkinlik(e);
    setElNo((n) => n + 1);
    setEkran(oyun);
  };
  const devamEt = () => {
    const y = yarimElOku(localStorage);
    if (!y) return setYarimEl(null);
    secimDegistir(y.oyun === 'spider' ? { oyun: 'spider', renk: y.zorluk } : { oyun: 'klasik', cekme: y.zorluk });
    masayaGit(y.oyun, y);
  };
  // "Yeni oyun": Yeni oyun sayfasına gider; yarım el varken önce "Yeni el mi?" kâğıdı (belge 2)
  const yeniOyun = () => (yarimEl ? setBirakSoru(true) : setEkran('secim'));
  const eliBirak = () => {
    const y = yarimElOku(localStorage);
    if (y) {
      // Bırakılan el kaybedilmiş sayılır: o oyun ve zorluğun serisi biter (8.3)
      kayitYaz(localStorage, seriBitir(kayitOku(localStorage), puanAnahtari(y.oyun, y.zorluk)));
    }
    yarimElSil(localStorage);
    setYarimEl(null);
    setBirakSoru(false);
    setEkran('secim');
  };

  // Seçili oyundan yeni el (ana ekranda yarım el yokken büyük düğme; Yeni oyun sayfasındaki "Oyna")
  const oyna = () => masayaGit(secim.oyun);

  // Günlük el: o günün yarım eli varsa kaldığı yerden; başka bir günlük yarım el varsa önce soru
  const gunlukBaslat = (el: GunlukEl) => {
    setGunlukBirak(null);
    masayaGit(el.oyun, undefined, el);
  };
  const gunlukOyna = (el: GunlukEl) => {
    setSeciliGun(el.tarih);
    const y = gunlukYarimElOku(localStorage);
    if (y && ayniElMi(y, el)) return masayaGit(el.oyun, y.el, el);
    if (y) return setGunlukBirak(el);
    gunlukBaslat(el);
  };
  // Bırakılan günlük el kaybedilmiş sayılır: o oyun ve zorluğun serisi biter (8.3)
  const gunlukEliBirak = () => {
    const y = gunlukYarimElOku(localStorage);
    if (y) {
      kayitYaz(localStorage, seriBitir(kayitOku(localStorage), puanAnahtari(y.el.oyun, y.el.zorluk)));
    }
    gunlukYarimElSil(localStorage);
    if (gunlukBirak) gunlukBaslat(gunlukBirak);
  };
  const takvimeDon = () => {
    if (gunluk) {
      setSeciliGun(gunluk.tarih);
      setGorulenAy(ayi(gunluk.tarih));
    }
    setSekme('mucadeleler');
    setEkran('sekmeler');
  };

  // Etkinlik ekranı: ana ekrandaki ve Günlük'teki kutudan açılır; geri, açıldığı sekmeye döner
  const etkinlikAc = (geri: Sekme) => {
    setEtkinlikGeri(geri);
    setEkran('etkinlik');
  };
  const etkinlikBaslat = (el: EtkinlikEli, kare: Kare) => {
    setEtkinlikBirak(null);
    secimDegistirMasa(kare);
    masayaGit(kare.oyun, undefined, undefined, el);
  };
  // Masadaki oyun ve zorluk karenin kendisinden gelir (secim değişmez)
  const [etkinlikKare, setEtkinlikKare] = useState<Kare | null>(() =>
    deneme && 'etkinlik' in deneme ? { zorluk: 'kolay', oyun: 'spider', oyunZorluk: deneme.renk } : null,
  );
  const secimDegistirMasa = (k: Kare) => setEtkinlikKare(k);
  const etkinlikOyna = (el: EtkinlikEli, kare: Kare) => {
    const y = etkinlikYarimElOku(localStorage);
    if (y && ayniKareMi(y, el)) {
      secimDegistirMasa(kare);
      return masayaGit(kare.oyun, y.el, undefined, el);
    }
    if (y) return setEtkinlikBirak({ el, kare });
    etkinlikBaslat(el, kare);
  };
  // Bırakılan etkinlik eli kaybedilmiş sayılır: o oyun ve zorluğun serisi biter (8.3); kare kapalı kalır
  const etkinlikEliBirak = () => {
    const y = etkinlikYarimElOku(localStorage);
    if (y) kayitYaz(localStorage, seriBitir(kayitOku(localStorage), puanAnahtari(y.el.oyun, y.el.zorluk)));
    etkinlikYarimElSil(localStorage);
    if (etkinlikBirak) etkinlikBaslat(etkinlikBirak.el, etkinlikBirak.kare);
  };
  const etkinligeDon = () => setEkran('etkinlik');
  // Günlük sayfası: takvim bugün seçili açılır, el oradan oynanır (Kemal, 1 Aralık). Ana ekrandan ve Kazandın'dan.
  const gunlugeGit = () => {
    setSeciliGun(takvimGunu(tarihtenBugun()));
    setGorulenAy(ayi(tarihtenBugun()));
    setSekme('mucadeleler');
    setEkran('sekmeler');
  };
  const arkaKullan = (no: number) => ayarDegistir({ deste: `etkinlik-${no}` });

  const sekmeSec = (s: Sekme) => {
    setSekme(s);
    setEkran('sekmeler');
  };
  const masada = ekran === 'spider' || ekran === 'klasik';
  // Masa hata verirse (HataSiniri): bu elin kaydı (normal, günlük ya da etkinlik) varsa onu yeniden açar
  const kayittanAc = () => {
    const g = gunluk && gunlukYarimElOku(localStorage);
    const e = etkinlik && etkinlikYarimElOku(localStorage);
    const y = gunluk ? (g && ayniElMi(g, gunluk) ? g.el : null) : etkinlik ? (e && ayniKareMi(e, etkinlik) ? e.el : null) : yarimElOku(localStorage);
    return y && y.oyun === ekran ? () => masayaGit(y.oyun, y, gunluk, etkinlik) : null;
  };

  // Telefonun geri tuşu (Kemal, 8 Aralık 2026; src/ekranlar/geriTusu.ts): oyunun içinde bir önceki yere döner.
  // Önce üstte açık kâğıt ya da pencere kapanır (Ayarlar, Deste, Mola, sorular: her biri kendi geri işini taşır), sonra:
  // masadan ana ekrana (yarım el saklanır, "Devam et" çalışır), Yeni oyun'dan ve etkinlikten geldiği yere,
  // Günlük ve Albüm'den ana ekrana, ana ekrandan açılışa. Geri tuşu oyunu hiçbir zaman kendiliğinden
  // kapatmaz (Kemal, 8 Aralık 2026): açılışta "Çıkmak istiyor musun?" sorusu çıkar; yalnız "Evet" oyundan çıkar.
  const [cikisSoru, setCikisSoru] = useState(false);
  useGeriTusu(() => {
    if (ekran === 'acilis') return setCikisSoru(true);
    if (masada) return anaEkranaDon();
    if (ekran === 'secim') return sekmeSec('ana');
    if (ekran === 'etkinlik') return sekmeSec(etkinlikGeri);
    if (sekme !== 'ana') return sekmeSec('ana');
    setEkran('acilis');
  });

  return (
    <div className="cerceve">
      {ekran === 'acilis' && <Acilis basla={anaEkranaDon} />}
      {ekran === 'sekmeler' && sekme === 'ana' && (
        <AnaEkran
          secim={secim}
          yarimEl={yarimEl}
          devamEt={devamEt}
          oyna={oyna}
          yeniOyun={yeniOyun}
          gunluk={gunlugeGit}
          deste={ozelAc}
          album={() => {
            setAlbumSekme('pullar');
            sekmeSec('ben');
          }}
          ayarAc={ayarAc}
          etkinlik={() => etkinlikAc('ana')}
        />
      )}
      {ekran === 'sekmeler' && sekme === 'mucadeleler' && (
        <Mucadeleler
          gorulenAy={gorulenAy}
          ayDegistir={(a) => setGorulenAy(takvimAyi(a.yil, a.ay))}
          seciliGun={seciliGun}
          gunSec={setSeciliGun}
          secim={gunlukSecim}
          secimDegistir={gunlukSecimDegistir}
          oyna={gunlukOyna}
          etkinlikAc={() => etkinlikAc('mucadeleler')}
          geri={() => sekmeSec('ana')}
        />
      )}
      {ekran === 'sekmeler' && sekme === 'ben' && <Album sekme={albumSekme} sekmeSec={setAlbumSekme} geri={() => sekmeSec('ana')} />}
      {ekran === 'etkinlik' && (
        <EtkinlikEkrani geri={() => sekmeSec(etkinlikGeri)} oyna={etkinlikOyna} deste={ayarlar.deste} kullan={arkaKullan} />
      )}
      {ekran === 'secim' && (
        <YeniOyun secim={secim} sec={secimDegistir} oyna={oyna} geri={() => sekmeSec('ana')} />
      )}
      {masada && (
        <HataSiniri key={elNo} devam={kayittanAc} anaEkran={anaEkranaDon}>
          {ekran === 'spider' && (
            <Masa
              renk={etkinlik && etkinlikKare ? (etkinlikKare.oyunZorluk as SonSecim['renk']) : gunluk ? (gunluk.zorluk as SonSecim['renk']) : secim.renk}
              anaEkran={anaEkranaDon}
              oyunSecimi={etkinlik ? etkinligeDon : gunluk ? takvimeDon : () => setEkran('secim')}
              gunlukAc={gunlugeGit}
              gunluk={gunluk}
              etkinlik={etkinlik}
              arkaKullan={(no) => {
                arkaKullan(no);
                etkinligeDon();
              }}
              ayarlar={ayarlar}
              ayarAc={ayarAc}
              ustAcik={ayarAcik || ozelAcik}
              devam={devam?.oyun === 'spider' ? devam : undefined}
              baslangic={deneme?.oyun === 'spider' && elNo === 0 ? deneme.masa : undefined}
            />
          )}
          {ekran === 'klasik' && (
            <KlondikeMasa
              cekme={etkinlik && etkinlikKare ? (etkinlikKare.oyunZorluk as SonSecim['cekme']) : gunluk ? (gunluk.zorluk as SonSecim['cekme']) : secim.cekme}
              anaEkran={anaEkranaDon}
              oyunSecimi={etkinlik ? etkinligeDon : gunluk ? takvimeDon : () => setEkran('secim')}
              gunlukAc={gunlugeGit}
              gunluk={gunluk}
              etkinlik={etkinlik}
              arkaKullan={(no) => {
                arkaKullan(no);
                etkinligeDon();
              }}
              ayarlar={ayarlar}
              ayarAc={ayarAc}
              ustAcik={ayarAcik || ozelAcik}
              devam={devam?.oyun === 'klasik' ? devam : undefined}
              baslangic={deneme?.oyun === 'klasik' && elNo === 0 ? deneme.masa : undefined}
            />
          )}
        </HataSiniri>
      )}
      {birakSoru && <ElBirakmaSorusu evet={eliBirak} hayir={() => setBirakSoru(false)} />}
      {etkinlikBirak && <ElBirakmaSorusu evet={etkinlikEliBirak} hayir={() => setEtkinlikBirak(null)} />}
      {gunlukBirak && <ElBirakmaSorusu evet={gunlukEliBirak} hayir={() => setGunlukBirak(null)} />}
      {ayarAcik && <Ayarlar ayarlar={ayarlar} degistir={ayarDegistir} kapat={() => setAyarAcik(false)} ozelAc={ozelAc} />}
      {cikisSoru && (
        <CikisSorusu
          evet={() => {
            oyundanCik();
            setCikisSoru(false);
          }}
          hayir={() => setCikisSoru(false)}
        />
      )}
      {ozelAcik && <Ozellestirme ayarlar={ayarlar} degistir={ayarDegistir} kapat={() => setOzelAcik(false)} />}
    </div>
  );
}
