import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { HAREKET } from './hareket';
import { m, type MetinAnahtari } from '../metinler';
import { etkinlikNo, VARSAYILAN_AYARLAR, type Deste, type KartOnu } from '../oyun/oyuncuAyarlari';
import { EtkinlikArkasi } from './etkinlikArkalari';
import { KIRMIZI_TAKIMLAR, kartSeti, type Kart, type Takim } from './kart';
import { gecisArkasi } from '../oyun/kartArkalari';
import { arkaAdresi } from './arkaCizimi';
import { DEGER_KUTUSU, DEGER_YOLU, TIKNAZ_DEGER_YOLU, resimliMi, SIMGE_KUTUSU, simgeDizilimi, TAKIM_YOLU } from './kartOnu';
import { DuzKarakter } from './duzKarakterler';

// Kod ile çizilen kart (yol haritası, 1. paket; belge 4.2). Ön yüz (Kemal, 8 Aralık 2026: dört tarz, Özelleştirme →
// Kartın önü): hepsi beyaz zeminde, hafif gölgeli; köşede iri değer ve hemen yanında takım simgesi (yalnız sol üstte;
// Spider'ın dar kartında da okunur). Değer çizgileri ve takım simgeleri Adrian Kennard'ın CC0 destesinden
// (src/kart/kartOnu.ts, docs/lisanslar.md). Tarzlar:
// - İri ve sade (varsayılan): köşe en büyük, gövdede tek büyük simge; J, Q, K'de de resim yok.
// - Tıknaz (1 Ocak 2027): İri ve sade gibi, sayı ve simgeler daha geniş.
// - Klasik resimli: sayı kartlarında simge dizilimi, J, Q, K'de Kennard'ın resimleri (src/assets/kennard/).
// - Düz çizim: sayı kartları klasik gibi, J, Q, K ajansın kendi çizdiği düz renkli karakterler (duzKarakterler.tsx).
// Asta her tarzda tek büyük simge. Kırmızı canlı, beyazda 5,1:1; maça ve sinek gerçek siyah (--on-siyah, stil.css; Kemal, 30 Aralık 2026). Dört renkli seçenek her
// tarzın üstüne açılır. Arka yüz (8 Aralık 2026, Kemal: Sürek destesi kalktı): renk geçişli, kodla çizilen arkalar
// (src/oyun/kartArkalari.ts) ya da sade deste (düz kiremit).

// Klasik resimli tarzın J, Q, K'si: Kennard'ın Goodall desenli resimleri, renkleri markaya çevrilmiş
// (src/assets/kennard/; elle düzenlenmez).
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

// Seçili ön yüz (Özelleştirme → Kartın önü): desteSec gibi açılışta ve seçim değişince ayarlanır.
let onYuz: KartOnu = VARSAYILAN_AYARLAR.on;
let dortRenk = VARSAYILAN_AYARLAR.dortRenk;
export function onYuzSec(yeni: KartOnu, dortRenkli: boolean = dortRenk): void {
  onYuz = yeni;
  dortRenk = dortRenkli;
}

// Ölçüler kartın eninin oranı (kart en : boy = 1 : 1,42). Köşe: değerin boyu ve yanındaki simgenin kutusu.
// İri ve sade en büyük köşe; Spider'ın 10 sütununda (kart ~35 piksel) değer ~17 piksel.
const KOSE_ORAN: Record<KartOnu, { deger: number; simge: number }> = {
  iri: { deger: 0.48, simge: 0.4 },
  tiknaz: { deger: 0.48, simge: 0.4 },
  klasik: { deger: 0.38, simge: 0.32 },
  duz: { deger: 0.38, simge: 0.32 },
};
const KENAR = 0.06; // köşenin kart kenarına uzaklığı
// Köşedeki değerin çizgi kalınlığı (değer kutusunun binde biri). Kennard'ınki 80; küçük kartta kalın olan okunur.
const DEGER_KALINLIK = 140;
// Tıknaz (Kemal, 1 Ocak 2027: "sayı ve logoları çok ince uzun", "başka bir kart önü olarak koy"): İri ve sade'nin aynısı,
// ama köşedeki değer ve takım simgeleri aynı boyda daha geniş, çizgi biraz daha kalın. Öbür kart önleri değişmez.
interface Bicim {
  degerEn: number;
  simgeEn: number;
  kalinlik: number;
  solPay: number; // köşenin soldan ek payı (kart eninin oranı)
  ara: number; // değer ile simge arası (kart eninin oranı)
}
const ESAS_BICIM: Bicim = { degerEn: 1, simgeEn: 1, kalinlik: DEGER_KALINLIK, solPay: 0, ara: 0.02 };
const TIKNAZ_BICIM: Bicim = { degerEn: 1.24, simgeEn: 1.16, kalinlik: 150, solPay: 0.015, ara: 0.045 };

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
  on?: KartOnu; // verilirse ön yüz seçili tarzdan değil bundan (Özelleştirme önizlemesi)
  dortRenk?: boolean; // verilirse dört renk seçimi ayardan değil bundan (Özelleştirme önizlemesi)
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
// 1 Ocak 2027 (Kemal: "biter bitmez küt diye açılmasını sevmiyorum"): kart önce kısa bir an bekler (hareket → acilisBekleme),
// üstünden kalkan kart uzaklaşınca hafifçe kalkarak döner.
type Evre = 'yok' | 'bekle' | 'arka' | 'on' | 'soluk';
// Hareket azaltılsın mı: telefonun ayarı ya da Ayarlar → Animasyonları azalt (8 Aralık 2026); Uygulama html'e yazar
const hareketAz = () => typeof document !== 'undefined' && document.documentElement.dataset.hareket === 'az';

