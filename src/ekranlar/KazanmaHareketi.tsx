import { useEffect, useState, type CSSProperties } from 'react';
import { m } from '../metinler';
import { KartYuzu } from '../kart/KartYuzu';
import { HAREKET } from '../kart/hareket';
import { TAKIM_SIMGESI, type Takim } from '../kart/kart';
import type { KazanmaHareketi } from '../oyun/oyuncuAyarlari';
import { hareketAzMi } from './masaOrtak';

// Kazanma hareketi (Kemal, 5 Aralık): el kazanılınca oyun sonu kutusundan önce masanın ortasında kısa, sakin
// bir hareket. Konfeti, parlama, ses yok. Üç çeşit (Özelleştirme → Kazanınca):
// - yelpaze: dört papaz üst üste gelir, yelpaze olup açılır, sonra kapanıp söner (varsayılan, açık)
// - akis: sekiz kart aşağıdan sırayla ortadaki desteye akar, deste söner (kulüp etkinliğiyle açılır)
// - damga: yazısız bir pul damgası masaya bir kez iner, sonra solar (büyük pulla açılır; pul ödülü değil)
// - yok: hareket oynamaz, oyun sonu hemen gelir.
// Süre ayar dosyasında (hareket → kazanma; onaylı 7 Aralık). Telefonda "hareketi azalt" açıksa hiç oynamaz. Masaya
// dokununca hareket hemen biter. Kartlar ve damga kodla çizilir; görsel dosya yok.

let secili: KazanmaHareketi = 'yelpaze';
export function kazanmaSec(yeni: KazanmaHareketi): void {
  secili = yeni;
}

// Masa ekranı için: el kazanıldı ve öbür hareketler (akış, otomatik çöz) bitti → hareket oynar; bitince
// (ya da dokunulunca) "goster" false olur, oyun sonu kutusu gelir. Yeni elde baştan kurulur.
export function useKazanmaHareketi(kazandi: boolean) {
  const [bitti, setBitti] = useState(false);
  const tur = secili;
  const oynar = kazandi && tur !== 'yok' && HAREKET.kazanma > 0 && !hareketAzMi();
  useEffect(() => {
    if (!kazandi) {
      setBitti(false);
      return;
    }
    if (!oynar) return;
    const z = setTimeout(() => setBitti(true), HAREKET.kazanma);
    return () => clearTimeout(z);
  }, [kazandi, oynar]);
  return { goster: oynar && !bitti, tur, atla: () => setBitti(true) };
}

const TAKIMLAR: Takim[] = ['maca', 'kupa', 'karo', 'sinek'];

// Yazısız pul damgası: kenarı dişli krem pul, içinde lacivert ince çerçeve ve dört takım simgesi
function Damga({ en }: { en: number }) {
  const g = 100;
  const y = 120;
  const delikler: [number, number][] = [];
  for (let x = 5; x <= g; x += 10) delikler.push([x, 0], [x, y]);
  for (let yy = 5; yy <= y; yy += 10) delikler.push([0, yy], [g, yy]);
  return (
    <svg className="damga" viewBox={`0 0 ${g} ${y}`} width={en} height={(en * y) / g} aria-hidden="true">
      <defs>
        <mask id="damga-disi">
          <rect width={g} height={y} fill="#fff" />
          {delikler.map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="3.2" fill="#000" />
          ))}
        </mask>
      </defs>
      <rect width={g} height={y} fill="var(--krem)" mask="url(#damga-disi)" />
      <rect x="10" y="10" width={g - 20} height={y - 20} fill="none" stroke="var(--lacivert)" strokeWidth="2" />
      <rect x="14" y="14" width={g - 28} height={y - 28} fill="none" stroke="var(--lacivert)" strokeWidth="0.8" />
      {TAKIMLAR.map((t, i) => (
        <text
          key={t}
          x={i % 2 ? 66 : 34}
          y={i < 2 ? 54 : 88}
          textAnchor="middle"
          fontSize="26"
          fill={t === 'kupa' || t === 'karo' ? 'var(--kart-kirmizi)' : 'var(--lacivert)'}
        >
          {TAKIM_SIMGESI[t]}
        </text>
      ))}
    </svg>
  );
}

// Hareketin kendisi. durgun: Özelleştirme önizlemesi için hareketin ortasındaki duruş, oynamaz.
export function KazanmaGosterisi({ tur, durgun = false, olcek = 1 }: { tur: KazanmaHareketi; durgun?: boolean; olcek?: number }) {
  const kartEn = 64 * olcek;
  const stil = { '--kazanma': `${HAREKET.kazanma}ms` } as CSSProperties;
  if (tur === 'yok') return <span className={`kazanma yok ${durgun ? 'durgun' : ''}`} style={stil} />;
  if (tur === 'damga')
    return (
      <span className={`kazanma damga-hareketi ${durgun ? 'durgun' : ''}`} style={stil}>
        <Damga en={110 * olcek} />
      </span>
    );
  if (tur === 'akis') {
    const kartlar = [1, 13, 1, 13, 1, 13, 1, 13];
    return (
      <span className={`kazanma akis ${durgun ? 'durgun' : ''}`} style={stil}>
        {kartlar.map((d, i) => (
          <span key={i} className="akis-kart" style={{ '--i': i, '--x': `${(i % 2 ? 1 : -1) * (40 + i * 12) * olcek}px` } as CSSProperties}>
            <KartYuzu kart={{ takim: TAKIMLAR[i % 4], deger: d, acik: true }} genislik={kartEn} />
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className={`kazanma yelpaze ${durgun ? 'durgun' : ''}`} style={stil}>
      {TAKIMLAR.map((t, i) => (
        <span key={t} className="yelpaze-kart" style={{ '--i': i - 1.5 } as CSSProperties}>
          <KartYuzu kart={{ takim: t, deger: 13, acik: true }} genislik={kartEn} />
        </span>
      ))}
    </span>
  );
}

// Masanın üstündeki katman: dokununca hareket biter
export function KazanmaKatmani({ tur, atla }: { tur: KazanmaHareketi; atla: () => void }) {
  return (
    <div className="kazanma-katmani" onClick={atla} role="button" aria-label={m('kazanma.gec')}>
      <KazanmaGosterisi tur={tur} />
    </div>
  );
}
