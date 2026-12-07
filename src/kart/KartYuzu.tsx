import { useEffect, useState, type CSSProperties } from 'react';
import { HAREKET } from './hareket';
import { m, type MetinAnahtari } from '../metinler';
import { etkinlikNo, type Deste, type KartOnu } from '../oyun/oyuncuAyarlari';
import { EtkinlikArkasi } from './etkinlikArkalari';
import { KIRMIZI_TAKIMLAR, TAKIM_SIMGESI, kartSeti, type Kart } from './kart';
import { surekArkaAdresi } from './surekArkalari';
import { ikinciRenk, VARSAYILAN_DESEN, VARSAYILAN_RENK, type SurekDesen, type SurekRenk } from '../oyun/surekDesenleri';

// Kod ile çizilen yer tutucu kart (yol haritası, 1. paket; belge 4.2 sade deste).
// Köşede büyük değer ve takım simgesi; kırmızı ve siyah. Sade destenin arka yüzü düz renk.
// Sürek Kulübü destesinin arka yüzü görsel (yol haritası 14; Kemal, 24 Kasım: "iki desteyi
// otomatik ata, farklı renklerde aynı desende olsun"): 1. set lacivert-kiremit, 2. set
// ege-kırmızı. Ön yüz şimdilik iki destede de sade. Görseller gelince yalnız bu dosya değişir.

// Sürek destesinin deseni ve rengi (5 Aralık; Özelleştirme → Kartın arkası): 1. set seçilen renk, 2. set aynı
// desenin eş rengi (src/oyun/surekDesenleri.ts → ikinciRenk). Açılışta ve seçim değişince ayarlanır.
let surek: { desen: SurekDesen; renk: SurekRenk } = { desen: VARSAYILAN_DESEN, renk: VARSAYILAN_RENK };
export function surekSec(desen: SurekDesen, renk: SurekRenk): void {
  surek = { desen, renk };
}

// Seçili deste: açılışta Uygulama ayarlardan belirler; ayarlardan değişince desteSec çağrılır ve
// ekran yeniden çizilir (dil gibi; src/metinler).
let deste: Deste = 'surek';
export function desteSec(yeni: Deste): void {
  deste = yeni;
}

// Seçili ön yüz (5 Aralık; Özelleştirme → Kartın önü): desteSec gibi açılışta ve seçim değişince ayarlanır.
// Dört renkli çeşitte her takımın kendi rengi var (stil.css → .kart.dort-renk); iri köşeli çeşitte köşedeki
// değer ve simge büyür, ortadaki simge biraz küçülür.
let onYuz: KartOnu = 'sade';
export function onYuzSec(yeni: KartOnu): void {
  onYuz = yeni;
}
const dortRenkMi = (o: KartOnu) => o === 'dortRenk' || o === 'dortRenkIri';
const iriKoseMi = (o: KartOnu) => o === 'iriKose' || o === 'dortRenkIri';
// Köşe yazısının kart enine oranı: [iki haneli değer (10), tek haneli]. İri köşede ~%20 büyük (onaylı 7 Aralık).
const KOSE_ORANI = { sade: [0.34, 0.4], iri: [0.41, 0.48] } as const;

export function degerYazisi(deger: number): string {
  if (deger === 1 || deger > 10) return m(`kart.deger.${deger}` as MetinAnahtari);
  return String(deger);
}

interface Ozellik {
  kart: Pick<Kart, 'takim' | 'deger' | 'acik'> & { id?: string }; // kimlik: kartın seti (arka yüzü)
  genislik: number;
  yukseklik?: number; // verilmezse standart oran (Spider masasında uzun ekranda kart biraz uzar)
  stil?: CSSProperties;
  sinif?: string;
  arka?: Deste; // verilirse arka yüz seçili desteden değil bundan (Özelleştirme önizlemesi)
  on?: KartOnu; // verilirse ön yüz seçili çeşitten değil bundan (Özelleştirme önizlemesi)
  surekSecimi?: { desen: SurekDesen; renk: SurekRenk }; // verilirse Sürek arkası bundan (Özelleştirme önizlemesi)
  cevir?: boolean; // masada: kapalıyken açılan kart kendi ekseninde döner (aşağıda)
}

