import { useState } from 'react';
import { m, type MetinAnahtari } from '../metinler';
import { denemeAcikMi, denemeAyarla, denemeKoduDene, dokunusSayaci } from '../oyun/deneme';
import { bolumler, HUKUKI_SAYFALAR, LISANSLAR, sayfaBasligi, webAdresi, type HukukiSayfa } from '../hukuk/metinler';
import { useGeriTusu } from './geriTusu';

// Hakkında (çıkışa hazırlık, 8 Aralık 2026; Kemal: menüler en fazla bir alt seviye). Ayarlar'dan ve Ben'den açılan tek
// alt sayfa: oyunun adı, Kems Company, sürüm; gizlilik politikası, kullanım koşulları, KVKK aydınlatma metni, lisanslar
// ve emeği geçenler, destek e-postası. Metinler sayfanın içinde açılır kapanır (yeni sayfa açılmaz). Hukuki metinler
// taslak (src/hukuk/metinler.ts). Sürüm satırına 7 kez art arda dokununca gizli deneme kodu penceresi açılır
// (Kemal, 5 Aralık 2026; eskiden Ayarlar'ın altındaydı).

type Acik = HukukiSayfa | 'lisanslar' | null;

const Ok = ({ acik }: { acik: boolean }) => (
  <svg className={`simge ${acik ? 'acik' : ''}`} viewBox="0 0 16 16" aria-hidden="true">
    <path d="M6 3.5 10.5 8 6 12.5" />
  </svg>
);

export function HakkindaIcerik() {
  const [acik, setAcik] = useState<Acik>(null);
  const [deneme, setDeneme] = useState(() => denemeAcikMi(localStorage));
  const [kodAcik, setKodAcik] = useState(false);
  const [dokun] = useState(dokunusSayaci);
  const ac = (a: Exclude<Acik, null>) => setAcik((o) => (o === a ? null : a));
  // Telefonun geri tuşu açık metni kapatır, Hakkında listesine döner (8 Aralık 2026)
  useGeriTusu(() => setAcik(null), acik !== null);

  const satir = (a: Exclude<Acik, null>, baslik: MetinAnahtari) => (
    <button className="ben-satir hakkinda-satir" aria-expanded={acik === a} onClick={() => ac(a)}>
      <span>{m(baslik)}</span>
      <Ok acik={acik === a} />
    </button>
  );

  return (
    <div className="hakkinda">
      <div className="hakkinda-kunye">
        <h2 className="hakkinda-ad">{m('oyun.ad')}</h2>
        {/* Oyunun tanıtıcı satırı (Kemal, 15 Kasım) ve şirket */}
        <p className="hakkinda-alt">{m('acilis.altYazi')}</p>
        <p className="hakkinda-sirket">{m('hakkinda.sirket')}</p>
        {/* İmza satırı (10 Aralık 2026, Kemal: her yerde tek tip yazım "Düzada"; metin Kemal'in) */}
        <p className="hakkinda-imza">{m('marka.imza')}</p>
        <p className="ben-metin">{m('ben.hakkinda.yerTutucu')}</p>
      </div>

      <section className="ben-bolum liste">
        {/* Sürüm satırı: 7 kez art arda dokununca gizli deneme kodu penceresi */}
        <div
          className="ben-satir surum-satiri"
          data-deneme="surum-satiri"
          onClick={() => {
            if (dokun() && !deneme) setKodAcik(true);
          }}
        >
          <span>{m('ayar.surum')}</span>
          <b>{m('ayar.surumNo')}</b>
        </div>
        {deneme && (
          <div className="ben-satir deneme-satiri" data-deneme="deneme-acik">
            <span>{m('deneme.acik')}</span>
            <button
              className="dugme deneme-kapat"
              onClick={() => {
                denemeAyarla(localStorage, false);
                setDeneme(false);
              }}
            >
              {m('deneme.kapat')}
            </button>
          </div>
        )}
        <div className="ben-satir destek-satiri">
          <span>{m('hakkinda.destek')}</span>
          {/* Destek e-postası (10 Aralık 2026, Kemal: Kems Company'nin kurumsal adresi); dokununca e-posta açılır */}
          <small>
            <a href={`mailto:${m('hakkinda.destekAdres')}`}>{m('hakkinda.destekAdres')}</a>
          </small>
        </div>
      </section>

      <section className="ben-bolum liste">
        {HUKUKI_SAYFALAR.map((s) => (
          <div key={s} className="hakkinda-oge">
            {satir(s, sayfaBasligi(s))}
            {acik === s && (
              <div className="hukuk-metni">
                <p className="taslak-isareti">{m('hukuk.taslak')}</p>
                {bolumler(s).map(({ b, m: y }) => (
                  <p key={b}>
                    <b>{m(b)}</b>
                    {m(y)}
                  </p>
                ))}
                <p className="hukuk-alt">
                  {m('hukuk.sonGuncelleme')} ·{' '}
                  <a href={webAdresi(s)} target="_blank" rel="noopener">
                    {m('hakkinda.webdeAc')}
                  </a>
                </p>
              </div>
            )}
          </div>
        ))}
        <div className="hakkinda-oge">
          {satir('lisanslar', 'hukuk.lisanslar.baslik')}
          {acik === 'lisanslar' && (
            <dl className="hukuk-metni lisanslar">
              {LISANSLAR.map(({ b, m: y }) => (
                <div key={b}>
                  <dt>{m(b)}</dt>
                  <dd>{m(y)}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {kodAcik && (
        <DenemeKodu
          kapat={() => setKodAcik(false)}
          acildi={() => {
            setKodAcik(false);
            setDeneme(true);
          }}
        />
      )}
    </div>
  );
}

// Küçük kod penceresi: 4 haneli kod; doğruysa bu telefon deneme olur.
function DenemeKodu({ kapat, acildi }: { kapat: () => void; acildi: () => void }) {
  useGeriTusu(kapat); // telefonun geri tuşu kod penceresini kapatır (8 Aralık 2026)
  const [kod, setKod] = useState('');
  const [yanlis, setYanlis] = useState(false);
  const dene = () => {
    if (denemeKoduDene(localStorage, kod)) acildi();
    else {
      setYanlis(true);
      setKod('');
    }
  };
  return (
    <div
      className="deneme-ortu"
      onClick={(e) => {
        e.stopPropagation();
        kapat();
      }}
    >
      <div className="deneme-kutu" role="dialog" aria-label={m('deneme.kodBaslik')} onClick={(e) => e.stopPropagation()}>
        <h2>{m('deneme.kodBaslik')}</h2>
        <p>{m('deneme.kodNot')}</p>
        <input
          className="deneme-giris"
          type="password"
          inputMode="numeric"
          maxLength={4}
          autoComplete="off"
          autoFocus
          aria-label={m('deneme.kodBaslik')}
          value={kod}
          onChange={(e) => setKod(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') dene();
          }}
        />
        <div className="deneme-hata">{yanlis ? m('deneme.yanlis') : ''}</div>
        <div className="deneme-dugmeler">
          <button className="dugme" onClick={kapat}>
            {m('deneme.vazgec')}
          </button>
          <button className="dugme ana" onClick={dene}>
            {m('deneme.ac')}
          </button>
        </div>
      </div>
    </div>
  );
}
