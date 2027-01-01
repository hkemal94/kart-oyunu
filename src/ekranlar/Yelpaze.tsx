import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { KartYuzu } from '../kart/KartYuzu';
import type { Kart } from '../kart/kart';

// Kart dizilişi (Kemal, 30 Aralık 2026): sahnelerin büyük resmi ayrı bir görsel değil; oyunun kendi kartlarıyla (KartYuzu,
// oyundaki arkalar) kodla kurulur. Diziliş bir listedir: her kartın yeri (kart eninin katı olarak, alanın ortasına göre),
// açısı ve açık ya da kapalı oluşu. Aynı bileşen öbür sahnelerin dizilişlerini de kurar (yeni liste yazmak yeter).
// Kart eni alanın enine ve boyuna göre hesaplanır; büyük boyda da nettir (kartlar çizgiyle çizilir).
// Kart her yerde masada oynanan kartın aynısıdır (Kemal, 30 Aralık 2026): diziliş kartın tarzını, rengini ya da arkasını
// seçemez; oyuncunun Deste'de seçtiği ön yüz ve arka kullanılır. Tek sabit: tanıtım yerlerinde kart hep kırmızı ve siyahtır;
// oyuncu "Dört renkli"yi açmışsa yalnız masadaki kartlar dört renkli olur (Kemal, 30 Aralık 2026). Bu kural yalnız burada
// zorlanır (dortRenk={false}); ekranlar ayrıca yazmaz. testler/kartRengi.test.ts denetler.

export interface DizilisKarti {
  kart: Pick<Kart, 'takim' | 'deger' | 'acik'>;
  x: number; // kartın ortasının alanın ortasına yatay uzaklığı (kart eninin katı)
  y: number; // kartın ortasının alanın ortasına dikey uzaklığı (kart eninin katı)
  aci: number; // derece; saat yönünde artı
}

export interface Dizilis {
  kartlar: DizilisKarti[]; // sırayla çizilir: sonraki öncekinin üstünde
}

const ac = (takim: Kart['takim'], deger: number) => ({ takim, deger, acik: true });

// Ana ekran: altta bir kart arkası, üstünde beş açık kartlık yelpaze; soldan sağa hafif döner (örnek: gönderi görseli 2).
export const ANA_YELPAZE: Dizilis = {
  kartlar: [
    { kart: { takim: 'maca', deger: 1, acik: false }, x: -1.36, y: 0.2, aci: -26 },
    { kart: ac('karo', 9), x: -0.92, y: 0.07, aci: -17 },
    { kart: ac('sinek', 11), x: -0.42, y: -0.06, aci: -9 },
    { kart: ac('maca', 12), x: 0.1, y: -0.12, aci: -2 },
    { kart: ac('kupa', 13), x: 0.6, y: -0.08, aci: 5 },
    { kart: ac('maca', 1), x: 1.12, y: 0.04, aci: 13 },
  ],
};

// Açılış: sol üstte bir kart arkası, sağa doğru basamak basamak inen dört açık kart, önde büyükçe duran as (örnek: gönderi görseli 3).
export const ACILIS_YELPAZE: Dizilis = {
  kartlar: [
    { kart: { takim: 'maca', deger: 1, acik: false }, x: -0.72, y: -0.56, aci: -14 },
    { kart: ac('sinek', 8), x: -0.3, y: -0.36, aci: -6 },
    { kart: ac('karo', 13), x: 0.1, y: -0.2, aci: -2 },
    { kart: ac('sinek', 12), x: 0.52, y: -0.06, aci: 4 },
    { kart: ac('kupa', 11), x: 0.94, y: 0.14, aci: 10 },
    { kart: ac('kupa', 1), x: -0.78, y: 0.6, aci: -8 },
  ],
};

