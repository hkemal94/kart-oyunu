import { useState } from 'react';
import { m, type MetinAnahtari } from '../metinler';
import { KartYuzu } from '../kart/KartYuzu';
import type { Kart } from '../kart/kart';
import { etkinlikNo, MASA_RENKLERI, type Deste, type KartOnu, type KazanmaHareketi, type MasaDokusu, type MasaRengi, type OyuncuAyarlari } from '../oyun/oyuncuAyarlari';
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
import { KazanmaGosterisi } from './KazanmaHareketi';
import { useGeriTusu } from './geriTusu';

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

// Kartın önünün dördüncü tarzı (Kemal, 8 Aralık 2026): Düzada özel, resimli kartları Kol'un beyaz tahtadaki çizimi.
// Çizim gelene kadar kilitli "Yakında" yeri; seçilemez, ayarlara ve kozmetik kataloğuna girmez.
const DUZADA_ID = 'duzada';
const DUZADA_YERI: OzelSecenek = { id: DUZADA_ID, ad: 'ozel.on.duzada', kilit: { tur: 'yakinda' } };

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
  if (tur === 'on' && s.id === DUZADA_ID)
    return (
      <span className="ozel-ikili" aria-hidden="true">
        <span className="ozel-yakinda-kart" />
        <span className="ozel-yakinda-kart" />
      </span>
    );
  if (tur === 'on')
    return (
      <span className="ozel-ikili" aria-hidden="true">
        <KartYuzu kart={on('karo', 13)} genislik={46} on={s.id as KartOnu} dortRenk={ayarlar.dortRenk} />
        <KartYuzu kart={on('sinek', 7)} genislik={46} on={s.id as KartOnu} dortRenk={ayarlar.dortRenk} />
      </span>
    );
  // Kartın arkası: iki setin arka yüzü yan yana (renk geçişli arkada 2. setin geçişi ters; sade destede aynı)
  return (
    <span className="ozel-ikili" aria-hidden="true">
      <KartYuzu kart={{ id: '0-maca-1', takim: 'maca', deger: 1, acik: false }} genislik={44} arka={s.id as Deste} />
      <KartYuzu kart={{ id: '4-maca-1', takim: 'maca', deger: 1, acik: false }} genislik={44} arka={s.id as Deste} />
    </span>
  );
}

export function Ozellestirme({ ayarlar, degistir, kapat }: Ozellik) {
  useGeriTusu(kapat); // telefonun geri tuşu sayfayı kapatır; altında Mola kâğıdı açıksa o kalır (30 Aralık 2026)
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
    if (k.tur === 'yakinda') return m('ozel.on.yakinda');
    if (k.tur === 'pul') return m('ozel.pulla', k.sayi);
    if (etkin?.no === k.no) return `${m('ana.etkinlik')} · ${m('etkinlik.kareSayisi', acilanKareler(kayit, k.no).length, KARE_SAYISI)}`;
    return tur === 'arka' ? m('ozel.etkinlikle') : m('ozel.etkinlikNo', k.no);
  };

  const izgara = (tur: OzelTur, liste = secenekler(tur, kilit), ekSinif = '') => {
    const secili = seciliId(tur, ayarlar.deste, ayarlar.masa, ayarlar.on, ayarlar.doku, ayarlar.kazanma);
    return (
      <div className={`ozel-izgara ${liste.length > 4 ? 'cok' : ''} ${ekSinif}`} role="tabpanel">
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
            {/* Altı deste üç sütunda iki tam sıra (boş hücre kalmaz); hangileri görünür, kozmetik kataloğunda */}
            {izgara('arka', arkalar.filter((s) => etkinlikNo(s.id) === null), 'desteler')}
            <h2 className="ozel-bolum">{m('ozel.arka.etkinlikler')}</h2>
            {izgara('arka', arkalar.filter((s) => etkinlikNo(s.id) !== null))}
          </>
        ) : sekme === 'masa' ? (
          <>
            <h2 className="ozel-bolum">{m('ozel.masa.renkBaslik')}</h2>
            {izgara('masa')}
            <h2 className="ozel-bolum">{m('ozel.masa.dokuBaslik')}</h2>
            {izgara('doku')}
          </>
        ) : sekme === 'on' ? (
          <>
            {izgara('on', [...secenekler('on', kilit), DUZADA_YERI])}
            <label className="ayar-satiri ozel-dort-renk">
              <span className="ayar-yazi">
                <span>{m('ozel.on.dortRenk')}</span>
                <small>{m('ozel.on.dortRenkNot')}</small>
              </span>
              <input
                type="checkbox"
                role="switch"
                className="anahtar"
                checked={ayarlar.dortRenk}
                onChange={(e) => degistir({ dortRenk: e.target.checked })}
              />
            </label>
          </>
        ) : (
          izgara(sekme)
        )}
      </main>
    </div>
  );
}
