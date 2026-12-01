import { m, sayi } from '../metinler';
import { KartYuzu } from '../kart/KartYuzu';
import { enIyiOku, kayitOku, puanAnahtari } from '../kart/puan';
import type { SonSecim } from '../oyun/sonSecim';
import type { YarimEl } from '../oyun/yarimEl';
import { GununKarti, KartpostalSimgesi } from './Gunluk';

// Ana ekran (yol haritası 7; belge 2 ve 8.4; Kemal, 15 Kasım; 1 Aralık 2026 düzeni):
// üstte yan yana iki kart, her birinde küçük simge: günlük mücadele (bugünün tarihi ve "Oyna";
// kazanıldıysa yıldız; dokununca takvim) ve kartpostal etkinliği (9. paket gelene kadar "Yakında";
// etkinlik gelince kalan süre burada yazar, uydurma süre yok). Ortada kart yelpazesi, oyunun adı
// (Düzada Cards Club) ve seçili oyunun en iyi puanı (kutusuz). Düğmeler altta, başparmak hizasında:
// yarım el varsa kiremit "Oyuna devam et" ve krem çerçeveli "Yeni oyun"; yarım el yoksa yalnız
// kiremit "Yeni oyun" (oyun seçimine gider; yarım el varken önce eli bırakma sorusu).

interface Ozellik {
  secim: SonSecim; // en iyi puanı gösterilen oyun: yarım el varsa onun, yoksa son seçilen
  yarimEl: YarimEl | null;
  devamEt: () => void;
  yeniOyun: () => void;
  takvim: () => void; // Mücadeleler sekmesi, bugün seçili (günlük kart ve "Oyna")
}

export const oyunAdi = (oyun: 'spider' | 'klasik', zorluk: number) =>
  oyun === 'spider' ? m('oyun.spiderZorluk', zorluk) : m('oyun.klasikZorluk', zorluk);

export function AnaEkran({ secim, yarimEl, devamEt, yeniOyun, takvim }: Ozellik) {
  const oyun = yarimEl?.oyun ?? secim.oyun;
  const zorluk = yarimEl?.zorluk ?? (oyun === 'spider' ? secim.renk : secim.cekme);
  const enIyi = enIyiOku(kayitOku(localStorage), puanAnahtari(oyun, zorluk));

  return (
    <main className="sekme-ekrani ana-ekran">
      <section className="ana-kartlar">
        <GununKarti takvim={takvim} />
        <div className="ana-kart kapali" aria-disabled="true">
          <span className="ana-kart-ust">
            <KartpostalSimgesi />
            <span className="ana-kart-ad">{m('ana.etkinlik')}</span>
          </span>
          <small>{m('ana.yakinda')}</small>
        </div>
      </section>

      <section className="ana-orta">
        <div className="ana-yelpaze" aria-hidden="true">
          <KartYuzu kart={{ takim: 'maca', deger: 1, acik: true }} genislik={58} stil={{ transform: 'rotate(-8deg)' }} />
          <KartYuzu kart={{ takim: 'kupa', deger: 13, acik: true }} genislik={58} stil={{ transform: 'translateY(-6px)' }} />
          <KartYuzu kart={{ takim: 'karo', deger: 12, acik: true }} genislik={58} stil={{ transform: 'rotate(8deg)' }} />
        </div>
        <h1 className="oyun-adi">{m('oyun.ad')}</h1>
        <div className="ana-en-iyi">
          <small>
            {m('ana.enIyi')} · {oyunAdi(oyun, zorluk)}
          </small>
          <strong>{enIyi === null ? m('ana.enIyiYok') : sayi(enIyi)}</strong>
        </div>
      </section>

      <section className="ana-dugmeler">
        {yarimEl && (
          <button className="dugme ana genis" onClick={devamEt}>
            {m('ana.devam')}
          </button>
        )}
        <button className={`dugme genis ${yarimEl ? 'ikincil' : 'ana'}`} onClick={yeniOyun}>
          {m('ana.yeniOyun')}
        </button>
      </section>
    </main>
  );
}