function useCevirme(acik: boolean, cevir: boolean): Evre {
  const [onceki, setOnceki] = useState(acik);
  const [evre, setEvre] = useState<Evre>('yok');
  if (onceki !== acik) {
    // Önceki çizime göre değişti: açıldıysa dönme başlar, kapandıysa hemen kapalı
    setOnceki(acik);
    setEvre(acik && cevir && HAREKET.acilis > 0 ? (hareketAz() ? 'soluk' : 'bekle') : 'yok');
  }
  useEffect(() => {
    if (evre === 'yok') return;
    const sure = evre === 'bekle' ? HAREKET.acilisBekleme : evre === 'soluk' ? HAREKET.acilis : HAREKET.acilis / 2;
    const z = setTimeout(() => setEvre(evre === 'bekle' ? 'arka' : evre === 'arka' ? 'on' : 'yok'), sure);
    return () => clearTimeout(z);
  }, [evre]);
  return evre;
}

// Takım simgesi: Kennard'ın simge kutusu (x, y) ortalı, boy kadar; hep dik (src/kart/kartOnu.ts)
function Simge({ takim, x, y, boy, en = 1 }: { takim: Takim; x: number; y: number; boy: number; en?: number }) {
  return <path d={TAKIM_YOLU[takim]} transform={`translate(${x} ${y}) scale(${(boy / SIMGE_KUTUSU) * en} ${boy / SIMGE_KUTUSU})`} />;
}

// Köşedeki değer: Kennard'ın çizgi harfleri, (x, y) ortalı, boy kadar
function Deger({ deger, x, y, boy, bicim }: { deger: number; x: number; y: number; boy: number; bicim: Bicim }) {
  return (
    <path
      d={(bicim === TIKNAZ_BICIM && TIKNAZ_DEGER_YOLU[deger]) || DEGER_YOLU[deger]}
      transform={`translate(${x} ${y}) scale(${(boy / DEGER_KUTUSU) * bicim.degerEn} ${boy / DEGER_KUTUSU})`}
      className="kose-deger"
      fill="none"
      strokeWidth={bicim.kalinlik}
      strokeLinecap="square"
      strokeMiterlimit={1.5}
    />
  );
}

// Değerin çizgi payıyla yarı genişliği (değer kutusunun oranı): 10 iki işaret, öbürleri tek
const degerYariEn = (deger: number, b: Bicim) => ((deger === 10 ? 0.26 : 0.27) + b.kalinlik / DEGER_KUTUSU / 2) * b.degerEn;

// Sayı kartında simge boyu: en çok verilen boy; gövde kısalınca (Spider'ın üst üste binen kartı) küçülür, ama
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

// Tek büyük simge (İri ve sade, as, minik kart): gövdenin ortasında, enin %62'sine kadar
function tekSimge(takim: Takim, en: number, ust: number, alt: number, simgeEn: number): ReactNode {
  const govdeBoy = Math.max(1, alt - ust);
  const b = Math.min(en * 0.62, govdeBoy * 0.86);
  return <Simge takim={takim} x={en / 2} y={ust + govdeBoy / 2} boy={b} en={simgeEn} />;
}