// Kazandın: solda iki kart arkası, sağa doğru inen papaz, kız, vale, onlu ve önde as (örnek: gönderi görseli 1).
export const KAZANDIN_YELPAZE: Dizilis = {
  kartlar: [
    { kart: { takim: 'maca', deger: 1, acik: false }, x: -1.08, y: -0.42, aci: -12 },
    { kart: { takim: 'maca', deger: 1, acik: false }, x: -0.78, y: -0.36, aci: -7 },
    { kart: ac('maca', 13), x: 0.02, y: -0.5, aci: 3 },
    { kart: ac('kupa', 12), x: 0.36, y: -0.34, aci: 4 },
    { kart: ac('maca', 11), x: 0.7, y: -0.16, aci: 5 },
    { kart: ac('kupa', 10), x: 1.04, y: 0.06, aci: 6 },
    { kart: ac('karo', 1), x: -0.72, y: 0.58, aci: -9 },
  ],
};

// Dizilişin gerçek sınır kutusu (kart eninin katı), dönmüş kartların köşeleri dahil. Kart eni alana bundan sığdırılır ve diziliş
// kutunun ortasına oturur: hiçbir kart alanın, dolayısıyla ekranın kenar payının dışına çıkmaz (Kemal, 30 Aralık 2026: kenar payı).
// Dar ekranda diziliş değişmez, yalnız küçülür.
const KART_BOY = 1.42;
function sinir(d: Dizilis) {
  let sol = Infinity, sag = -Infinity, ust = Infinity, alt = -Infinity;
  for (const c of d.kartlar) {
    const r = (c.aci * Math.PI) / 180;
    const yariEn = (Math.abs(Math.cos(r)) + Math.abs(Math.sin(r)) * KART_BOY) / 2;
    const yariBoy = (Math.abs(Math.sin(r)) + Math.abs(Math.cos(r)) * KART_BOY) / 2;
    sol = Math.min(sol, c.x - yariEn);
    sag = Math.max(sag, c.x + yariEn);
    ust = Math.min(ust, c.y - yariBoy);
    alt = Math.max(alt, c.y + yariBoy);
  }
  return { sol, sag, ust, alt };
}

export function Yelpaze({ dizilis, sinif = '', enCokKart = 150, acilan = false }: { dizilis: Dizilis; sinif?: string; enCokKart?: number; acilan?: boolean }) {
  const alan = useRef<HTMLDivElement>(null);
  const [kartEn, setKartEn] = useState(0);
  const k = sinir(dizilis);
  useLayoutEffect(() => {
    const a = alan.current;
    if (!a) return;
    const olc = () => setKartEn(Math.max(0, Math.floor(Math.min(a.clientWidth / (k.sag - k.sol), a.clientHeight / (k.alt - k.ust), enCokKart))));
    olc();
    const g = new ResizeObserver(olc);
    g.observe(a);
    return () => g.disconnect();
  }, [dizilis, enCokKart]);
  const kartBoy = kartEn * KART_BOY;
  return (
    <div ref={alan} className={`yelpaze-alani ${acilan ? 'acilan' : ''} ${sinif}`} aria-hidden="true">
      {kartEn > 0 &&
        dizilis.kartlar.map((d, i) => (
          <KartYuzu
            key={i}
            kart={d.kart}
            genislik={kartEn}
            dortRenk={false}
            stil={{
              position: 'absolute',
              left: `calc(50% + ${(d.x - (k.sol + k.sag) / 2) * kartEn - kartEn / 2}px)`,
              top: `calc(50% + ${(d.y - (k.ust + k.alt) / 2) * kartEn - kartBoy / 2}px)`,
              transform: `rotate(${d.aci}deg)`,
              // Açılışta kart ortadan yerine gelir (stil.css → yelpaze-acil)
              ...({
                '--sira': i,
                '--aci': `${d.aci}deg`,
                '--kx': `${-(d.x - (k.sol + k.sag) / 2) * kartEn}px`,
                '--ky': `${-(d.y - (k.ust + k.alt) / 2) * kartEn}px`,
              } as CSSProperties),
            }}
          />
        ))}
    </div>
  );
}
