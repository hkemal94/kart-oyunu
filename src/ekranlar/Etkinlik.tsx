import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useGeriTusu } from './geriTusu';
import { m, type MetinAnahtari } from '../metinler';
import { KartYuzu } from '../kart/KartYuzu';
import { EtkinlikArkasi } from '../kart/etkinlikArkalari';
import { etkinlikArkasi, type Deste } from '../oyun/oyuncuAyarlari';
import { oyundaMi } from '../oyun/kozmetikKatalogu';
import { tarihtenBugun } from '../oyun/gunluk';
import { odulVer } from '../oyun/odul';
import {
  acilanArkalar,
  acilanKareler,
  ayniKareMi,
  ETKINLIKLER,
  etkinlikOku,
  etkinlikYarimElOku,
  etkinlikYaz,
  gecmisEl,
  KARE_SAYISI,
  kareAc,
  kareBedeli,
  kareler,
  kalanSure,
  NOKTA,
  takvim,
  yarimKareler,
  type Donem,
  type EtkinlikEli,
  type Kare,
  ZORLUK_OYUNLARI,
} from '../oyun/etkinlik';
import { EtkinlikSimgesi } from './etkinlikSimgesi';
import { tarihYazisi } from './Gunluk';

// Kulüp etkinliği ekranları (yol haritası 9; belge 8.2; Kemal'in cevapları, 1 Aralık 2026). Kurallar
// src/oyun/etkinlik.ts'te. Burada: ana ekran ve Mücadeleler'deki etkinlik kartı, etkinlik ekranı (yana
// kaydırılan kartlar, 4×5 kilitli renkli kareler, "Nasıl çalışır"), masada kazanınca kare açma, Ben →
// Ödüller → Kart arkaları. Etkinlikler ekranda yalnız sırasıyla anılır; kart arkalarının görseli gelene
// kadar kodla çizilen yer tutucu (src/kart/etkinlikArkalari.tsx).

const ZORLUK_ADI: Record<Kare['zorluk'], MetinAnahtari> = { kolay: 'etkinlik.kolay', orta: 'etkinlik.orta', zor: 'etkinlik.zor' };

// Kalan süre: "8 gün 4 sa"; son gün "5 sa 12 dk"
export function sureYazisiUzun(bitis: number, simdi: number) {
  const k = kalanSure(bitis, simdi);
  return k.gun > 0 ? m('etkinlik.kalanGun', k.gun, k.saat) : m('etkinlik.kalanSaat', k.saat, k.dakika);
}
const kisaSure = (bitis: number, simdi: number) => {
  const k = kalanSure(bitis, simdi);
  return k.gun > 0 ? m('etkinlik.kisaGun', k.gun) : m('etkinlik.kisaSaat', k.saat);
};

export const oyunYazisi = (k: Kare) =>
  `${m(k.oyun === 'spider' ? 'secim.spider' : 'secim.klasik')} · ${m(k.oyun === 'spider' ? 'secim.renk' : 'secim.cekme', k.oyunZorluk)}`;

// ---------------------------------------------------------------------------------------------
// Masada: etkinlik eli kazanılınca kare açılır (geçmiş etkinlikte iki elin ilki kareyi yarım doldurur).
export interface EtkinlikSonucu {
  no: number;
  acildi: boolean;
  yarimDoldu: boolean;
  tamamlandi: boolean;
  odul: number; // iki cebe de eklenen hak: yalnız etkinlik bu kareyle bitince
}

export function useEtkinlikKaresi(etkinlik: EtkinlikEli | undefined, kazandi: boolean) {
  const [sonuc, setSonuc] = useState<EtkinlikSonucu | null>(null);
  const yazildi = useRef(false);
  useEffect(() => {
    if (!etkinlik || !kazandi) {
      yazildi.current = false;
      setSonuc(null);
      return;
    }
    if (yazildi.current) return;
    yazildi.current = true;
    const s = kareAc(etkinlikOku(localStorage), etkinlik.no, etkinlik.kare, Date.now());
    if (s.acildi || s.yarimDoldu) etkinlikYaz(localStorage, s.kayit);
    const odul = odulVer(localStorage, s.tamamlandi ? ['etkinlik'] : []);
    setSonuc({ no: etkinlik.no, acildi: s.acildi, yarimDoldu: s.yarimDoldu, tamamlandi: s.tamamlandi, odul });
  }, [kazandi]);
  return sonuc;
}

