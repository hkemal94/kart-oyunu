import { useState } from 'react';
import { m, type MetinAnahtari } from '../metinler';
import { KartYuzu } from '../kart/KartYuzu';
import type { Kart } from '../kart/kart';
import { DESTELER, MASA_RENKLERI, type Deste, type KartOnu, type KazanmaHareketi, type MasaDokusu, type MasaRengi, type OyuncuAyarlari } from '../oyun/oyuncuAyarlari';
import {
  acikMi,
  kilitDurumuOku,
  OZEL_SEKMELER,
  secenekler,
  seciliId,
  type OzelSecenek,
  type OzelSekme,
  type OzelTur,
} from '../oyun/ozellestirme';
import { acilanKareler, etkinlikOku, KARE_SAYISI, takvim } from '../oyun/etkinlik';
import { tarihtenBugun } from '../oyun/gunluk';
import { MASA_DOKU_GORSELI } from './masaDokulari';
import { desenRenkleri, gecerliRenk, ikinciRenk, SUREK_DESENLERI, type SurekDesen, type SurekRenk } from '../oyun/surekDesenleri';
import { KazanmaGosterisi } from './KazanmaHareketi';

// Özelleştirme (Kemal, 1 Aralık 2026; referans karşılaştırması soru 10): masadan, Ben'den ve
// Ayarlar'daki kısayoldan açılan tek sayfa. Dört sekme: Masa · Kartın önü · Kartın arkası · Kazanınca (5 Aralık). Her sekmede
// önizlemeli ızgara, seçilende kiremit çerçeve ve işaret. Deste seçimi Ayarlar'dan buraya taşındı.
// Kulüp etkinliğiyle açılan kart arkaları (1 Aralık 2026) etkinliğin ızgarası bitene kadar soluk ve kilitli;
// altında "Etkinlikle açılır", süren etkinliğinkinde açılan kare sayısı. Bitince seçilebilir.
// Masa sekmesinde rengin altında doku (5 Aralık); kilitli dokunun altında hangi etkinlikle ya da kaçıncı büyük
// pulla açıldığı yazar. Paketler (13. paket) bu sayfanın içinde açılacak; şimdilik "Yakında". Önizlemeler
// oyundaki kartlarla kodla çizilir; yeni görsel yok.

interface Ozellik {
  ayarlar: OyuncuAyarlari;
  degistir: (yeni: Partial<OyuncuAyarlari>) => void;
  kapat: () => void;
}

const SEKME_ADI: Record<OzelSekme, MetinAnahtari> = { masa: 'ozel.masa', on: 'ozel.on', arka: 'ozel.arka', hareket: 'ozel.hareket' };

const on = (takim: Kart['takim'], deger: number) => ({ takim, deger, acik: true });

function MasaOrnegi({ renk, doku }: { renk: MasaRengi; doku: MasaDokusu }) {
  return (
    <span className="ozel-masa" aria-hidden="true" style={{ background: MASA_RENKLERI[renk], backgroundImage: MASA_DOKU_GORSELI[doku] }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <KartYuzu key={i} kart={{ takim: 'maca', deger: 1, acik: false }} genislik={18} sinif="ozel-mini" />
      ))}
      <KartYuzu kart={on('kupa', 13)} genislik={18} sinif="ozel-mini" />
    </span>
  );
}

function Onizleme({ tur, s, ayarlar }: { tur: OzelTur; s: OzelSecenek; ayarlar: OyuncuAyarlari }) {
  if (tur === 'masa') return <MasaOrnegi renk={s.id as MasaRengi} doku={ayarlar.doku} />;
  // Doku: seçili masa renginde geniş bir yüzey parçası ve tek küçük kart (dokunun kendisi görünsün)
  if (tur === 'doku')
    return (
      <span className="ozel-doku" aria-hidden="true" style={{ background: MASA_RENKLERI[ayarlar.masa], backgroundImage: MASA_DOKU_GORSELI[s.id as MasaDokusu] }}>
        <KartYuzu kart={on('kupa', 13)} genislik={18} sinif="ozel-mini" />
      </span>
    );
  if (tur === 'hareket')
    return (
      <span className="ozel-hareket" aria-hidden="true">
        {s.id === 'yok' ? <span className="ozel-hareket-yok" /> : <KazanmaGosterisi tur={s.id as KazanmaHareketi} durgun olcek={0.42} />}
      </span>
    );
  if (tur === 'on')
    return (
      <span className="ozel-ikili" aria-hidden="true">
        <KartYuzu kart={on('karo', 13)} genislik={44} on={s.id as KartOnu} />
        <KartYuzu kart={on('sinek', 10)} genislik={44} on={s.id as KartOnu} />
      </span>
    );
  // Kartın arkası: iki setin arka yüzü yan yana (Sürek destesinde iki renk; sade destede aynı)
  return (
    <span className="ozel-ikili" aria-hidden="true">
      <KartYuzu kart={{ id: '0-maca-1', takim: 'maca', deger: 1, acik: false }} genislik={44} arka={s.id as Deste} />
      <KartYuzu kart={{ id: '4-maca-1', takim: 'maca', deger: 1, acik: false }} genislik={44} arka={s.id as Deste} />
    </span>
  );
}