// Gövde (köşenin altı, ust ile alt arası)
function govde(cesit: KartOnu, takim: Takim, deger: number, en: number, ust: number, alt: number): ReactNode {
  const simgeEn = cesit === 'tiknaz' ? TIKNAZ_BICIM.simgeEn : 1;
  if (en < 30 || cesit === 'iri' || cesit === 'tiknaz' || deger === 1) return tekSimge(takim, en, ust, alt, simgeEn);
  const govdeBoy = Math.max(1, alt - ust);
  if (resimliMi(deger)) {
    // Resim gövdeye sığar; çok kısa gövdede (üst üste binen kart) çizilmez, yalnız köşe görünür
    if (govdeBoy < en * 0.5) return null;
    const resimEn = en * 0.8;
    const x = (en - resimEn) / 2;
    if (cesit === 'duz') return <DuzKarakter takim={takim} deger={deger} x={x} y={ust} en={resimEn} boy={govdeBoy} />;
    return <image href={resimAdresi(takim, deger)} x={x} y={ust} width={resimEn} height={govdeBoy} preserveAspectRatio="xMidYMid meet" />;
  }
  // Sayı kartı: Kennard'ın dizilimi, iki sütun kartın %24'ü ve %76'sında
  const yerler = simgeDizilimi(deger);
  const sutun = en * 0.52;
  const sol = (en - sutun) / 2;
  const b = simgeBoyu(yerler, en * 0.22, govdeBoy, sutun);
  return yerler.map((y, i) => <Simge key={i} takim={takim} x={sol + y.x * sutun} y={ust + b / 2 + y.y * (govdeBoy - b)} boy={b} />);
}

export function KartYuzu({ kart, genislik, yukseklik = genislik * 1.42, stil, sinif: ekSinif, arka, on: onSecim, dortRenk: dortSecim, cevir = false, govdeUstu = 0 }: Ozellik) {
  const evre = useCevirme(kart.acik, cevir);
  const kutu: CSSProperties = {
    width: genislik,
    height: yukseklik,
    borderRadius: Math.max(3, genislik * 0.1),
    ...(evre === 'yok' ? {} : { '--cevir': `${evre === 'soluk' ? HAREKET.acilis : HAREKET.acilis / 2}ms` }),
    ...stil,
  } as CSSProperties;
  const sinif = evre === 'yok' || evre === 'bekle' ? ekSinif : `${ekSinif ?? ''} cevir-${evre}`;
  if (!kart.acik || evre === 'bekle' || evre === 'arka') {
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
  const dort = dortSecim ?? dortRenk;
  const renk = dort ? `dort-renk takim-${kart.takim}` : kirmizi ? 'kirmizi' : 'siyah';
  // Köşe: sol üstte değer, hemen sağında takım simgesi; ikisi aynı hizada ortalı
  const olcu = KOSE_ORAN[cesit] ?? KOSE_ORAN.iri;
  const bicim = cesit === 'tiknaz' ? TIKNAZ_BICIM : ESAS_BICIM;
  const kenar = genislik * KENAR;
  const degerBoy = genislik * olcu.deger;
  const degerX = kenar + genislik * bicim.solPay + 1 + degerBoy * degerYariEn(kart.deger, bicim);
  const degerY = kenar * 0.8 + 1 + degerBoy / 2;
  const simgeBoy = genislik * olcu.simge;
  const simgeX = degerX + degerBoy * degerYariEn(kart.deger, bicim) + genislik * bicim.ara + simgeBoy * (bicim === TIKNAZ_BICIM ? 0.3 * bicim.simgeEn : 0.42);
  const koseAlt = degerY + degerBoy / 2 + Math.max(kenar * 0.8, degerBoy * bicim.kalinlik / DEGER_KUTUSU);
  // Gövde köşenin altından başlar; masada üst üste binen kartta görünen şeridin de altından (yarım simge görünmez)
  const govdeUst = Math.max(koseAlt, Math.min(govdeUstu + genislik * 0.03, yukseklik * 0.6));
  const govdeAlt = yukseklik - kenar;
  return (
    <div
      className={`kart yuz ${renk} ${sinif ?? ''}`}
      style={kutu}
      aria-label={`${deger} ${m(`kart.takim.${kart.takim}` as MetinAnahtari)}`}
    >
      <svg className="govde" width={genislik} height={yukseklik} viewBox={`0 0 ${genislik} ${yukseklik}`} aria-hidden="true">
        {govde(cesit, kart.takim, kart.deger, genislik, govdeUst, govdeAlt)}
        <Deger deger={kart.deger} x={degerX} y={degerY} boy={degerBoy} bicim={bicim} />
        <Simge takim={kart.takim} x={simgeX} y={degerY} boy={simgeBoy} en={bicim.simgeEn} />
      </svg>
    </div>
  );
}
