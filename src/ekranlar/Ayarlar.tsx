import { useLayoutEffect, useRef, useState } from 'react';
import { m, seciliDil, type MetinAnahtari } from '../metinler';
import { ANIMASYONLAR, DILLER, MASA_RENKLERI, TEMALAR, YAZI_BOYLARI, type OyuncuAyarlari } from '../oyun/oyuncuAyarlari';
import { OZEL_SECENEKLER } from '../oyun/ozellestirme';
import { HakkindaIcerik } from './Hakkinda';
import { MAGAZA } from '../oyun/surum';
import { useGeriTusu } from './geriTusu';

// Ayarlar (yol haritası 5; belge 2, "Ayarlar"). Oyun seçiminden, Ben'den ve masadaki küçük düğmeden açılır;
// masanın üstüne gelir, kapanınca el kaldığı yerden sürer. Değişiklik anında geçerli olur ve telefonun tarayıcısında
// saklanır (src/oyun/oyuncuAyarlari.ts). Çıkışa hazırlık (8 Aralık 2026; Kemal: gruplu, kompakt, en fazla bir alt
// seviye): Ses (müzik, efektler, ses seviyesi) · Titreşim · Görünüm (tema, yazı boyu, animasyonları azalt) · Masa ·
// Dil · Hakkında (alt sayfa). Ses ve titreşim src/ses/ses.ts'e bağlı; ses dosyası yokken anahtarlar çalışır ama
// oyun sessizdir ("Sesler yakında"). Sürüm ve gizli deneme anahtarı Hakkında'da.

type Anahtar = 'ses' | 'mahalleSesi' | 'titresim' | 'solEl' | 'sayaclariGizle' | 'puaniGoster' | 'koyulastir';

interface Ozellik {
  ayarlar: OyuncuAyarlari;
  degistir: (yeni: Partial<OyuncuAyarlari>) => void;
  kapat: () => void;
  ozelAc: () => void; // Özelleştirme (deste seçimi orada)
}

const Ok = ({ geri }: { geri?: boolean }) => (
  <svg className="simge" viewBox="0 0 16 16" aria-hidden="true">
    <path d={geri ? 'M10 3.5 5.5 8 10 12.5' : 'M6 3.5 10.5 8 6 12.5'} />
  </svg>
);