const DESTE_SAYISI = DESTELER.length;

// Sürek destesinin deseni ve rengi (5 Aralık; Kemal'in 24 Kasım'da Canva masasında seçtikleri). Hepsi açık.
// Desen ızgarasında her desen seçili renkte; renk ızgarasında seçili desen her renkte. Altında Spider'ın
// ikinci setinin rengi yazar (aynı desen, eş renk).
function SurekSecimi({ ayarlar, degistir }: { ayarlar: OyuncuAyarlari; degistir: (y: Partial<OyuncuAyarlari>) => void }) {
  const kart = (desen: SurekDesen, renk: SurekRenk) => (
    <KartYuzu kart={{ id: '0-maca-1', takim: 'maca', deger: 1, acik: false }} genislik={36} arka="surek" surekSecimi={{ desen, renk }} />
  );
  const isaret = (
    <svg className="ozel-isaret" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="7.5" />
      <path d="M4.8 8.2 7 10.4l4.2-4.6" />
    </svg>
  );
  const { surekDesen: desen, surekRenk: renk } = ayarlar;
  return (
    <>
      <h2 className="ozel-bolum">{m('ozel.arka.desen')}</h2>
      <div className="ozel-izgara surek-izgara">
        {SUREK_DESENLERI.map((d) => (
          <button
            key={d}
            className={`ozel-secenek ${d === desen ? 'secili' : ''}`}
            aria-pressed={d === desen}
            onClick={() => degistir({ surekDesen: d, surekRenk: gecerliRenk(d, renk) })}
          >
            {kart(d, gecerliRenk(d, renk))}
            <span className="ozel-ad">{d.toUpperCase()}</span>
            <small className="ozel-betim">{m(`ozel.desen.${d}` as MetinAnahtari)}</small>
            {d === desen && isaret}
          </button>
        ))}
      </div>
      <h2 className="ozel-bolum">{m('ozel.arka.renk')}</h2>
      <div className="ozel-izgara surek-izgara">
        {desenRenkleri(desen).map((r) => (
          <button key={r} className={`ozel-secenek ${r === renk ? 'secili' : ''}`} aria-pressed={r === renk} onClick={() => degistir({ surekRenk: r })}>
            {kart(desen, r)}
            <small className="ozel-betim">{m(`ozel.renk.${r}` as MetinAnahtari)}</small>
            {r === renk && isaret}
          </button>
        ))}
      </div>
      <p className="ozel-not">{m('ozel.arka.ikinciSet', m(`ozel.renk.${ikinciRenk(desen, renk)}` as MetinAnahtari))}</p>
    </>
  );
}