// ---------------------------------------------------------------------------------------------
// Ana ekran ve Mücadeleler'deki kart: kalan gün, açılan kare x/20 ve "Oyna"; dokununca etkinlik ekranı.
export function EtkinlikKarti({ ac, sinif = '' }: { ac: () => void; sinif?: string }) {
  const simdi = Date.now();
  const k = etkinlikOku(localStorage);
  const t = takvim(k, simdi);
  if (!t.etkin)
    return (
      <button className={`ana-kart etkinlik-kart ${sinif}`} onClick={ac}>
        <span className="ana-kart-ust">
          <EtkinlikSimgesi />
          <span className="ana-kart-ad">{m('ana.etkinlik')}</span>
        </span>
        <small className="soluk">{m('etkinlik.siradakiYakinda')}</small>
      </button>
    );
  const no = t.etkin.no;
  return (
    <button className={`ana-kart etkinlik-kart ${sinif}`} onClick={ac}>
      <span className="ana-kart-ust">
        <EtkinlikSimgesi />
        <span className="ana-kart-ad">{m('ana.etkinlik')}</span>
      </span>
      <span className="etkinlik-kart-bilgi">
        <span>{kisaSure(t.etkin.bitis, simdi)}</span>
        <span>{m('etkinlik.kareSayisi', acilanKareler(k, no).length, KARE_SAYISI)}</span>
      </span>
      <small>{m('gunluk.oyna')}</small>
    </button>
  );
}

// ---------------------------------------------------------------------------------------------
// Etkinlik ekranı

interface Ozellik {
  geri: () => void;
  oyna: (el: EtkinlikEli, kare: Kare) => void;
  deste: Deste;
  kullan: (no: number) => void;
}

type Slayt = { tur: 'donem'; donem: Donem } | { tur: 'sirada'; no: number };

// Kartın genişliği ekrana göre: başlık, noktalar ve alttaki satırlar sığsın
function useKartEni() {
  const hesapla = () => Math.round(Math.max(150, Math.min(300, window.innerWidth * 0.74, (window.innerHeight - 320) / 1.42)));
  const [en, setEn] = useState(hesapla);
  useEffect(() => {
    const d = () => setEn(hesapla());
    window.addEventListener('resize', d);
    return () => window.removeEventListener('resize', d);
  }, []);
  return en;
}

