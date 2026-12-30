import { useEffect, useRef, useState } from 'react';
import { Pul } from '../pul/Pul';
import { useGeriTusu } from './geriTusu';
import { BuyukDugme, Sayfa } from './kaliplar';
import { ayAnahtari } from '../pul/seri';
import { acilisKurulumu } from '../pul/acilis';
import { m, seciliDil, type MetinAnahtari } from '../metinler';
import { YildizSimgesi } from './masaOrtak';
import { EtkinlikKarti } from './Etkinlik';
import {
  aydakiYildizlar,
  ayinGunSayisi,
  ayTamamMi,
  ayniElMi,
  baslamadanOnceMi,
  gosterilenSecim,
  gunDurumu,
  GUNLUK_ILK_GUN,
  gunlukOku,
  gunlukYaz,
  gunlukYarimElOku,
  oncekiAy,
  oncekiAyaGidilirMi,
  sonrakiAy,
  takvimHucreleri,
  takvimSonAyi,
  oynanabilirMi,
  PUL_ILK_YIL,
  pulAyiMi,
  pulAylari,
  tarihOku,
  tarihtenBugun,
  tarihYaz,
  yildizEkle,
  yildizVarMi,
  type GunlukEl,
} from '../oyun/gunluk';
import { odulVer } from '../oyun/odul';
import type { SonSecim } from '../oyun/sonSecim';
import { denemeAcikMi } from '../oyun/deneme';
import { ceyrekTamamMi, pulDurumu, type PulDurumu } from '../pul/seri';
import { KoleksiyonSayfasi, type PulYazilari } from '../pul/KoleksiyonSayfasi';

// Günlük mücadele ekranları (yol haritası 8; belge 8.1; Kemal, 15 Kasım). Kurallar
// src/oyun/gunluk.ts'te. Burada: tarih yazısı, kazanınca yıldız, Günlük sayfasındaki takvim
// ve Albüm → Pullar (pullar src/pul'da, oyundan bağımsız). Ay ve gün adları metin dosyasından,
// dile göre. Yıldız kodla çizilir; örnek oyunun kupası ve görseli kopyalanmaz.

const ayAdi = (ay: number) => m(`ay.${ay}` as MetinAnahtari);

// Portekizcede ay adı cümle içinde küçük, başlıkta büyük harfle başlar; Türkçe ve İngilizcede hep büyüktür.
const buyukHarfle = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// "15 Kasım 2026" / "November 15, 2026" / "15 de novembro de 2026"; Portekizcede ayın ilk günü "1º"
export function tarihYazisi(tarih: string, kisa = false): string {
  const { yil, ay, gun: sayi } = tarihOku(tarih);
  const gun = sayi === 1 && seciliDil() === 'pt' ? '1º' : sayi;
  return kisa ? m('tarih.kisa', gun, ayAdi(ay)) : m('tarih.uzun', gun, ayAdi(ay), yil);
}

// Günlük el kazanılınca o güne yıldız konur (bir el bir kez). Oyun sonu kutusu için tarih,
// ayın tamamlanıp tamamlanmadığı (ayın pulu) ve çeyreğin tamamlanıp tamamlanmadığı (büyük pul) döner.
export interface GunlukSonucu {
  tarih: string;
  yildizli: boolean; // günün yıldızı gerçekten yazıldı (telefonun saati geri alındıysa yazılmaz; 24 Aralık 2026)
  ayTamam: boolean;
  ceyrekTamam: boolean;
  odul: number; // iki cebe de eklenen hak; yalnız bu kazançla ilk kez olanlar için
}