export function Ayarlar({ ayarlar, degistir, kapat, ozelAc }: Ozellik) {
  const [sayfa, setSayfa] = useState<'ayarlar' | 'hakkinda'>('ayarlar');
  const hakkindaAcik = sayfa === 'hakkinda';
  // Sayfa değişince baştan görünür; yoksa Hakkında kaydırılmış açılıyor, "Geri" ve "Tamam" üstte kalıyordu (23 Aralık 2026)
  const kutu = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (kutu.current) kutu.current.scrollTop = 0;
  }, [sayfa]);
  // Telefonun geri tuşu önce Hakkında'dan Ayarlar'a döner
  useGeriTusu(() => setSayfa('ayarlar'), hakkindaAcik);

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
  // Seçenek düğmeleri (tema, yazı boyu, animasyon, dil)
  const secim = <K extends 'tema' | 'yaziBoyu' | 'animasyon'>(alan: K, liste: readonly OyuncuAyarlari[K][], aciklama: MetinAnahtari) => (
    <div className="ayar-secim">
      <span className="ayar-yazi">
        <span>{m(`ayar.${alan}` as MetinAnahtari)}</span>
        <small>{m(aciklama)}</small>
      </span>
      <div className="secenekler" role="radiogroup" aria-label={m(`ayar.${alan}` as MetinAnahtari)}>
        {liste.map((d) => (
          <button
            key={String(d)}
            role="radio"
            aria-checked={ayarlar[alan] === d}
            className={ayarlar[alan] === d ? 'secili' : ''}
            onClick={() => degistir({ [alan]: d } as Partial<OyuncuAyarlari>)}
          >
            {m(`ayar.${alan}.${d}` as MetinAnahtari)}
          </button>
        ))}
      </div>
    </div>
  );
  const dil = seciliDil();

  return (
    <div className="ayarlar-katman" onClick={kapat}>
      <main className="ayarlar" ref={kutu} role="dialog" aria-label={m(hakkindaAcik ? 'ayar.hakkinda' : 'ayar.baslik')} onClick={(e) => e.stopPropagation()}>
        <header className="ayarlar-ust">
          {hakkindaAcik ? (
            <button className="geri-dugmesi" onClick={() => setSayfa('ayarlar')}>
              <Ok geri />
              {m('ben.geri')}
            </button>
          ) : (
            <h1>{m('ayar.baslik')}</h1>
          )}
          <button className="dugme ana" onClick={kapat}>
            {m('ayar.tamam')}
          </button>
        </header>

        {hakkindaAcik ? (
          <>
            <h1 className="ayarlar-alt-baslik">{m('ayar.hakkinda')}</h1>
            <HakkindaIcerik />
          </>
        ) : (
          <>
            {/* Ses (8 Aralık 2026): müzik ve efekt ayrı kanal, ortak seviye; ses dosyası gelene kadar sessiz */}
            <section className="ayar-bolum">
              <h2>{m('ayar.bolum.ses')}</h2>
              {satir('mahalleSesi')}
              {satir('ses')}
              <label className="ayar-satiri ses-seviyesi">
                <span className="ayar-yazi">
                  <span>{m('ayar.sesSeviyesi')}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={ayarlar.sesSeviyesi}
                  aria-label={m('ayar.sesSeviyesi')}
                  onChange={(e) => degistir({ sesSeviyesi: Number(e.target.value) })}
                />
              </label>
              <small className="ayar-not">{m('ayar.sesYakinda')}</small>
            </section>

            <section className="ayar-bolum">
              <h2>{m('ayar.bolum.titresim')}</h2>
              {satir('titresim')}
              {!MAGAZA && <small className="ayar-not">{m('ayar.titresim.not')}</small>}
            </section>

            {/* Görünüm: tema (8 Aralık 2026; masa kendi renginde), yazı boyu ve animasyonları azalt (çıkışa hazırlık) */}
            <section className="ayar-bolum">
              <h2>{m('ayar.bolum.gorunum')}</h2>
              {secim('tema', TEMALAR, 'ayar.tema.aciklama')}
              {secim('yaziBoyu', YAZI_BOYLARI, 'ayar.yaziBoyu.aciklama')}
              {secim('animasyon', ANIMASYONLAR, 'ayar.animasyon.aciklama')}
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
              {/* Deste seçimi Özelleştirme'de (Kemal, 1 Aralık 2026); burada kısayol */}
              <button className="ayar-satiri ayar-kisayol" onClick={ozelAc}>
                <span className="ayar-yazi">
                  <span>{m('ayar.deste')}</span>
                  <small>{m('ayar.desteKisayol')}</small>
                </span>
                <Ok />
              </button>
            </section>

            <section className="ayar-bolum">
              <h2>{m('ayar.bolum.dil')}</h2>
              <div className="ayar-secim">
                <div className="secenekler">
                  {DILLER.map((d) => (
                    <button key={d} className={d === dil ? 'secili' : ''} onClick={() => degistir({ dil: d })} lang={d}>
                      {m(`ayar.dil.${d}` as MetinAnahtari)}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Hakkında: tek alt sayfa (sürüm, gizlilik, koşullar, KVKK, lisanslar, destek) */}
            <section className="ayar-bolum">
              <button className="ayar-satiri ayar-kisayol" onClick={() => setSayfa('hakkinda')}>
                <span className="ayar-yazi">
                  <span>{m('ayar.hakkinda')}</span>
                  <small>{m('ayar.hakkinda.aciklama')}</small>
                </span>
                <Ok />
              </button>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
