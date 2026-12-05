import { m, seciliDil, type MetinAnahtari } from '../metinler';
import { DILLER, MASALAR, MASA_RENKLERI, type OyuncuAyarlari } from '../oyun/oyuncuAyarlari';

// Ayarlar (yol haritası 5; belge 2, "Ayarlar"). Oyun seçiminden ve masadaki küçük düğmeden açılır;
// masanın üstüne gelir, kapanınca el kaldığı yerden sürer. Değişiklik anında geçerli olur ve
// telefonun tarayıcısında saklanır (src/oyun/oyuncuAyarlari.ts). Ses ve titreşim ses paketiyle
// (12. paket) çalışacak; anahtarları şimdiden duruyor, yanında "ses paketi gelince" yazıyor.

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

  return (
    <div className="ayarlar-katman" onClick={kapat}>
      <main className="ayarlar" role="dialog" aria-label={m('ayar.baslik')} onClick={(e) => e.stopPropagation()}>
        <header className="ayarlar-ust">
          <h1>{m('ayar.baslik')}</h1>
          <button className="dugme ana" onClick={kapat}>
            {m('ayar.tamam')}
          </button>
        </header>

        <section className="ayar-bolum">
          <h2>{m('ayar.bolum.ses')}</h2>
          {satir('ses', 'ayar.sesPaketi')}
          {satir('mahalleSesi', 'ayar.sesPaketi')}
          {satir('titresim', 'ayar.sesPaketi')}
        </section>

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
              {MASALAR.map((r, i) => (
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
      </main>
    </div>
  );
}