export function useGunlukYildiz(gunluk: GunlukEl | undefined, kazandi: boolean) {
  const [sonuc, setSonuc] = useState<GunlukSonucu | null>(null);
  const yazildi = useRef(false);
  useEffect(() => {
    if (!gunluk) return;
    if (!kazandi) {
      // Yeni el (aynı günün eli baştan): bir sonraki kazanç yeniden sayılır
      yazildi.current = false;
      setSonuc(null);
      return;
    }
    if (yazildi.current) return;
    yazildi.current = true;
    const s = yildizEkle(gunlukOku(localStorage), gunluk.tarih, tarihtenBugun(), denemeAcikMi(localStorage));
    if (s.yeniYildiz) gunlukYaz(localStorage, s.kayit);
    // 2026'nın ayları pul getirmez (pullar Ocak 2027 ile başlar; Kemal, 7 Aralık 2026)
    const pulAyi = s.ayTamam && pulAyiMi(gunluk.tarih.slice(0, 7));
    const ceyrekTamam = pulAyi && ceyrekTamamMi(pulAylari(s.kayit), gunluk.tarih.slice(0, 7));
    const odul = odulVer(localStorage, [...(s.yeniYildiz ? ['gun' as const] : []), ...(pulAyi ? ['ay' as const] : [])]);
    const yildizli = yildizVarMi(gunlukOku(localStorage), gunluk.tarih);
    setSonuc({ tarih: tarihYazisi(gunluk.tarih, true), yildizli, ayTamam: pulAyi, ceyrekTamam, odul });
  }, [kazandi]);
  return sonuc;
}

const ZORLUKLAR: Record<GunlukEl['oyun'], number[]> = { spider: [1, 2, 4], klasik: [1, 3] };
export const zorlukSec = (s: SonSecim) => (s.oyun === 'spider' ? s.renk : s.cekme);

// ---------------------------------------------------------------------------------------------
// Günlük sayfası (Kemal, 30 Aralık 2026: koyu Sayfa; eski Mücadeleler sekmesi): üstte ayın pulu (ay tamamlanmadıysa soluk; Kemal, 1 Aralık 2026) ve
// iki yanında aylar arası oklar; altında ayın adı ve yıldız sayısı, Pazartesi'den başlayan takvim.
// Günler köşeli hücre: kazanılan gün krem zeminde kiremit yıldız, bugün kiremit dolu, geçmiş
// gün krem rakam, gelecek gün soluk. Altta seçili günün oyunu ve zorluğu tek satır (dokununca
// seçenekler açılır) ve kulüp etkinliği kutusu (9. paket). Günün elini açan büyük düğme sayfanın altında hep görünür.

interface TakvimOzellik {
  gorulenAy: { yil: number; ay: number };
  ayDegistir: (a: { yil: number; ay: number }) => void;
  seciliGun: string;
  gunSec: (tarih: string) => void;
  secim: SonSecim; // günlük mücadelenin son oyun ve zorluk seçimi
  secimDegistir: (s: Partial<SonSecim>) => void;
  oyna: (el: GunlukEl) => void;
  etkinlikAc: () => void; // kulüp etkinliği ekranı (9. paket)
  geri: () => void; // ana ekrana
}

