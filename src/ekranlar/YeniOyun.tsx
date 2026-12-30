import { useState } from 'react';
import { m, sayi, type MetinAnahtari } from '../metinler';
import { enIyiOku, kayitOku, puanAnahtari } from '../kart/puan';
import type { RenkSayisi } from '../kart/kart';
import type { CekmeSayisi } from '../kart/klondike';
import type { SonSecim } from '../oyun/sonSecim';
import { BuyukDugme, Sayfa } from './kaliplar';
import { oyunKisaAdi } from './AnaEkran';

// Yeni oyun (Kemal, 30 Aralık 2026: yeni ekran düzeni; eski "Oyun seçimi"). Kalıbı Sayfa. İki başlık altında beş seçenek:
// Spider (1, 2, 4 renk) ve klasik solitaire (1 ya da 3 kart çekme). Seçenek tek dokunuşla seçilir (kiremit çerçeve ve dolu
// halka); altta "Oyna" düğmesi seçili oyunla yeni el açar. Her seçeneğin altında kısa açıklaması, varsa o oyun ve zorluğun
// en iyi puanı (belge 8.3). Son seçim telefonda hatırlanır.
const SPIDER: { renk: RenkSayisi; alt: MetinAnahtari }[] = [
  { renk: 1, alt: 'yeni.alt.spider1' },
  { renk: 2, alt: 'yeni.alt.spider2' },
  { renk: 4, alt: 'yeni.alt.spider4' },
];
const KLASIK: { cekme: CekmeSayisi; alt: MetinAnahtari }[] = [
  { cekme: 1, alt: 'yeni.alt.klasik1' },
  { cekme: 3, alt: 'yeni.alt.klasik3' },
];

interface Ozellik {
  secim: SonSecim;
  sec: (yeni: Partial<SonSecim>) => void;
  oyna: () => void;
  geri: () => void;
}

export function YeniOyun({ secim, sec, oyna, geri }: Ozellik) {
  const [kayit] = useState(() => kayitOku(localStorage));
  const secenek = (anahtar: string, secili: boolean, ad: string, alt: MetinAnahtari, dokun: () => void) => {
    const enIyi = enIyiOku(kayit, anahtar);
    return (
      <button key={anahtar} type="button" role="radio" aria-checked={secili} className={`oyun-secenegi ${secili ? 'secili' : ''}`} onClick={dokun}>
        <span className="oyun-secenegi-yazi">
          <strong>{ad}</strong>
          <small>
            {m(alt)}
            {enIyi !== null && ` · ${m('secim.enIyi', sayi(enIyi))}`}
          </small>
        </span>
        <span className="oyun-secenegi-halka" aria-hidden="true" />
      </button>
    );
  };
  const zorluk = secim.oyun === 'spider' ? secim.renk : secim.cekme;
  return (
    <Sayfa
      sinif="yeni-oyun"
      baslik={m('ana.yeniOyun')}
      geri={geri}
      alt={<BuyukDugme ust={m('ana.oyna')} alt={oyunKisaAdi(secim.oyun, zorluk)} onClick={oyna} />}
    >
      <div className="oyun-secenekleri" role="radiogroup" aria-label={m('ana.yeniOyun')}>
        <h2>{m('secim.spider')}</h2>
        {SPIDER.map((s) =>
          secenek(puanAnahtari('spider', s.renk), secim.oyun === 'spider' && secim.renk === s.renk, m('secim.renk', s.renk), s.alt, () => sec({ oyun: 'spider', renk: s.renk })),
        )}
        <h2>{m('secim.klasik')}</h2>
        {KLASIK.map((s) =>
          secenek(puanAnahtari('klasik', s.cekme), secim.oyun === 'klasik' && secim.cekme === s.cekme, m('secim.cekme', s.cekme), s.alt, () => sec({ oyun: 'klasik', cekme: s.cekme })),
        )}
      </div>
    </Sayfa>
  );
}
