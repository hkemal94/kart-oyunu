import { useState } from 'react';
import { m, seciliDil, type MetinAnahtari } from '../metinler';
import { ANIMASYONLAR, DILLER, MASA_RENKLERI, TEMALAR, YAZI_BOYLARI, type OyuncuAyarlari } from '../oyun/oyuncuAyarlari';
import { OZEL_SECENEKLER } from '../oyun/ozellestirme';
import { HakkindaIcerik } from './Hakkinda';
import { NasilOynanir } from './Album';
import { MAGAZA } from '../oyun/surum';
import { Kagit, Simge } from './kaliplar';

// Ayarlar (Kemal, 30 Aralık 2026: yeni ekran düzeni; belge 2, "Ayarlar"). Kalıbı Kâğıt: ana ekrandaki düğmeden ve Mola'dan
// aynı kâğıt açılır; geri oku (ya da telefonun geri tuşu, boşluğa dokunma) geldiği yere döner. Değişiklik anında geçerli olur
// ve telefonda saklanır (src/oyun/oyuncuAyarlari.ts). İlk sayfa: Müzik, Efektler, Ses seviyesi, Titreşim; altında beş satır,
// her biri kâğıdın içinde tek alt sayfa açar (Kemal, 8 Aralık 2026: en fazla bir alt seviye): Nasıl oynanır · Görünüm (tema,
// yazı boyu, animasyonları azalt) · Masa düzeni (sol el, sayaçlar, puan, koyulaştır, masa rengi, Deste kısayolu) · Dil ·
// Hakkında (sürüm, gizlilik, koşullar, KVKK, lisanslar, destek). Ses ve titreşim src/ses/'e bağlı; kart sesleri var
// (25 Aralık 2026), müzik dosyası yok: Müzik satırında "Müzik yakında" yazar.

type Anahtar = 'ses' | 'mahalleSesi' | 'titresim' | 'solEl' | 'sayaclariGizle' | 'puaniGoster' | 'koyulastir';
type AltSayfa = 'nasil' | 'gorunum' | 'masa' | 'dil' | 'hakkinda';
const BASLIK: Record<AltSayfa, MetinAnahtari> = { nasil: 'ben.nasil', gorunum: 'ayar.bolum.gorunum', masa: 'ayar.masaDuzeni', dil: 'ayar.bolum.dil', hakkinda: 'ayar.hakkinda' };

interface Ozellik {
  ayarlar: OyuncuAyarlari;
  degistir: (yeni: Partial<OyuncuAyarlari>) => void;
  kapat: () => void;
  ozelAc: () => void; // Deste (Özelleştirme; deste seçimi orada)
}

export function Ayarlar({ ayarlar, degistir, kapat, ozelAc }: Ozellik) {
  const [sayfa, setSayfa] = useState<AltSayfa | null>(null);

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
  // Seçenek düğmeleri (tema, yazı boyu, animasyon)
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
  const kapi = (s: AltSayfa, deger?: string) => (
    <button type="button" className="ayar-satiri ayar-kisayol" data-sayfa={s} onClick={() => setSayfa(s)}>
      <span className="ayar-yazi">
        <span>{m(BASLIK[s])}</span>
      </span>
      {deger && <span className="ayar-deger">{deger}</span>}
      <Simge ad="ileri" />
    </button>
  );
  const dil = seciliDil();

  return (
    <Kagit
      baslik={m(sayfa ? BASLIK[sayfa] : 'ayar.baslik')}
      kapat={kapat}
      geri={sayfa ? () => setSayfa(null) : kapat}
      sayfa={sayfa ?? 'ayarlar'}
      sinif="ayar-kagidi"
    >
      {sayfa === null && (
        <>
          {/* Ses (8 Aralık 2026): müzik ve efekt ayrı kanal, ortak seviye. Müzik dosyası yok; satır bunu söyler. */}
          <section className="ayar-bolum">
            {/* Müzik dosyası gelene kadar: kapalı görünür, soluk, basılamaz (Kemal, 30 Aralık 2026: çalışır gibi gösterilmez).
                Kayıtlı tercih (ayarlar.mahalleSesi) okunmaz ve değişmez; müzik gelince anahtar eski tercihle açılır. */}
            <label className="ayar-satiri kullanilamaz">
              <span className="ayar-yazi">
                <span>{m('ayar.mahalleSesi')}</span>
                <small>{m('ayar.sesYakinda')}</small>
              </span>
              <input type="checkbox" role="switch" className="anahtar" checked={false} disabled aria-disabled="true" aria-label={`${m('ayar.mahalleSesi')}: ${m('ayar.kullanilamiyor')}`} readOnly />
            </label>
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
            {satir('titresim', MAGAZA ? undefined : 'ayar.titresim.not')}
          </section>
          <section className="ayar-bolum kapilar">
            {kapi('nasil')}
            {kapi('gorunum')}
            {kapi('masa')}
            {kapi('dil', m(`ayar.dil.${dil}` as MetinAnahtari))}
            {kapi('hakkinda')}
          </section>
        </>
      )}

      {sayfa === 'nasil' && <NasilOynanir />}

      {/* Görünüm: tema (8 Aralık 2026; masa kendi renginde), yazı boyu ve animasyonları azalt */}
      {sayfa === 'gorunum' && (
        <section className="ayar-bolum">
          {secim('tema', TEMALAR, 'ayar.tema.aciklama')}
          {secim('yaziBoyu', YAZI_BOYLARI, 'ayar.yaziBoyu.aciklama')}
          {secim('animasyon', ANIMASYONLAR, 'ayar.animasyon.aciklama')}
        </section>
      )}

      {sayfa === 'masa' && (
        <section className="ayar-bolum">
          {satir('solEl', 'ayar.solEl.aciklama')}
          {satir('sayaclariGizle', 'ayar.sayaclariGizle.aciklama')}
          {satir('puaniGoster', 'ayar.puaniGoster.aciklama')}
          {satir('koyulastir', 'ayar.koyulastir.aciklama')}
          {/* Masa rengi (Kemal, 5 Aralık): yalnız renk örnekleri, ad yok; Deste → Masa'da da aynı seçim */}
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
          <button type="button" className="ayar-satiri ayar-kisayol deste-kisayolu" onClick={ozelAc}>
            <span className="ayar-yazi">
              <span>{m('ayar.deste')}</span>
              <small>{m('ayar.desteKisayol')}</small>
            </span>
            <Simge ad="ileri" />
          </button>
        </section>
      )}

      {sayfa === 'dil' && (
        <section className="ayar-bolum">
          <div className="ayar-secim">
            <div className="secenekler dikey" role="radiogroup" aria-label={m('ayar.bolum.dil')}>
              {DILLER.map((d) => (
                <button key={d} role="radio" aria-checked={d === dil} className={d === dil ? 'secili' : ''} onClick={() => degistir({ dil: d })} lang={d}>
                  {m(`ayar.dil.${d}` as MetinAnahtari)}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {sayfa === 'hakkinda' && <HakkindaIcerik />}
    </Kagit>
  );
}