export function Mucadeleler({ gorulenAy, ayDegistir, seciliGun, gunSec, secim: sonSecim, secimDegistir, oyna, etkinlikAc, geri }: TakvimOzellik) {
  const bugun = tarihtenBugun();
  const kayit = gunlukOku(localStorage);
  const yarim = gunlukYarimElOku(localStorage);
  const { yil, ay } = gorulenAy;
  // Oyun Ocak 2027 ile başlar (Kemal, 8 Aralık 2026): ondan önce takvim Ocak 2027'yi "yakında" gösterir.
  // Deneme anahtarı açıkken 2027'nin günleri oynanır (src/oyun/gunluk.ts).
  const deneme = denemeAcikMi(localStorage);
  const yakinda = baslamadanOnceMi(bugun) && !deneme;
  const son = takvimSonAyi(bugun, deneme);
  const sonAyda = yil > son.yil || (yil === son.yil && ay >= son.ay);
  const ilkAyda = !oncekiAyaGidilirMi(yil, ay); // Ocak 2027'den geriye gidilmez
  const durum = gunDurumu(seciliGun, bugun);
  const seciliKilitli = !oynanabilirMi(seciliGun, bugun, deneme);
  // Günün yarım eli varsa onun oyunu ve zorluğu seçili gelir; oyuncu başkasını seçerse o gün için onunki geçerli
  const [elleSecilen, setElleSecilen] = useState<string | null>(null);
  const secim = gosterilenSecim(sonSecim, yarim, seciliGun, elleSecilen === seciliGun);
  const sec = (yeni: Partial<SonSecim>) => {
    setElleSecilen(seciliGun);
    secimDegistir({ ...secim, ...yeni });
  };
  const zorluk = zorlukSec(secim);
  const el: GunlukEl = { tarih: seciliGun, oyun: secim.oyun, zorluk };
  const devamMi = !!yarim && ayniElMi(yarim, el);
  const kazanildi = yildizVarMi(kayit, seciliGun);
  const [secimAcik, setSecimAcik] = useState(false);
  useGeriTusu(() => setSecimAcik(false), secimAcik); // geri tuşu açık oyun seçimini kapatır (8 Aralık 2026)
  const ayTamam = ayTamamMi(kayit, yil, ay);
  // Pullar Ocak 2027 ile başlar (Kemal, 7 Aralık 2026): 2026'nın aylarında takvimin üstündeki pul kilitli
  // ve boş çerçevedir; ay tamamlansa da pul gelmez.
  const pulVar = yil >= PUL_ILK_YIL;
  const pulDurum: PulDurumu = !pulVar ? 'gelecek' : ayTamam ? 'kazanildi' : 'eksik';
  acilisKurulumu(pulAylari(kayit)); // pulun açılışı yalnız bundan sonra kazanılan pulda (acilis.ts)

  const zorlukDegistir = (z: number) =>
    sec(secim.oyun === 'spider' ? { renk: z as SonSecim['renk'] } : { cekme: z as SonSecim['cekme'] });

  // Sayfanın altında hep görünen büyük düğme: seçili günün eli. Gün oynanamıyorsa (1 Ocak 2027'den önce "Yakında", gelmemiş
  // gün "Kilitli") soluk durur, basılmaz.
  const altDugme = seciliKilitli ? (
    <button type="button" className="dugme ana genis buyuk-dugme gunluk-oyna soluk" disabled>
      <span className="buyuk-dugme-ust">{yakinda ? tarihYazisi(GUNLUK_ILK_GUN) : tarihYazisi(seciliGun)}</span>
      <span className="buyuk-dugme-alt">{yakinda ? m('gunluk.yakinda') : m('ozel.kilitli')}</span>
    </button>
  ) : (
    <BuyukDugme
      ust={`${m(secim.oyun === 'spider' ? 'secim.spider' : 'secim.klasik')} · ${m(secim.oyun === 'spider' ? 'secim.renk' : 'secim.cekme', zorluk)}`}
      alt={m(devamMi ? 'gunluk.devam' : kazanildi ? 'gunluk.yenidenOyna' : 'gunluk.oyna')}
      onClick={() => oyna(el)}
      sinif="gunluk-oyna"
    />
  );

  return (
    <Sayfa baslik={m('ana.gunlukKisa')} geri={geri} sinif="mucadeleler" alt={altDugme}>
      <section className="takvim">
        <header className="takvim-ust">
          <button
            className="takvim-ok"
            onClick={() => !ilkAyda && ayDegistir(oncekiAy(yil, ay))}
            disabled={ilkAyda}
            aria-label={m('gunluk.oncekiAy')}
          >
            <svg className="simge" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3.5 5.5 8 10 12.5" />
            </svg>
          </button>
          <div className={`takvim-pul ${pulDurum}`}>
            <Pul
              key={ayAnahtari(yil, ay)}
              anahtar={ayAnahtari(yil, ay)}
              durum={pulDurum}
              onizleme
              acilabilir
              etiket={m('pul.ayEtiketi', ayAdi(ay), yil, durumYazisi(pulDurum))}
            />
          </div>
          <button
            className="takvim-ok"
            onClick={() => ayDegistir(sonrakiAy(yil, ay))}
            disabled={sonAyda}
            aria-label={m('gunluk.sonrakiAy')}
          >
            <svg className="simge" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 3.5 10.5 8 6 12.5" />
            </svg>
          </button>
        </header>
        <div className="takvim-baslik">
          <strong>
            {m('takvim.ay', buyukHarfle(ayAdi(ay)), yil)}
            {yakinda && <small className="rozet-yakinda">{m('gunluk.yakinda')}</small>}
          </strong>
          <span>
            <YildizSimgesi />
            {m('gunluk.yildizSayisi', aydakiYildizlar(kayit, yil, ay), ayinGunSayisi(yil, ay))}
          </span>
        </div>

        <div className="takvim-izgara" role="grid">
          {[1, 2, 3, 4, 5, 6, 7].map((g) => (
            <span key={`g${g}`} className="takvim-gun-adi">
              {m(`gunKisa.${g}` as MetinAnahtari)}
            </span>
          ))}
          {takvimHucreleri(yil, ay).map((gun, i) => {
            if (gun === null) return <span key={`b${i}`} className="takvim-bos" />;
            const tarih = tarihYaz(yil, ay, gun);
            const d = gunDurumu(tarih, bugun);
            const kilitli = !oynanabilirMi(tarih, bugun, deneme);
            const yildiz = yildizVarMi(kayit, tarih);
            const sinif = ['takvim-gun', d === 'gelecek' && !kilitli ? 'gecmis' : d, kilitli ? 'gelecek' : '', yildiz ? 'yildizli' : '', tarih === seciliGun ? 'secili' : '', yarim?.tarih === tarih ? 'yarim' : '']
              .filter(Boolean)
              .join(' ');
            return (
              <button
                key={tarih}
                className={sinif}
                disabled={kilitli}
                onClick={() => {
                  setElleSecilen(null);
                  gunSec(tarih);
                }}
                aria-label={tarihYazisi(tarih)}
                aria-pressed={tarih === seciliGun}
              >
                {yildiz ? <YildizSimgesi /> : <span>{gun}</span>}
              </button>
            );
          })}
        </div>
        {ayTamam && (
          <p className="takvim-odul">
            {m('gunluk.ayTamam')}
            {pulVar && <> · {m('gunluk.ayinPulu')}</>}
            {pulVar && ceyrekTamamMi(pulAylari(kayit), tarihYaz(yil, ay, 1).slice(0, 7)) && (
              <>
                <br />
                {m('gunluk.buyukPul')}
              </>
            )}
          </p>
        )}
      </section>

      <section className="gunluk-secim">
        <header className="gunluk-secim-ust">
          <strong>{tarihYazisi(seciliGun)}</strong>
          {durum === 'bugun' && <small className="rozet-acik">{m('gunluk.bugun')}</small>}
          {kazanildi && (
            <small className="rozet-acik">
              <YildizSimgesi />
              {m('gunluk.kazanildi')}
            </small>
          )}
          {!kazanildi && yarim?.tarih === seciliGun && <small className="rozet-acik">{m('gunluk.yarim')}</small>}
        </header>
        {seciliKilitli ? (
          <p className="gunluk-kilitli">
            {yakinda ? m('gunluk.yakindaNot', tarihYazisi(GUNLUK_ILK_GUN)) : m('gunluk.kilitli')}
          </p>
        ) : (
          <>
            <button
              className={`gunluk-secim-satiri ${secimAcik ? 'acik' : ''}`}
              onClick={() => setSecimAcik(!secimAcik)}
              aria-expanded={secimAcik}
            >
              <span>
                {m(secim.oyun === 'spider' ? 'secim.spider' : 'secim.klasik')} ·{' '}
                {m(secim.oyun === 'spider' ? 'secim.renk' : 'secim.cekme', zorluk)}
              </span>
              <svg className="simge" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.5 6 8 10.5 12.5 6" />
              </svg>
            </button>
            {secimAcik && (
              <>
                <div className="secenekler">
                  {(['spider', 'klasik'] as const).map((o) => (
                    <button key={o} className={o === secim.oyun ? 'secili' : ''} onClick={() => sec({ oyun: o })}>
                      {m(o === 'spider' ? 'secim.spider' : 'secim.klasik')}
                    </button>
                  ))}
                </div>
                <div className="secenekler">
                  {ZORLUKLAR[secim.oyun].map((z) => (
                    <button
                      key={z}
                      className={z === zorluk ? 'secili' : ''}
                      onClick={() => {
                        zorlukDegistir(z);
                        setSecimAcik(false);
                      }}
                    >
                      {m(secim.oyun === 'spider' ? 'secim.renk' : 'secim.cekme', z)}
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </section>

      <EtkinlikKarti ac={etkinlikAc} sinif="gunluk-etkinlik" />
    </Sayfa>
  );
}

// ---------------------------------------------------------------------------------------------
// Albüm → Pullar (Kemal, 15 Kasım akşam; aylık rozetin yerine). Pullar ortak pul
// klasöründen (src/pul); bu oyuna özgü tek girdi kazanılan aylar: bütün günleri yıldızlanan aylar.
// Ayrı bir kayıt yok: eski aylık rozetler de bu listeden geldiği için hiçbiri kaybolmaz.
// Koleksiyon Ocak 2027'den başlar (Kemal, 7 Aralık 2026); takvim Ocak 2026'ya kadar geri gider ama 2026 ayları pul getirmez.

const durumYazisi = (d: PulDurumu) => m(d === 'kazanildi' ? 'pul.kazanildi' : d === 'eksik' ? 'pul.eksik' : 'pul.gelecek');
const ceyrekYazisi = (yil: number, ilk: number, son: number) => m('pul.ceyrek', ayAdi(ilk), ayAdi(son), yil);

function pulYazilari(): PulYazilari {
  return {
    yil: (yil) => m('pul.yil', yil),
    ceyrek: (yil, ilk, son) => buyukHarfle(ceyrekYazisi(yil, ilk, son)),
    ayEtiketi: (yil, ay, d) => m('pul.ayEtiketi', ayAdi(ay), yil, durumYazisi(d)),
    buyukEtiketi: (yil, c, d) => m('pul.buyukEtiketi', ceyrekYazisi(yil, c * 3 - 2, c * 3), durumYazisi(d)),
    ayAdi: (ay) => buyukHarfle(ayAdi(ay)),
    ilerleme: (a, b) => m('gunluk.yildizSayisi', a, b),
    sayac: (a, b) => m('pul.sayac', a, b),
    bos: m('pul.bos'),
    not: m('pul.not'),
  };
}

// Süren ayın ilerlemesi: bu ay kaç gün yıldızlandı (pulun altındaki çizgi; Kemal, 1 Aralık 2026)
function pulGirdisi() {
  const kayit = gunlukOku(localStorage);
  const bugun = tarihtenBugun();
  const { yil, ay } = tarihOku(bugun);
  acilisKurulumu(pulAylari(kayit));
  return {
    kazanilanAylar: pulAylari(kayit),
    ilerleme: { ay: ayAnahtari(yil, ay), yapilan: aydakiYildizlar(kayit, yil, ay), toplam: ayinGunSayisi(yil, ay) },
    bugun,
    ilkYil: PUL_ILK_YIL,
    yazilar: pulYazilari(),
  };
}

// Albüm'ün sağ üstündeki sayı: kazanılan ay pulu / koleksiyonda görünen ay pulu
export function pulSayisi() {
  const g = pulGirdisi();
  const k = pulDurumu(g.kazanilanAylar, g.bugun, g.ilkYil);
  return { var: k.ayPulu, toplam: k.yillar.reduce((n, y) => n + y.ceyrekler.reduce((c, q) => c + q.aylar.length, 0), 0) };
}

export const PulKoleksiyonu = () => <KoleksiyonSayfasi {...pulGirdisi()} />;