export function EtkinlikEkrani({ geri, oyna, deste, kullan }: Ozellik) {
  const simdi = Date.now();
  const kayit = etkinlikOku(localStorage);
  const t = takvim(kayit, simdi);
  const slaytlar: Slayt[] = [...t.donemler.map((donem) => ({ tur: 'donem' as const, donem })), ...(t.sirada ? [{ tur: 'sirada' as const, no: t.sirada }] : [])];
  const etkinSira = t.etkin ? t.donemler.indexOf(t.etkin) : Math.max(0, slaytlar.length - 1);
  const [sira, setSira] = useState(etkinSira);
  const [secili, setSecili] = useState<number | null>(null);
  const [bilgi, setBilgi] = useState(false);
  const serit = useRef<HTMLDivElement>(null);
  const en = useKartEni();
  const yarim = etkinlikYarimElOku(localStorage);

  const git = (i: number, yumusak = true) => {
    const s = serit.current;
    const hedef = s?.children[i] as HTMLElement | undefined;
    if (!s || !hedef) return;
    s.scrollTo({ left: hedef.offsetLeft - (s.clientWidth - hedef.clientWidth) / 2, behavior: yumusak ? 'smooth' : 'auto' });
  };
  useLayoutEffect(() => git(etkinSira, false), []);
  const kaydi = () => {
    const s = serit.current;
    if (!s) return;
    const orta = s.scrollLeft + s.clientWidth / 2;
    let en = 0;
    Array.from(s.children).forEach((c, i) => {
      const e = c as HTMLElement;
      const ek = s.children[en] as HTMLElement;
      if (Math.abs(e.offsetLeft + e.clientWidth / 2 - orta) < Math.abs(ek.offsetLeft + ek.clientWidth / 2 - orta)) en = i;
    });
    if (en !== sira) {
      setSira(en);
      setSecili(null);
    }
  };

  const slayt = slaytlar[sira];

  return (
    <main className="etkinlik-ekrani">
      <header className="etkinlik-ust">
        <button className="etkinlik-ust-dugme" onClick={geri} aria-label={m('ben.geri')}>
          <svg className="simge" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M10 3.5 5.5 8 10 12.5" />
          </svg>
        </button>
        <h1>{m('ana.etkinlik')}</h1>
        <button className="etkinlik-ust-dugme" onClick={() => setBilgi(true)} aria-label={m('etkinlik.nasil')}>
          <svg className="simge" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="6.5" />
            <path d="M8 7.2v4M8 4.8v.1" />
          </svg>
        </button>
      </header>

      <p className="etkinlik-sure">
        {t.etkin ? (
          <>
            <small>{m('etkinlik.sonu', t.etkin.no)}</small>
            <strong>
              <svg className="simge" viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="8" cy="8" r="6.5" />
                <path d="M8 4.5V8l2.4 1.6" />
              </svg>
              {sureYazisiUzun(t.etkin.bitis, simdi)}
            </strong>
          </>
        ) : (
          <strong>{m('etkinlik.siradakiYakinda')}</strong>
        )}
      </p>

      <div className="etkinlik-serit" ref={serit} onScroll={kaydi} style={{ paddingInline: `calc(50% - ${en / 2}px)` }}>
        {slaytlar.map((s) => {
          const no = s.tur === 'donem' ? s.donem.no : s.no;
          return (
            <EtkinlikSlayti
              key={no}
              no={no}
              durum={s.tur === 'donem' ? s.donem.durum : 'sirada'}
              en={en}
              secili={s === slayt ? secili : null}
              sec={(i) => {
                if (s !== slayt) return;
                setSecili(i);
              }}
            />
          );
        })}
      </div>
      {slaytlar.length > 1 && (
        <div className="etkinlik-noktalar" aria-hidden="true">
          {slaytlar.map((_, i) => (
            <span key={i} className={i === sira ? 'secili' : ''} />
          ))}
        </div>
      )}

      {slayt && (
        <SlaytAlti
          slayt={slayt}
          secili={secili}
          deste={deste}
          kullan={kullan}
          devamMi={(e) => !!yarim && ayniKareMi(yarim, e)}
          oyna={oyna}
          etkineDon={() => git(etkinSira)}
        />
      )}

      {bilgi && <NasilCalisir kapat={() => setBilgi(false)} />}
    </main>
  );
}

