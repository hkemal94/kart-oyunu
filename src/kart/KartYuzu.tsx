import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { HAREKET } from './hareket';
import { m, type MetinAnahtari } from '../metinler';
import { etkinlikNo, VARSAYILAN_AYARLAR, type Deste, type KartOnu } from '../oyun/oyuncuAyarlari';
import { EtkinlikArkasi } from './etkinlikArkalari';
import { KIRMIZI_TAKIMLAR, kartSeti, type Kart, type Takim } from './kart';
import { gecisArkasi } from '../oyun/kartArkalari';
import { arkaAdresi } from './arkaCizimi';
import { resimliMi, simgeDizilimi, TAKIM_YOLU } from './kartOnu';

// Kod ile çizilen kart (yol haritası, 1. paket; belge 4.2). Ön yüz (8 Aralık 2026, Kemal: "iç yüzler çok zayıf"):
// köşede kalın değer ve dolgun takım simgesi; gövdede sayı kartlarında klasik simge dizilimi, asta tek büyük simge,
// J, Q, K'de takım renginde dolu pano ve iri harf (ad, kişi, logo yok). Arka yüz (8 Aralık 2026, Kemal: Sürek
// destesi kalktı): renk geçişli, kodla çizilen arkalar (src/oyun/kartArkalari.ts) ya da sade deste (düz kiremit).

// Seçili deste: açılışta Uygulama ayarlardan belirler; ayarlardan değişince desteSec çağrılır ve
// ekran yeniden çizilir (dil gibi; src/metinler).
let deste: Deste = VARSAYILAN_AYARLAR.deste;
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
  cevir?: boolean; // masada: kapalıyken açılan kart kendi ekseninde döner (aşağıda)
  // Masada üst üste binen açık kartların görünen şeridi (piksel). Verilirse gövdedeki simgeler bu şeridin altından
  // başlar; üstteki kart yalnız köşeyi gösterir, yarım simge görünmez (Spider'da şerit klasikten geniş).
  govdeUstu?: number;
}

// Kart açılışı (Kemal, 5 Aralık: "pat diye açılıyor, makul bir kart açılışı olsun"): masada kapalı kart
// açılınca (üstündeki kart kalkınca, desteden çekilince) kendi dikey ekseninde döner: ilk yarıda arka
// yüz yan döner, ikinci yarıda ön yüz gelir. Süre ayar dosyasında (hareket → acilis; onaylı 7 Aralık). Telefonda
// "hareketi azalt" açıksa dönmez, yalnız yumuşak geçişle belirir. Kart ilk çizildiğinde (dağıtım, kaldığı
// yerden devam) ve kapanırken (geri al) dönme yok.
type Evre = 'yok' | 'arka' | 'on' | 'soluk';
// Hareket azaltılsın mı: telefonun ayarı ya da Ayarlar → Animasyonları azalt (8 Aralık 2026); Uygulama html'e yazar
const hareketAz = () => typeof document !== 'undefined' && document.documentElement.dataset.hareket === 'az';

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

// Takım simgesi: 100 × 100 kutudaki çizim, (x, y) ortalı, boy kadar; hep dik (src/kart/kartOnu.ts)
function Simge({ takim, x, y, boy }: { takim: Takim; x: number; y: number; boy: number }) {
  const o = boy / 100;
  return <path d={TAKIM_YOLU[takim]} transform={`translate(${x - boy / 2} ${y - boy / 2}) scale(${o})`} />;
}

// Sayı kartında simge boyu: en büyük boy, ama hiçbir iki simge birbirine değmez (aralarında boyun en az %22'si
// boşluk). Değerse maçanın ve sineğin sapı komşu simgeye karışır (8 Aralık ön eleme).
function simgeBoyu(yerler: { x: number; y: number }[], enCok: number, govdeBoy: number, sutunArasi: number): number {
  let b = Math.min(enCok, govdeBoy);
  for (let i = 0; i < 40; i++) {
    const sigar = yerler.every((p, j) =>
      yerler.every((q, k) => {
        if (k <= j) return true;
        const dx = Math.abs(p.x - q.x) * sutunArasi;
        const dy = Math.abs(p.y - q.y) * (govdeBoy - b);
        return dx >= b * 1.22 || dy >= b * 1.22;
      }),
    );
    if (sigar) break;
    b *= 0.96;
  }
  return b;
}

