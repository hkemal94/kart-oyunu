import { m } from '../metinler';
import koyuZemin from '../assets/logo-yazi-koyu.svg';
import acikZemin from '../assets/logo-yazi-acik.svg';

// Oyunun yazı logosu, simgesiz, iki satır (Kemal, 22 Aralık 2026; kaynağı docs/lisanslar.md). Ekran okuyucu oyunun adını okur.
// zemin "koyu": lacivert üstünde krem yazı; "tema": menü sayfasında, açık temada lacivert, koyu temada krem yazı (stil.css → .yazi-logosu).
export function YaziLogosu({ zemin }: { zemin: 'koyu' | 'tema' }) {
  return (
    <span className="yazi-logosu">
      {zemin === 'tema' && <img className="acikta" src={acikZemin} alt={m('oyun.ad')} draggable={false} />}
      <img className={zemin === 'tema' ? 'koyuda' : undefined} src={koyuZemin} alt={m('oyun.ad')} draggable={false} />
    </span>
  );
}
