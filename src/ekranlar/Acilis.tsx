import { SURUM } from '../oyun/surum';
import { m } from '../metinler';
import { KartYuzu } from '../kart/KartYuzu';
import type { Kart } from '../kart/kart';
import { YaziLogosu } from './YaziLogosu';
import duzadaGames from '../assets/duzada-games-yatay-ters.svg';

// Açılış (belge 2): kısa. Kart yelpazesinin altında oyunun yazı logosu (Kemal, 22 Aralık 2026; önce düz yazıydı), altında "Solitaire · Spider"
// (Kemal, 15 Kasım). Alt satıra kulüp izi konmaz (Kemal, 1 Aralık). Dokununca oyun seçimi.
const YELPAZE: Pick<Kart, 'takim' | 'deger' | 'acik'>[] = [
  { takim: 'maca', deger: 1, acik: true },
  { takim: 'kupa', deger: 13, acik: true },
  { takim: 'karo', deger: 12, acik: true },
  { takim: 'sinek', deger: 11, acik: true },
];

export function Acilis({ basla }: { basla: () => void }) {
  return (
    <main className="acilis" onClick={basla}>
      <div className="acilis-orta">
        <div className="yelpaze">
          {YELPAZE.map((k, i) => (
            <KartYuzu
              key={i}
              kart={k}
              genislik={104}
              dortRenk={false} // tanıtım yerinde kart hep kırmızı ve siyah (Kemal, 30 Aralık 2026)
              stil={{ transform: `rotate(${(i - 1.5) * 10}deg) translateY(${Math.abs(i - 1.5) * 10}px)` }}
            />
          ))}
        </div>
        <h1 className="oyun-adi logolu">
          <YaziLogosu zemin="koyu" />
        </h1>
        <p className="alt-yazi">{m('acilis.altYazi')}</p>
        <button className="dugme ana" onClick={basla}>
          {m('acilis.basla')}
        </button>
      </div>
      <footer className="acilis-alt">
        {/* "Düzada Games" imzası (Kemal, 22 Aralık 2026) */}
        <div className="dg-imza">
          <img src={duzadaGames} alt={m('acilis.duzadaGames')} draggable={false} />
        </div>
        <span className="sirket">{m('acilis.sirket')}</span>
        <span className="surum">{m('acilis.surum', SURUM)}</span>
      </footer>
    </main>
  );
}
