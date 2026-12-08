import { useState } from 'react';
import { m, seciliDil, type MetinAnahtari } from '../metinler';
import { denemeAcikMi, denemeAyarla, denemeKoduDene, dokunusSayaci } from '../oyun/deneme';
import { DILLER, MASA_RENKLERI, TEMALAR, type OyuncuAyarlari } from '../oyun/oyuncuAyarlari';
import { OZEL_SECENEKLER } from '../oyun/ozellestirme';
import { useGeriTusu } from './geriTusu';

// Ayarlar (yol haritası 5; belge 2, "Ayarlar"). Oyun seçiminden ve masadaki küçük düğmeden açılır;
// masanın üstüne gelir, kapanınca el kaldığı yerden sürer. Değişiklik anında geçerli olur ve
// telefonun tarayıcısında saklanır (src/oyun/oyuncuAyarlari.ts). Ses ve titreşim ses paketiyle
// (12. paket) çalışacak. 1.0'da (Kemal, 7 Aralık 2026) Ses, Mahalle sesi ve Titreşim anahtarları ekranda
// görünmez; kodu ve kaydı duruyor, ses gelince SES_GORUNUR true yapılır.

const SES_GORUNUR = false;

type Anahtar = 'ses' | 'mahalleSesi' | 'titresim' | 'solEl' | 'sayaclariGizle' | 'puaniGoster' | 'koyulastir';

interface Ozellik {
  ayarlar: OyuncuAyarlari;
  degistir: (yeni: Partial<OyuncuAyarlari>) => void;
  kapat: () => void;
  ozelAc: () => void; // Özelleştirme (deste seçimi orada)
}

export function Ayarlar({ ayarlar, degistir, kapat, ozelAc }: Ozellik) {
  const satir = (anahtar: Anahtar, aciklama?: MetinAnahtari) => {
    const ad = `ayar.${anahtar}` as MetinAnahtari;
    return (
      <label className="ayar-satiri">
        <span className="ayar-yazi">
          <span>{m(ad)}</span>
          {aciklama && <small>{m(aciklama)}</small>}
        </span>
        <input
          type="checkbox"
          role="switch"
          className="anahtar"
          checked={ayarlar[anahtar]}
          onChange={(e) => degistir({ [anahtar]: e.target.checked })}
        />
      </label>
    );
  };
  const dil = seciliDil();
  // Gizli deneme anahtarı (Kemal, 5 Aralık 2026; src/oyun/deneme.ts)
  const [deneme, setDeneme] = useState(() => denemeAcikMi(localStorage));
  const [kodAcik, setKodAcik] = useState(false);
  const [dokun] = useState(dokunusSayaci);

  return (
    <div className="ayarlar-katman" onClick={kapat}>
      <main className="ayarlar" role="dialog" aria-label={m('ayar.baslik')} onClick={(e) => e.stopPropagation()}>
        <header className="ayarlar-ust">
          <h1>{m('ayar.baslik')}</h1>
          <button className="dugme ana" onClick={kapat}>
            {m('ayar.tamam')}
          </button>
        </header>

        {SES_GORUNUR && (
          <section className="ayar-bolum">
            <h2>{m('ayar.bolum.ses')}</h2>
            {satir('ses', 'ayar.sesPaketi')}
            {satir('mahalleSesi', 'ayar.sesPaketi')}
            {satir('titresim', 'ayar.sesPaketi')}
          </section>
        )}

        <section className="ayar-bolum">
          <h2>{m('ayar.bolum.masa')}</h2>
          {satir('solEl', 'ayar.solEl.aciklama')}
          {satir('sayaclariGizle', 'ayar.sayaclariGizle.aciklama')}
          {satir('puaniGoster', 'ayar.puaniGoster.aciklama')}
          {satir('koyulastir', 'ayar.koyulastir.aciklama')}
          {/* Masa rengi (Kemal, 5 Aralık): yalnız renk örnekleri, ad yok; Özelleştirme → Masa'da da aynı seçim */}
          <div className="ayar-satiri masa-rengi">
            <span className="ayar-yazi">
              <span>{m('ayar.masaRengi')}</span>
              <small>{m('ayar.masaRengi.aciklama')}</small>
            </span>
            <div className="renk-ornekleri" role="radiogroup" aria-label={m('ayar.masaRengi')}>
              {/* Yalnız kozmetik kataloğunda oyunda olan renkler (8 Aralık 2026) */}
              {OZEL_SECENEKLER.masa.map(({ id: r }, i) => (
                <button
                  key={r}
                  role="radio"
                  aria-checked={ayarlar.masa === r}
                  aria-label={m('ozel.masa.renk', i + 1)}
                  className={`renk-ornegi ${ayarlar.masa === r ? 'secili' : ''}`}
                  style={{ background: MASA_RENKLERI[r] }}
                  onClick={() => degistir({ masa: r })}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Tema (Kemal, 8 Aralık 2026): Açık, Koyu, Sistem (varsayılan); menü ekranları için, masa kendi renginde */}
        <section className="ayar-bolum">
          <h2>{m('ayar.bolum.gorunum')}</h2>
          <div className="ayar-secim">
            <span className="ayar-yazi">
              <span>{m('ayar.tema')}</span>
              <small>{m('ayar.tema.aciklama')}</small>
            </span>
            <div className="secenekler" role="radiogroup" aria-label={m('ayar.tema')}>
              {TEMALAR.map((t) => (
                <button key={t} role="radio" aria-checked={ayarlar.tema === t} className={ayarlar.tema === t ? 'secili' : ''} onClick={() => degistir({ tema: t })}>
                  {m(`ayar.tema.${t}` as MetinAnahtari)}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="ayar-bolum">
          <h2>{m('ayar.bolum.dil')}</h2>
          <div className="ayar-secim">
            <span>{m('ayar.dil')}</span>
            <div className="secenekler">
              {DILLER.map((d) => (
                <button key={d} className={d === dil ? 'secili' : ''} onClick={() => degistir({ dil: d })} lang={d}>
                  {m(`ayar.dil.${d}` as MetinAnahtari)}
                </button>
              ))}
            </div>
          </div>
          {/* Deste seçimi Özelleştirme'ye taşındı (Kemal, 1 Aralık 2026); burada kısayol */}
          <button className="ayar-satiri ayar-kisayol" onClick={ozelAc}>
            <span className="ayar-yazi">
              <span>{m('ayar.deste')}</span>
              <small>{m('ayar.desteKisayol')}</small>
            </span>
            <svg className="simge" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 3.5 10.5 8 6 12.5" />
            </svg>
          </button>
        </section>

        {/* Sürüm satırı: 7 kez art arda dokununca gizli deneme kodu penceresi */}
        <section className="ayar-bolum">
          <div
            className="ayar-satiri surum-satiri"
            data-deneme="surum-satiri"
            onClick={() => {
              if (dokun() && !deneme) setKodAcik(true);
            }}
          >
            <span className="ayar-yazi">
              <span>{m('ayar.surum')}</span>
            </span>
            <b>{m('ayar.surumNo')}</b>
          </div>
          {deneme && (
            <div className="ayar-satiri deneme-satiri" data-deneme="deneme-acik">
              <span className="ayar-yazi">
                <span>{m('deneme.acik')}</span>
              </span>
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
        </section>
      </main>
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
