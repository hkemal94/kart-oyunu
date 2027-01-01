import { SURUM } from '../oyun/surum';
import { m } from '../metinler';
import { YaziLogosu } from './YaziLogosu';
import { Sahne } from './kaliplar';
import { ACILIS_YELPAZE, Yelpaze } from './Yelpaze';
import duzadaGames from '../assets/duzada-games-yatay-ters.svg';

// Açılış (Kemal, 30 Aralık 2026: yeni ekran düzeni; belge 2). Kalıbı Sahne: oyunun kendi kartlarıyla kurulan diziliş
// (Yelpaze; masadaki kartın aynısı, hep kırmızı ve siyah), altında oyunun logosu ve "Solitaire · Spider" (Kemal, 15 Kasım),
// "Başla" düğmesi, en altta Düzada Games imzası, şirket ve sürüm. Yükleme çubuğu yok: oyun açıldığında her şey yüklüdür,
// sahte bekleme konmaz. Ekranın herhangi bir yerine dokunmak da başlatır. Alt satıra kulüp izi konmaz (Kemal, 1 Aralık).
export function Acilis({ basla }: { basla: () => void }) {
  return (
    <div className="acilis-dokunma" onClick={basla}>
      <Sahne sinif="acilis">
        <div className="acilis-orta">
          <Yelpaze dizilis={ACILIS_YELPAZE} sinif="acilis-yelpaze" acilan />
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
      </Sahne>
    </div>
  );
}