// Kart açılışı (Kemal, 5 Aralık: "pat diye açılıyor, makul bir kart açılışı olsun"): masada kapalı kart
// açılınca (üstündeki kart kalkınca, desteden çekilince) kendi dikey ekseninde döner: ilk yarıda arka
// yüz yan döner, ikinci yarıda ön yüz gelir. Süre ayar dosyasında (hareket → acilis; onaylı 7 Aralık). Telefonda
// "hareketi azalt" açıksa dönmez, yalnız yumuşak geçişle belirir. Kart ilk çizildiğinde (dağıtım, kaldığı
// yerden devam) ve kapanırken (geri al) dönme yok.
type Evre = 'yok' | 'arka' | 'on' | 'soluk';
const hareketAz = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function useCevirme(acik: boolean, cevir: boolean): Evre {
  const [onceki, setOnceki] = useState(acik);
  const [evre, setEvre] = useState<Evre>('yok');
  if (onceki !== acik) {
    // Önceki çizime göre değişti: açıldıysa dönme başlar, kapandıysa hemen kapalı
    setOnceki(acik);
    setEvre(acik && cevir && HAREKET.acilis > 0 ? (hareketAz() ? 'soluk' : 'arka') : 'yok');
  }
  useEffect(() => {
    if (evre === 'yok') return;
    const sure = evre === 'soluk' ? HAREKET.acilis : HAREKET.acilis / 2;
    const z = setTimeout(() => setEvre(evre === 'arka' ? 'on' : 'yok'), sure);
    return () => clearTimeout(z);
  }, [evre]);
  return evre;
}

export function KartYuzu({ kart, genislik, yukseklik = genislik * 1.42, stil, sinif: ekSinif, arka, on: onSecim, surekSecimi, cevir = false }: Ozellik) {
  const evre = useCevirme(kart.acik, cevir);
  const kutu: CSSProperties = {
    width: genislik,
    height: yukseklik,
    borderRadius: Math.max(3, genislik * 0.1),
    ...(evre === 'yok' ? {} : { '--cevir': `${evre === 'soluk' ? HAREKET.acilis : HAREKET.acilis / 2}ms` }),
    ...stil,
  } as CSSProperties;
  const sinif = evre === 'yok' ? ekSinif : `${ekSinif ?? ''} cevir-${evre}`;
  if (!kart.acik || evre === 'arka') {
    // Kulüp etkinliğiyle açılan arka (1 Aralık 2026): görseli gelene kadar kodla çizilen yer tutucu
    const etkinlik = etkinlikNo(arka ?? deste);
    if (etkinlik !== null) return <EtkinlikArkasi no={etkinlik} sinif={sinif} stil={kutu} />;
    if ((arka ?? deste) === 'surek') {
      const set = kartSeti(kart.id);
      const sk = surekSecimi ?? surek;
      const adres = surekArkaAdresi(sk.desen, set === 1 ? sk.renk : ikinciRenk(sk.desen, sk.renk));
      return (
        <div
          className={`kart arka surek set-${set} ${sinif ?? ''}`}
          style={{ ...kutu, backgroundImage: `url(${adres})` }}
          aria-label={m('kart.kapali')}
        />
      );
    }
    return <div className={`kart arka ${sinif ?? ''}`} style={kutu} aria-label={m('kart.kapali')} />;
  }
  const kirmizi = KIRMIZI_TAKIMLAR.includes(kart.takim);
  const simge = TAKIM_SIMGESI[kart.takim];
  const deger = degerYazisi(kart.deger);
  const cesit = onSecim ?? onYuz;
  const iri = iriKoseMi(cesit);
  const kose = genislik * KOSE_ORANI[iri ? 'iri' : 'sade'][deger.length > 1 ? 0 : 1];
  const renk = dortRenkMi(cesit) ? `dort-renk takim-${kart.takim}` : kirmizi ? 'kirmizi' : 'siyah';
  return (
    <div
      className={`kart yuz ${renk} ${sinif ?? ''}`}
      style={kutu}
      aria-label={`${deger} ${m(`kart.takim.${kart.takim}` as MetinAnahtari)}`}
    >
      <div className="kose" style={{ fontSize: kose, padding: `${genislik * 0.04}px ${genislik * 0.06}px` }}>
        <span className="kose-deger">{deger}</span>
        <span className="kose-simge" style={{ fontSize: kose * 0.85 }}>
          {simge}
        </span>
      </div>
      <div className="orta-simge" style={{ fontSize: genislik * (iri ? 0.52 : 0.62) }}>
        {simge}
      </div>
    </div>
  );
}
