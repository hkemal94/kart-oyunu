import { m, type MetinAnahtari } from '../metinler';
import { sureYazisi } from './masaOrtak';
import { istatistikOku, istatistikYukle } from '../oyun/istatistik';
import { puanAnahtari } from '../kart/puan';
import { oyunAdi } from './AnaEkran';
import { PulKoleksiyonu, pulSayisi } from './Gunluk';
import { arkaSayisi, KartArkalari } from './Etkinlik';
import { Sayfa } from './kaliplar';

// Albüm (Kemal, 30 Aralık 2026: yeni ekran düzeni; eski Ben sekmesi). Kalıbı Sayfa: sol üstte geri, sağ üstte seçili
// sekmenin sayısı (kazanılan / toplam), altında üç sekme: Pullar (pul koleksiyonu), Kart arkaları (kulüp etkinlikleriyle
// açılanlar), İstatistik. Eski Ben'deki öteki satırların yeni yeri: Deste ve Ayarlar ana ekranda; Nasıl oynanır, Yardım
// (Nasıl oynanır'ın altında) ve Hakkında Ayarlar'da.

export type AlbumSekmesi = 'pullar' | 'arkalar' | 'istatistik';
const SEKMELER: { ad: AlbumSekmesi; yazi: MetinAnahtari }[] = [
  { ad: 'pullar', yazi: 'album.pullar' },
  { ad: 'arkalar', yazi: 'ben.arkalar' },
  { ad: 'istatistik', yazi: 'ben.istatistik' },
];

export function Album({ sekme, sekmeSec, geri }: { sekme: AlbumSekmesi; sekmeSec: (s: AlbumSekmesi) => void; geri: () => void }) {
  const sayi = sekme === 'pullar' ? pulSayisi() : sekme === 'arkalar' ? arkaSayisi() : null;
  return (
    <Sayfa
      baslik={m('ana.album')}
      geri={geri}
      sinif="album"
      sag={sayi && <span aria-label={m('album.sayiEtiketi', sayi.var, sayi.toplam)}>{m('album.sayi', sayi.var, sayi.toplam)}</span>}
    >
      <div className="hap-sekmeler" role="tablist">
        {SEKMELER.map((t) => (
          <button key={t.ad} type="button" role="tab" data-sekme={t.ad} aria-selected={t.ad === sekme} className={t.ad === sekme ? 'secili' : ''} onClick={() => sekmeSec(t.ad)}>
            {m(t.yazi)}
          </button>
        ))}
      </div>
      <div className="album-govde" role="tabpanel">
        {sekme === 'pullar' && <PulKoleksiyonu />}
        {sekme === 'arkalar' && <KartArkalari />}
        {sekme === 'istatistik' && <Istatistik />}
      </div>
    </Sayfa>
  );
}

// İstatistik: oyun ve zorluk başına oynanan, kazanılan, en iyi süre (src/oyun/istatistik.ts)
const SATIRLAR: { oyun: 'spider' | 'klasik'; zorluk: number }[] = [
  { oyun: 'spider', zorluk: 1 },
  { oyun: 'spider', zorluk: 2 },
  { oyun: 'spider', zorluk: 4 },
  { oyun: 'klasik', zorluk: 1 },
  { oyun: 'klasik', zorluk: 3 },
];

function Istatistik() {
  const ist = istatistikYukle(localStorage);
  return (
    <>
      <table className="istatistik">
        <thead>
          <tr>
            <th />
            <th>{m('istatistik.oynanan')}</th>
            <th>{m('istatistik.kazanilan')}</th>
            <th>{m('istatistik.enIyiSure')}</th>
          </tr>
        </thead>
        <tbody>
          {SATIRLAR.map(({ oyun, zorluk }) => {
            const o = istatistikOku(ist, puanAnahtari(oyun, zorluk));
            return (
              <tr key={`${oyun}-${zorluk}`}>
                <th scope="row">{oyunAdi(oyun, zorluk)}</th>
                <td>{o.oynanan}</td>
                <td>{o.kazanilan}</td>
                <td>{o.enIyiSure === null ? m('istatistik.yok') : sureYazisi(o.enIyiSure)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="ben-not">{m('istatistik.not')}</p>
    </>
  );
}

// Nasıl oynanır: iki oyunun standart kurallarının kısa özeti (belge 1.1, 1.2, 1.3). Taslak; Kemal onaylayacak.
const KURALLAR: { baslik: MetinAnahtari; maddeler: MetinAnahtari[] }[] = [
  { baslik: 'nasil.spider.baslik', maddeler: ['nasil.spider.1', 'nasil.spider.2', 'nasil.spider.3', 'nasil.spider.4', 'nasil.spider.5'] },
  { baslik: 'nasil.klasik.baslik', maddeler: ['nasil.klasik.1', 'nasil.klasik.2', 'nasil.klasik.3', 'nasil.klasik.4', 'nasil.klasik.5'] },
  { baslik: 'nasil.ortak.baslik', maddeler: ['nasil.ortak.1', 'nasil.ortak.2', 'nasil.ortak.3'] },
];

export function NasilOynanir() {
  return (
    <div className="kurallar">
      {KURALLAR.map((k) => (
        <section key={k.baslik} className="ben-bolum kural">
          <h2>{m(k.baslik)}</h2>
          <ul>
            {k.maddeler.map((a) => (
              <li key={a}>{m(a)}</li>
            ))}
          </ul>
        </section>
      ))}
      {/* Yardım (eski Ben → Yardım; 30 Aralık 2026'dan beri burada) */}
      <section className="ben-bolum kural yardim">
        <h2>{m('ben.yardim')}</h2>
        <p>{m('ben.yardim.yerTutucu')}</p>
      </section>
    </div>
  );
}