function EtkinlikSlayti({ no, durum, en, secili, sec }: { no: number; durum: Donem['durum'] | 'sirada'; en: number; secili: number | null; sec: (i: number) => void }) {
  const kayit = etkinlikOku(localStorage);
  const e = ETKINLIKLER[no - 1];
  const acik = acilanKareler(kayit, no);
  const yarim = yarimKareler(kayit, no);
  const liste = kareler(no);
  const gecmis = durum === 'gecmis' ? gecmisEl(kayit, no) : null;
  return (
    <section className={`etkinlik-slayt ${durum}`} style={{ width: en }} aria-label={m('etkinlik.ad', no)}>
      <header className="etkinlik-slayt-ust">
        <strong>{m('etkinlik.ad', no)}</strong>
        <span>
          {gecmis
            ? m('etkinlik.elSayisi', gecmis.yapilan, gecmis.toplam)
            : durum === 'sirada'
              ? ''
              : m('etkinlik.kareSayisi', acik.length, KARE_SAYISI)}
        </span>
      </header>
      <small className="etkinlik-konu">{e.konuYazisi ? m(`etkinlik.konu.${no}` as MetinAnahtari) : ' '}</small>
      <div className="etkinlik-kart" style={{ width: en, height: Math.round(en * 1.42) }}>
        <EtkinlikArkasi no={no} stil={{ width: en, height: Math.round(en * 1.42), borderRadius: en * 0.07 }} />
        {(durum === 'etkin' || durum === 'gecmis') && (
          <div className="etkinlik-izgara" style={{ padding: Math.round(en * 0.05) }}>
            {liste.map((k, i) => {
              // Süresi bitmiş etkinlikte kalan kare ince lacivert çizgiyle ikiye bölünür, her kazanılan el bir
              // yarıyı açar (Kemal, 1 Aralık: A)
              const bedel = kareBedeli(kayit, no, i, durum);
              if (bedel === 0) return <span key={i} className="etkinlik-kare acik" />;
              const yarimMi = yarim.includes(i);
              return (
                <button
                  key={i}
                  className={`etkinlik-kare ${k.zorluk} ${durum === 'gecmis' ? 'iki' : ''} ${yarimMi ? 'yarim' : ''} ${secili === i ? 'secili' : ''}`}
                  onClick={() => sec(i)}
                  aria-pressed={secili === i}
                  aria-label={`${m(ZORLUK_ADI[k.zorluk])} · ${oyunYazisi(k)}`}
                >
                  <KilitSimgesi />
                  <span className="etkinlik-nokta" aria-hidden="true">
                    {Array.from({ length: NOKTA[k.zorluk] }, (_, n) => (
                      <i key={n} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        )}
        {durum === 'sirada' && (
          <div className="etkinlik-kilit">
            <KilitSimgesi />
            <span>{m('etkinlik.onceBunu')}</span>
          </div>
        )}
      </div>
    </section>
  );
}

const KilitSimgesi = () => (
  <svg className="simge etkinlik-kilit-simge" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M5 7V5.2a3 3 0 0 1 6 0V7" />
    <rect x="3.5" y="7" width="9" height="6.5" rx="1.2" />
  </svg>
);

function SlaytAlti({
  slayt,
  secili,
  deste,
  kullan,
  devamMi,
  oyna,
  etkineDon,
}: {
  slayt: Slayt;
  secili: number | null;
  deste: Deste;
  kullan: (no: number) => void;
  devamMi: (e: EtkinlikEli) => boolean;
  oyna: (el: EtkinlikEli, kare: Kare) => void;
  etkineDon: () => void;
}) {
  if (slayt.tur === 'sirada')
    return (
      <section className="etkinlik-alt">
        <p className="etkinlik-alt-satir">{m('etkinlik.onceBunu')}</p>
        <button className="dugme ikincil genis" onClick={etkineDon}>
          {m('etkinlik.etkineDon')}
        </button>
      </section>
    );
  const { donem } = slayt;
  const no = donem.no;
  if (donem.durum === 'bitti') {
    const biten = etkinlikOku(localStorage).biten[no];
    const kullaniliyor = deste === etkinlikArkasi(no);
    return (
      <section className="etkinlik-alt">
        <p className="etkinlik-alt-satir">
          {m('etkinlik.arkaAcildi')}
          {biten !== undefined && <small> · {tarihYazisi(tarihtenBugun(new Date(biten)))}</small>}
        </p>
        {/* Kozmetik kataloğunda oyundan çıkarılmış arka seçilemez (8 Aralık 2026) */}
        {oyundaMi('kartArkasi', etkinlikArkasi(no)) && (
          <button className={`dugme genis ${kullaniliyor ? 'ikincil' : 'ana'}`} onClick={() => kullan(no)} disabled={kullaniliyor}>
            {m(kullaniliyor ? 'etkinlik.kullaniliyor' : 'etkinlik.kullan')}
          </button>
        )}
      </section>
    );
  }
  const kare = secili === null ? null : kareler(no)[secili];
  const el = secili === null ? null : { no, kare: secili };
  return (
    <section className="etkinlik-alt">
      {donem.durum === 'gecmis' && <p className="etkinlik-alt-not">{m('etkinlik.suresiBitti')}</p>}
      <p className={`etkinlik-alt-satir ${kare ? kare.zorluk : ''}`}>
        {kare ? (
          <>
            <span className={`etkinlik-renk ${kare.zorluk}`} aria-hidden="true" />
            {m(ZORLUK_ADI[kare.zorluk])} · {oyunYazisi(kare)}
          </>
        ) : (
          m('etkinlik.kareSec')
        )}
      </p>
      <button className="dugme ana genis" disabled={!kare} onClick={() => kare && el && oyna(el, kare)}>
        {m(el && devamMi(el) ? 'gunluk.devam' : 'gunluk.oyna')}
      </button>
    </section>
  );
}

function NasilCalisir({ kapat }: { kapat: () => void }) {
  useGeriTusu(kapat); // telefonun geri tuşu pencereyi kapatır (8 Aralık 2026)
  return (
    <div className="oyun-sonu hizli" onClick={kapat}>
      <section className="oyun-sonu-kutu etkinlik-bilgi" role="dialog" aria-label={m('etkinlik.nasil')} onClick={(e) => e.stopPropagation()}>
        <h2>{m('etkinlik.nasil')}</h2>
        <ol>
          {(['etkinlik.nasil.1', 'etkinlik.nasil.2', 'etkinlik.nasil.3', 'etkinlik.nasil.4'] as const).map((a) => (
            <li key={a}>{m(a)}</li>
          ))}
        </ol>
        <p className="etkinlik-renkler">
          {(['kolay', 'orta', 'zor'] as const).map((z) => (
            <span key={z}>
              <span className={`etkinlik-renk ${z}`} aria-hidden="true" />
              <b>{m(ZORLUK_ADI[z])}</b>
              {/* Zorluğun oyun karşılığı (Kemal, 1 Aralık) */}
              <small>{ZORLUK_OYUNLARI[z].map((o) => oyunYazisi({ zorluk: z, ...o })).join(' / ')}</small>
            </span>
          ))}
        </p>
        <button className="dugme ana genis" onClick={kapat}>
          {m('ayar.tamam')}
        </button>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Ben → Ödüller → Kart arkaları (Kemal, 1 Aralık: Kartpostal koleksiyonu bu karta dönüştü).

// Yalnız kozmetik kataloğunda oyunda olan arkalar görünür (8 Aralık 2026)
const arkasiOyundaMi = (no: number) => oyundaMi('kartArkasi', etkinlikArkasi(no));

export function KartArkalariKarti({ ac }: { ac: () => void }) {
  const acilan = acilanArkalar(etkinlikOku(localStorage)).filter(arkasiOyundaMi);
  return (
    <button className="odul-karti arka-karti" onClick={ac}>
      <span>{m('ben.arkalar')}</span>
      <span className="arka-karti-seri" aria-hidden="true">
        {acilan.slice(-3).map((no) => (
          <KartYuzu key={no} kart={{ takim: 'maca', deger: 1, acik: false }} genislik={22} arka={etkinlikArkasi(no)} />
        ))}
      </span>
      <small>{acilan.length ? m('ben.arkalarSayi', acilan.length) : m('ben.arkalarBos')}</small>
    </button>
  );
}

export function KartArkalari() {
  const kayit = etkinlikOku(localStorage);
  return (
    <div className="arkalar">
      <div className="arkalar-izgara">
        {ETKINLIKLER.filter((e) => arkasiOyundaMi(e.no)).map((e) => {
          const biten = kayit.biten[e.no];
          return (
            <figure key={e.no} className={`arkalar-hucre ${biten === undefined ? 'kilitli' : ''}`}>
              <KartYuzu kart={{ takim: 'maca', deger: 1, acik: false }} genislik={64} arka={etkinlikArkasi(e.no)} />
              {biten === undefined && <KilitSimgesi />}
              <figcaption>
                {m('etkinlik.ad', e.no)}
                <small>{biten === undefined ? m('ozel.kilitli') : tarihYazisi(tarihtenBugun(new Date(biten)))}</small>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <p className="ben-not">{m('ben.arkalarNot')}</p>
    </div>
  );
}
