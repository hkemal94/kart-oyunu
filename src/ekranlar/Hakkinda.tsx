import { useState, useSyncExternalStore } from 'react';
import { m, seciliDil, type MetinAnahtari } from '../metinler';
import { DENEME_GIRISI, denemeAcikMi, denemeAyarla, denemeKoduDene } from '../oyun/deneme';
import { bolumler, HUKUKI_SAYFALAR, LISANSLAR, sayfaBasligi, webAdresi, type HukukiSayfa } from '../hukuk/metinler';
import { MAGAZA, SURUM } from '../oyun/surum';
import { gizlilikSecenegiGerekli, gizlilikSecenekleriAc, reklamDinle } from '../reklam/reklam';
import { useGeriTusu } from './geriTusu';
import { YaziLogosu } from './YaziLogosu';

// Hakkında (çıkışa hazırlık, 8 Aralık 2026; Kemal: menüler en fazla bir alt seviye). Ayarlar'dan ve Ben'den açılan tek
// alt sayfa: oyunun adı, Kems Company, sürüm; gizlilik politikası, kullanım koşulları, KVKK aydınlatma metni, lisanslar
// ve emeği geçenler, destek e-postası. Metinler sayfanın içinde açılır kapanır (yeni sayfa açılmaz). Hukuki metinler
// taslak (src/hukuk/metinler.ts). Gizli deneme girişi iki aşamalı (Kemal, 13 Aralık 2026; 7 dokunuş kalktı): Sürüm
// satırı öbür satırlar gibi açılır, içinde "Deneme kodu" düğmesi; ona basınca kod alanı ve "Aç" gelir (src/oyun/deneme.ts).
// Mağaza derlemesinde (VITE_DENEME_GIRISI=kapali; docs/deneme-girisi.md) Sürüm satırı düz yazıdır, giriş pakette yok.

type Acik = HukukiSayfa | 'lisanslar' | 'surum' | null;

const Ok = ({ acik }: { acik: boolean }) => (
  <svg className={`simge ${acik ? 'acik' : ''}`} viewBox="0 0 16 16" aria-hidden="true">
    <path d="M6 3.5 10.5 8 6 12.5" />
  </svg>
);

export function HakkindaIcerik() {
  const [acik, setAcik] = useState<Acik>(null);
  const [deneme, setDeneme] = useState(() => denemeAcikMi(localStorage));
  // Google'ın onay formu gerektiren yerde (Avrupa) seçim buradan değiştirilir; öbür yerlerde ve web'de satır yok
  const gizlilikSecenegi = useSyncExternalStore(reklamDinle, gizlilikSecenegiGerekli);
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
        <h2 className="hakkinda-ad">
          <YaziLogosu zemin="tema" />
        </h2>
        {/* Oyunun tanıtıcı satırı (Kemal, 15 Kasım) ve şirket */}
        <p className="hakkinda-alt">{m('acilis.altYazi')}</p>
        <p className="hakkinda-sirket">{m('hakkinda.sirket')}</p>
        {/* İmza satırı (10 Aralık 2026, Kemal: her yerde tek tip yazım "Düzada"; metin Kemal'in) */}
        <p className="hakkinda-imza">{m('marka.imza')}</p>
        <p className="ben-metin">{m(MAGAZA ? 'ben.hakkinda.magaza' : 'ben.hakkinda.yerTutucu')}</p>
      </div>

      <section className="ben-bolum liste">
        {/* Sürüm satırı. Deneme modu kapalıyken öbür satırlar gibi açılır: içinde "Deneme kodu" düğmesi (gizli deneme
            girişinin ilk aşaması); açıkken ve mağaza derlemesinde düz satırdır; açıkken altında "Deneme modu açık · Kapat". */}
        {!DENEME_GIRISI || deneme ? (
          <div className="ben-satir surum-satiri" data-deneme="surum-satiri">
            <span>{m('ayar.surum')}</span>
            <b>{SURUM}</b>
          </div>
        ) : (
          <div className="hakkinda-oge">
            <button
              className="ben-satir hakkinda-satir surum-satiri"
              data-deneme="surum-satiri"
              aria-expanded={acik === 'surum'}
              onClick={() => ac('surum')}
            >
              <span>{m('ayar.surum')}</span>
              <span className="surum-sag">
                <b>{SURUM}</b>
                <Ok acik={acik === 'surum'} />
              </span>
            </button>
            {DENEME_GIRISI && acik === 'surum' && (
              <DenemeGirisi
                acildi={() => {
                  setAcik(null);
                  setDeneme(true);
                }}
              />
            )}
          </div>
        )}
        {DENEME_GIRISI && deneme && (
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
                  <a href={webAdresi(s, seciliDil())} target="_blank" rel="noopener">
                    {m('hakkinda.webdeAc')}
                  </a>
                </p>
              </div>
            )}
          </div>
        ))}
        {gizlilikSecenegi && (
          <button className="ben-satir hakkinda-satir" data-reklam="gizlilik-secenekleri" onClick={() => void gizlilikSecenekleriAc()}>
            <span>{m('hakkinda.gizlilikSecenekleri')}</span>
            <Ok acik={false} />
          </button>
        )}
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

    </div>
  );
}

// Sürüm satırının içi: önce yalnız "Deneme kodu" düğmesi; basınca kod alanı ve "Aç" gelir. Doğru kodda bu telefon
// deneme olur. Yanlış kodda alan sessizce kapanır, düğme geri gelir (hata yazısı yok; DK Lite'taki gibi).
function DenemeGirisi({ acildi }: { acildi: () => void }) {
  const [alanAcik, setAlanAcik] = useState(false);
  const [kod, setKod] = useState('');
  const dene = () => {
    if (denemeKoduDene(localStorage, kod)) acildi();
    else {
      setKod('');
      setAlanAcik(false);
    }
  };
  return (
    <div className="deneme-alan" data-deneme="deneme-alan">
      {alanAcik ? (
        <>
          <p className="deneme-not">{m('deneme.kodNot')}</p>
          <div className="deneme-sira">
            <input
              className="deneme-giris"
              data-deneme="kod-alani"
              type="password"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              autoFocus
              aria-label={m('deneme.kodBaslik')}
              value={kod}
              onChange={(e) => setKod(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') dene();
              }}
            />
            <button className="dugme ana" data-deneme="kod-ac" onClick={dene}>
              {m('deneme.ac')}
            </button>
          </div>
        </>
      ) : (
        <button className="dugme deneme-dugme" data-deneme="kod-dugmesi" onClick={() => setAlanAcik(true)}>
          {m('deneme.kodBaslik')}
        </button>
      )}
    </div>
  );
}