export function Ozellestirme({ ayarlar, degistir, kapat }: Ozellik) {
  const [sekme, setSekme] = useState<OzelSekme>('arka');
  const kayit = etkinlikOku(localStorage);
  const etkin = takvim(kayit, Date.now()).etkin;
  const kilit = kilitDurumuOku(localStorage, tarihtenBugun());
  const sec = (tur: OzelTur, s: OzelSecenek) => {
    if (!acikMi(s)) return;
    if (tur === 'arka') degistir({ deste: s.id as Deste });
    if (tur === 'masa') degistir({ masa: s.id as MasaRengi });
    if (tur === 'doku') degistir({ doku: s.id as MasaDokusu });
    if (tur === 'on') degistir({ on: s.id as KartOnu });
    if (tur === 'hareket') degistir({ kazanma: s.id as KazanmaHareketi });
  };

  // Kilitli seçeneğin altındaki yazı: süren etkinlikte açılan kare sayısı, yoksa açılma yolu
  const arkalar = secenekler('arka', kilit);

  const kilitYazisi = (tur: OzelTur, k: NonNullable<OzelSecenek['kilit']>) => {
    if (k.tur === 'pul') return m('ozel.pulla', k.sayi);
    if (etkin?.no === k.no) return `${m('ana.etkinlik')} · ${m('etkinlik.kareSayisi', acilanKareler(kayit, k.no).length, KARE_SAYISI)}`;
    return tur === 'arka' ? m('ozel.etkinlikle') : m('ozel.etkinlikNo', k.no);
  };

  const izgara = (tur: OzelTur, liste = secenekler(tur, kilit)) => {
    const secili = seciliId(tur, ayarlar.deste, ayarlar.masa, ayarlar.on, ayarlar.doku, ayarlar.kazanma);
    return (
      <div className={`ozel-izgara ${liste.length > 4 ? 'cok' : ''}`} role="tabpanel">
        {liste.map((s) => {
          const kilitli = !acikMi(s);
          const seciliMi = s.id === secili;
          const ad = s.adDeger === undefined ? m(s.ad as MetinAnahtari) : m(s.ad as MetinAnahtari, s.adDeger);
          return (
            <button
              key={s.id}
              className={`ozel-secenek ${seciliMi ? 'secili' : ''} ${kilitli ? 'kilitli' : ''}`}
              onClick={() => sec(tur, s)}
              disabled={kilitli}
              aria-pressed={seciliMi}
              aria-label={tur === 'masa' ? ad : undefined}
            >
              <Onizleme tur={tur} s={s} ayarlar={ayarlar} />
              {/* Masa renklerinin adı yok (Kemal'in); yalnız renk örneği */}
              {tur !== 'masa' && <span className="ozel-ad">{ad}</span>}
              {s.kilit && <small className="ozel-kilit-yazi">{kilitYazisi(tur, s.kilit)}</small>}
              {seciliMi && (
                <svg className="ozel-isaret" viewBox="0 0 16 16" aria-hidden="true">
                  <circle cx="8" cy="8" r="7.5" />
                  <path d="M4.8 8.2 7 10.4l4.2-4.6" />
                </svg>
              )}
              {kilitli && (
                <svg className="ozel-kilit" viewBox="0 0 16 16" role="img" aria-label={m('ozel.kilitli')}>
                  <path d="M5 7V5.2a3 3 0 0 1 6 0V7" />
                  <rect x="3.5" y="7" width="9" height="6.5" rx="1.2" />
                </svg>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="ayarlar-katman" onClick={kapat}>
      <main className="ayarlar ozellestirme" role="dialog" aria-label={m('ozel.baslik')} onClick={(e) => e.stopPropagation()}>
        <header className="ayarlar-ust">
          <h1>{m('ozel.baslik')}</h1>
          <button className="dugme ana" onClick={kapat}>
            {m('ayar.tamam')}
          </button>
        </header>

        <div className="secenekler ozel-sekmeler" role="tablist">
          {OZEL_SEKMELER.map((t) => (
            <button key={t} role="tab" aria-selected={t === sekme} className={t === sekme ? 'secili' : ''} onClick={() => setSekme(t)}>
              {m(SEKME_ADI[t])}
            </button>
          ))}
        </div>

        {sekme === 'arka' ? (
          <>
            <h2 className="ozel-bolum">{m('ozel.arka.deste')}</h2>
            {izgara('arka', arkalar.slice(0, DESTE_SAYISI))}
            {ayarlar.deste === 'surek' && <SurekSecimi ayarlar={ayarlar} degistir={degistir} />}
            <h2 className="ozel-bolum">{m('ozel.arka.etkinlikler')}</h2>
            {izgara('arka', arkalar.slice(DESTE_SAYISI))}
          </>
        ) : sekme === 'masa' ? (
          <>
            <h2 className="ozel-bolum">{m('ozel.masa.renkBaslik')}</h2>
            {izgara('masa')}
            <h2 className="ozel-bolum">{m('ozel.masa.dokuBaslik')}</h2>
            {izgara('doku')}
          </>
        ) : (
          izgara(sekme)
        )}

        <div className="ozel-paketler" aria-disabled="true">
          <span>{m('ozel.paketler')}</span>
          <small>{m('ana.yakinda')}</small>
        </div>
      </main>
    </div>
  );
}
