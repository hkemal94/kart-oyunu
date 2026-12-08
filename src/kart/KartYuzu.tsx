import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { HAREKET } from './hareket';
import { m, type MetinAnahtari } from '../metinler';
import { etkinlikNo, VARSAYILAN_AYARLAR, type Deste, type KartOnu } from '../oyun/oyuncuAyarlari';
import { EtkinlikArkasi } from './etkinlikArkalari';
import { KIRMIZI_TAKIMLAR, kartSeti, type Kart, type Takim } from './kart';
import { gecisArkasi } from '../oyun/kartArkalari';
import { arkaAdresi } from './arkaCizimi';
import {
  AS_BOYU,
  DEGER_KUTUSU,
  DEGER_YOLU,
  GOVDE_PAYI,
  KART_EN,
  KOSE,
  RESIM,
  resimliMi,
  SIMGE_BOYU,
  SIMGE_KUTUSU,
  simgeDizilimi,
  SUTUN_ARASI,
  TAKIM_YOLU,
} from './kartOnu';

// Kod ile çizilen kart (yol haritası, 1. paket; belge 4.2). Ön yüz (Kemal, 8 Aralık 2026 soru turu: "çok kötüler"):
// Adrian Kennard'ın CC0 destesi (src/kart/kartOnu.ts, docs/lisanslar.md). Köşede Kennard'ın iri değeri ("Super index")
// ve altında takım simgesi, sağ altta ters kopyası; sayı kartlarında Kennard'ın simge dizilimi (simgeler hep dik).
// J, Q, K'nin resmi ve aslar GEÇİCİ: Ajan Kolu'nun özel çizimi gelene kadar Kennard'ın klasik resimleri.
// Zemin krem, kırmızılar koyu kiremit, siyahlar lacivert (stil.css). Arka yüz (8 Aralık 2026, Kemal: Sürek
// destesi kalktı): renk geçişli, kodla çizilen arkalar (src/oyun/kartArkalari.ts) ya da sade deste (düz kiremit).

// GEÇİCİ resimli kartlar (J, Q, K): Kennard'ın Goodall desenli resimleri, renkleri markaya çevrilmiş
// (src/assets/kennard/; araç dışında elle düzenlenmez). Ajan Kolu'nun çizimi gelince bu dosyalar değişir.
const RESIMLER = import.meta.glob<string>('../assets/kennard/*.svg', { eager: true, query: '?url', import: 'default' });
const TAKIM_HARFI: Record<Takim, string> = { maca: 'S', kupa: 'H', karo: 'D', sinek: 'C' };
const DEGER_HARFI: Record<number, string> = { 11: 'J', 12: 'Q', 13: 'K' };
const resimAdresi = (takim: Takim, deger: number) => RESIMLER[`../assets/kennard/${DEGER_HARFI[deger]}${TAKIM_HARFI[takim]}.svg`];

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
// Köşe Kennard'ın iri köşesinden ("Super index") de biraz büyük ve kalın: Spider'ın dar on sütununda (kart ~33 piksel)
// Kennard'ın kendi ölçüsü ince ve küçük kalıyordu. İri köşeli çeşitte ~%20 daha büyük (onaylı 7 Aralık).
const KOSE_BUYUT = 1.15;
const IRI_KOSE = 1.2;
// Köşedeki değerin çizgi kalınlığı (değer kutusunun binde biri). Kennard'ınki 80.
const DEGER_KALINLIK = 135;
// Sağ alttaki ters köşe yalnız geniş kartta (ana ekran gibi); masanın dar kartında gövdeye biner, kalabalık eder
const TERS_KOSE_EN_AZ = 60;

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

// Takım simgesi: Kennard'ın simge kutusu (x, y) ortalı, boy kadar; hep dik (src/kart/kartOnu.ts)
function Simge({ takim, x, y, boy }: { takim: Takim; x: number; y: number; boy: number }) {
  return <path d={TAKIM_YOLU[takim]} transform={`translate(${x} ${y}) scale(${boy / SIMGE_KUTUSU})`} />;
}

// Köşedeki değer: Kennard'ın çizgi harfleri, (x, y) ortalı, boy kadar
function Deger({ deger, x, y, boy }: { deger: number; x: number; y: number; boy: number }) {
  return (
    <path
      d={DEGER_YOLU[deger]}
      transform={`translate(${x} ${y}) scale(${boy / DEGER_KUTUSU})`}
      className="kose-deger"
      fill="none"
      strokeWidth={DEGER_KALINLIK}
      strokeLinecap="square"
      strokeMiterlimit={1.5}
    />
  );
}

// Sayı kartında simge boyu: en çok Kennard'ın boyu; gövde kısalınca (Spider'ın üst üste binen kartı) küçülür, ama
// hiçbir iki simge birbirine değmez (simgenin kendisi kutusunun %83'ü; aralarında ince boşluk kalır).
function simgeBoyu(yerler: { x: number; y: number }[], enCok: number, govdeBoy: number, sutunArasi: number): number {
  let b = Math.min(enCok, govdeBoy);
  for (let i = 0; i < 40; i++) {
    const sigar = yerler.every((p, j) =>
      yerler.every((q, k) => {
        if (k <= j) return true;
        const dx = Math.abs(p.x - q.x) * sutunArasi;
        const dy = Math.abs(p.y - q.y) * (govdeBoy - b);
        return dx >= b * 0.98 || dy >= b * 0.98;
      }),
    );
    if (sigar) break;
    b *= 0.96;
  }
  return b;
}

