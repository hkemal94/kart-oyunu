import { TAKIM_YOLU, SIMGE_KUTUSU, type TakimAdi } from './kartOnu';

// "Düz çizim" tarzının resimli kartları (Kemal, 8 Aralık 2026: "sade, düz renkli, sevimli kral, kız ve vale"; ajansın
// kendi çizimi, docs/lisanslar.md). Basit geometrik şekiller, marka renkleri: lacivert, kiremit, krem, bal; yüz beyaz.
// Giysi takımın rengini alır (currentColor: kırmızı, lacivert ya da dört renkte takımın rengi), göğüste bal renginde
// takım simgesi. Yazı ve ad yok. Çizim 100 × 112 kutuda (omuzdan yukarı portre; masadaki kısa kartta da büyük
// görünsün); KartYuzu kartın gövdesine sığdırır.

const LACIVERT = '#0E1C4F';
const KIREMIT = '#F26B6F';
const KREM = '#F3EFE8';
const BAL = '#E8B44A';
const BEYAZ = '#FFFFFF';

export const DUZ_KUTU = { x: 0, y: 27, en: 100, boy: 112 };

const cizgi = { stroke: LACIVERT, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

// Ortak parçalar: arka pano, giysi, göğüsteki simge, yüz
function Govde({ takim }: { takim: TakimAdi }) {
  return (
    <>
      <rect x="3" y="29" width="94" height="108" rx="12" fill={KREM} />
      <path d="M18 137 L24 104 Q50 88 76 104 L82 137 Z" fill="currentColor" />
      <path d={TAKIM_YOLU[takim]} transform={`translate(50 120) scale(${18 / SIMGE_KUTUSU})`} fill={BAL} />
    </>
  );
}
function Gozler({ y }: { y: number }) {
  return (
    <>
      <circle cx="44" cy={y} r="2" fill={LACIVERT} />
      <circle cx="56" cy={y} r="2" fill={LACIVERT} />
    </>
  );
}
const Yanaklar = ({ y }: { y: number }) => (
  <>
    <circle cx="39.5" cy={y} r="3" fill={KIREMIT} opacity="0.45" />
    <circle cx="60.5" cy={y} r="3" fill={KIREMIT} opacity="0.45" />
  </>
);

// Kral: üç uçlu taç, dolgun sakal
function Kral({ takim }: { takim: TakimAdi }) {
  return (
    <>
      <Govde takim={takim} />
      <circle cx="50" cy="72" r="17" fill={BEYAZ} {...cizgi} />
      <path d="M33 74 Q33 98 50 99 Q67 98 67 74 Q60 84 50 84 Q40 84 33 74 Z" fill={LACIVERT} />
      <path d="M45 87 Q50 90 55 87" fill="none" stroke={BEYAZ} strokeWidth="2" strokeLinecap="round" />
      <Gozler y={69} />
      <path d="M33 58 L33 38 L42 47 L50 33 L58 47 L67 38 L67 58 Z" fill={BAL} {...cizgi} />
      <circle cx="50" cy="51" r="2.6" fill="currentColor" />
    </>
  );
}

// Kız: omuza inen saç, küçük taç, al yanaklar, bal renginde kolye (lacivert giyside saçtan ayrılsın)
function Kiz({ takim }: { takim: TakimAdi }) {
  return (
    <>
      <Govde takim={takim} />
      <path d="M29 100 Q26 54 50 52 Q74 54 71 100 Q62 94 60 84 L40 84 Q38 94 29 100 Z" fill={LACIVERT} />
      <path d="M39 95 Q50 104 61 95" fill="none" stroke={BAL} strokeWidth="3" strokeLinecap="round" />
      <circle cx="50" cy="72" r="16" fill={BEYAZ} {...cizgi} />
      <path d="M34 68 Q38 55 50 56 Q46 62 34 68 Z" fill={LACIVERT} />
      <path d="M66 68 Q62 55 50 56 Q54 62 66 68 Z" fill={LACIVERT} />
      <Gozler y={72} />
      <Yanaklar y={78} />
      <path d="M46 80 Q50 83 54 80" fill="none" {...cizgi} />
      <path d="M38 54 L41 44 L46 50 L50 41 L54 50 L59 44 L62 54 Z" fill={BAL} {...cizgi} />
    </>
  );
}

// Vale: tüylü bere, beyaz yaka
function Vale({ takim }: { takim: TakimAdi }) {
  return (
    <>
      <Govde takim={takim} />
      <path d="M42 92 L50 102 L58 92 Z" fill={BEYAZ} {...cizgi} />
      <circle cx="50" cy="74" r="16" fill={BEYAZ} {...cizgi} />
      <Gozler y={74} />
      <Yanaklar y={80} />
      <path d="M45 82 Q50 86 55 82" fill="none" {...cizgi} />
      <path d="M64 56 Q74 38 84 40 Q78 50 68 60 Z" fill={BAL} {...cizgi} />
      <path d="M31 64 Q30 46 50 45 Q70 46 69 64 Z" fill="currentColor" {...cizgi} />
      <rect x="31" y="60" width="38" height="5" rx="2.5" fill={BAL} {...cizgi} />
    </>
  );
}

// Kartın gövdesine yerleşen çizim: (x, y) sol üst, en × boy kutusuna oranı korunarak sığar
export function DuzKarakter({ takim, deger, x, y, en, boy }: { takim: TakimAdi; deger: number; x: number; y: number; en: number; boy: number }) {
  const Cizim = deger === 13 ? Kral : deger === 12 ? Kiz : Vale;
  return (
    <svg x={x} y={y} width={en} height={boy} viewBox={`${DUZ_KUTU.x} ${DUZ_KUTU.y} ${DUZ_KUTU.en} ${DUZ_KUTU.boy}`} preserveAspectRatio="xMidYMid meet" className="duz-karakter">
      <Cizim takim={takim} />
    </svg>
  );
}