// Kartın gövdesi (köşenin altı): sayı kartında klasik dizilim, asta tek büyük simge, resimli kartta dolu pano.
// Çok küçük kartta (Özelleştirme'deki minik masa) yalnız tek simge.
function Govde({ takim, deger, harf, en, boy, ust }: { takim: Takim; deger: number; harf: string; en: number; boy: number; ust: number }) {
  const alt = boy - en * 0.07;
  const govdeBoy = Math.max(1, alt - ust);
  const ortaX = en / 2;
  let ic: ReactNode;
  if (en < 30) {
    const b = Math.min(en * 0.6, govdeBoy * 0.85);
    ic = <Simge takim={takim} x={ortaX} y={ust + govdeBoy / 2} boy={b} />;
  } else if (deger === 1) {
    const b = Math.min(en * 0.5, govdeBoy * 0.75);
    ic = <Simge takim={takim} x={ortaX} y={ust + govdeBoy / 2} boy={b} />;
  } else if (resimliMi(deger)) {
    // Resimli kart: takım renginde dolu pano, içinde ince kâğıt çizgisi, iri harf, iki küçük simge
    const px = en * 0.12;
    const pw = en - 2 * px;
    const pay = en * 0.045;
    const sb = en * 0.12;
    // Alçak panoda (Spider'ın kısa gövdesi) küçük simgeler harfe değmesin diye çizilmez, harf büyür
    const kucukSimge = govdeBoy >= en * 0.62;
    const harfBoy = Math.min(pw * 0.7, govdeBoy * (kucukSimge ? 0.54 : 0.78));
    ic = (
      <>
        <rect x={px} y={ust} width={pw} height={govdeBoy} rx={en * 0.06} />
        <rect
          x={px + pay}
          y={ust + pay}
          width={pw - 2 * pay}
          height={govdeBoy - 2 * pay}
          rx={en * 0.035}
          fill="none"
          className="pano-cizgi"
          strokeWidth={Math.max(0.8, en * 0.018)}
        />
        <g className="pano-ic">
          {kucukSimge && (
            <>
              <Simge takim={takim} x={px + pay + sb * 0.75} y={ust + pay + sb * 0.75} boy={sb} />
              <Simge takim={takim} x={px + pw - pay - sb * 0.75} y={alt - pay - sb * 0.75} boy={sb} />
            </>
          )}
          <text x={ortaX} y={ust + govdeBoy / 2} fontSize={harfBoy} textAnchor="middle" dominantBaseline="central" className="pano-harf">
            {harf}
          </text>
        </g>
      </>
    );
  } else {
    const yerler = simgeDizilimi(deger);
    const sol = en * 0.27;
    const sag = en * 0.73;
    const b = simgeBoyu(yerler, en * (deger >= 9 ? 0.21 : 0.25), govdeBoy, sag - sol);
    ic = yerler.map((y, i) => (
      <Simge key={i} takim={takim} x={sol + y.x * (sag - sol)} y={ust + b / 2 + y.y * (govdeBoy - b)} boy={b} />
    ));
  }
  return (
    <svg className="govde" width={en} height={boy} viewBox={`0 0 ${en} ${boy}`} aria-hidden="true">
      {ic}
    </svg>
  );
}

export function KartYuzu({ kart, genislik, yukseklik = genislik * 1.42, stil, sinif: ekSinif, arka, on: onSecim, cevir = false, govdeUstu = 0 }: Ozellik) {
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
    const secili = arka ?? deste;
    // Kulüp etkinliğiyle açılan arka (1 Aralık 2026): görseli gelene kadar kodla çizilen yer tutucu
    const etkinlik = etkinlikNo(secili);
    if (etkinlik !== null) return <EtkinlikArkasi no={etkinlik} sinif={sinif} stil={kutu} />;
    // Renk geçişli arka; Spider'ın 2. setinde geçiş ters döner
    const gecis = gecisArkasi(secili);
    if (gecis) {
      const set = kartSeti(kart.id);
      return (
        <div
          className={`kart arka gecis set-${set} ${sinif ?? ''}`}
          style={{ ...kutu, backgroundImage: arkaAdresi(gecis, set === 2) }}
          aria-label={m('kart.kapali')}
        />
      );
    }
    return <div className={`kart arka ${sinif ?? ''}`} style={kutu} aria-label={m('kart.kapali')} />;
  }
  const kirmizi = KIRMIZI_TAKIMLAR.includes(kart.takim);
  const deger = degerYazisi(kart.deger);
  const cesit = onSecim ?? onYuz;
  const iri = iriKoseMi(cesit);
  const kose = genislik * KOSE_ORANI[iri ? 'iri' : 'sade'][deger.length > 1 ? 0 : 1];
  const ustPay = genislik * 0.04;
  const kenarPay = genislik * 0.06;
  const simgeBoy = kose * 0.78;
  const renk = dortRenkMi(cesit) ? `dort-renk takim-${kart.takim}` : kirmizi ? 'kirmizi' : 'siyah';
  return (
    <div
      className={`kart yuz ${renk} ${sinif ?? ''}`}
      style={kutu}
      aria-label={`${deger} ${m(`kart.takim.${kart.takim}` as MetinAnahtari)}`}
    >
      <Govde takim={kart.takim} deger={kart.deger} harf={deger} en={genislik} boy={yukseklik} ust={Math.max(ustPay + kose + genislik * 0.16, Math.min(govdeUstu + genislik * 0.03, yukseklik * 0.6))} />
      <div className="kose" style={{ fontSize: kose, padding: `${ustPay}px ${kenarPay}px`, gap: kose * 0.06 }}>
        <span className="kose-deger">{deger}</span>
        <svg className="kose-simge" width={simgeBoy} height={simgeBoy} viewBox="0 0 100 100" aria-hidden="true">
          <path d={TAKIM_YOLU[kart.takim]} />
        </svg>
      </div>
    </div>
  );
}