// Kartın gövdesi (köşenin altı, ust ile alt arası): sayı kartında Kennard'ın dizilimi, asta tek simge.
// Çok küçük kartta (Özelleştirme'deki minik masa) yalnız tek simge. Resimli kartın resmi ayrı (img).
function govdeSimgeleri(takim: Takim, deger: number, en: number, ust: number, alt: number, koseSag: number): ReactNode {
  const o = en / KART_EN;
  const govdeBoy = Math.max(1, alt - ust);
  const ortaX = en / 2;
  if (en < 30) {
    const b = Math.min(en * 0.7, govdeBoy * 0.95);
    return <Simge takim={takim} x={ortaX} y={ust + govdeBoy / 2} boy={b} />;
  }
  if (deger === 1) {
    // GEÇİCİ as (Kennard'ın klasik ası): Ajan Kolu'nun çizimi gelince değişir
    const b = Math.min(AS_BOYU[takim] * o, govdeBoy, en * 0.7);
    return <Simge takim={takim} x={ortaX} y={ust + govdeBoy / 2} boy={b} />;
  }
  if (resimliMi(deger)) return null;
  const yerler = simgeDizilimi(deger);
  // Simgeler köşenin sağında ve ters köşenin solunda kalır: sığmazsa sütun arası ve simge birlikte küçülür
  const serbest = en - 2 * (koseSag + en * 0.02);
  const f = Math.min(1, serbest / ((SUTUN_ARASI + SIMGE_BOYU * 0.84) * o));
  const sutun = SUTUN_ARASI * o * f;
  const sol = ortaX - sutun / 2;
  const b = simgeBoyu(yerler, SIMGE_BOYU * o * f, govdeBoy, sutun);
  return yerler.map((y, i) => (
    <Simge key={i} takim={takim} x={sol + y.x * sutun} y={ust + b / 2 + y.y * (govdeBoy - b)} boy={b} />
  ));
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
  const k = KOSE_BUYUT * (iriKoseMi(cesit) ? IRI_KOSE : 1);
  const o = genislik / KART_EN;
  const renk = dortRenkMi(cesit) ? `dort-renk takim-${kart.takim}` : kirmizi ? 'kirmizi' : 'siyah';
  // Köşe (Kennard'ın iri köşesi): değer, altında takım simgesi; iri çeşitte ikisi de büyür, sol üstten aynı payla
  const degerBoy = KOSE.degerBoy * o * k;
  const degerY = KOSE.degerUst * o + degerBoy / 2;
  // Değerin genişliği kutusunun ~%55'i; sol payı Kennard'daki gibi kalsın diye büyüyünce ortası sağa kayar
  const koseX = (KOSE.degerX - KOSE.degerBoy * 0.275) * o + degerBoy * 0.275;
  const simgeBoy = KOSE.simgeBoy * o * k;
  const simgeY = KOSE.degerUst * o + degerBoy + KOSE.simgeArasi * o + simgeBoy / 2;
  // Köşenin sağ kenarı: değerin (çizgi payıyla) ya da simgenin (şekil kutusunun ~%84'ü) geniş olanı
  const koseSag = koseX + Math.max(degerBoy * (0.285 + DEGER_KALINLIK / DEGER_KUTUSU / 2), simgeBoy * 0.42);
  const kose = (
    <>
      <Deger deger={kart.deger} x={koseX} y={degerY} boy={degerBoy} />
      <Simge takim={kart.takim} x={koseX} y={simgeY} boy={simgeBoy} />
    </>
  );
  // Gövde: Kennard'daki yeri; masada üst üste binen kartta simgeler görünen şeridin altından başlar (yarım simge
  // görünmez). Resimli kartın resmi yerinde kalır (köşenin yanında, değmez); şeritte resmin üstü görünür.
  const resimli = resimliMi(kart.deger) && genislik >= 30;
  const pay = GOVDE_PAYI * o;
  const govdeUst = Math.max(pay, Math.min(govdeUstu + genislik * 0.03, yukseklik * 0.6));
  const govdeAlt = yukseklik - pay;
  const resimUst = ((KART_EN * 1.4 - RESIM.boy) / 2) * o;
  const resimEn = Math.min(RESIM.en * o, genislik - 2 * koseSag);
  return (
    <div
      className={`kart yuz ${renk} ${sinif ?? ''}`}
      style={kutu}
      aria-label={`${deger} ${m(`kart.takim.${kart.takim}` as MetinAnahtari)}`}
    >
      {resimli && (
        // GEÇİCİ resim (Kennard); Ajan Kolu'nun çizimi gelince değişir
        <img
          className="resim"
          src={resimAdresi(kart.takim, kart.deger)}
          alt=""
          draggable={false}
          style={{ left: (genislik - resimEn) / 2, top: resimUst, width: resimEn, height: Math.max(1, yukseklik - 2 * resimUst) }}
        />
      )}
      <svg className="govde" width={genislik} height={yukseklik} viewBox={`0 0 ${genislik} ${yukseklik}`} aria-hidden="true">
        {govdeSimgeleri(kart.takim, kart.deger, genislik, govdeUst, govdeAlt, koseSag)}
        {kose}
        {genislik >= TERS_KOSE_EN_AZ && <g transform={`rotate(180 ${genislik / 2} ${yukseklik / 2})`}>{kose}</g>}
      </svg>
    </div>
  );
}
