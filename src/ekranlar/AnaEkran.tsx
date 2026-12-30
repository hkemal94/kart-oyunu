import { YaziLogosu } from './YaziLogosu';
import { m } from '../metinler';
import type { SonSecim } from '../oyun/sonSecim';
import type { YarimEl } from '../oyun/yarimEl';
import { acilanKareler, etkinlikOku, KARE_SAYISI, takvim as etkinlikTakvimi } from '../oyun/etkinlik';
import { BuyukDugme, KaroDugme, Sahne, YuvarlakDugme } from './kaliplar';
import { ANA_YELPAZE, Yelpaze } from './Yelpaze';
import duzadaGames from '../assets/duzada-games-yatay-ters.svg';

// Ana ekran (Kemal, 30 Aralık 2026: yeni ekran düzeni; belge 2). Kalıbı Sahne: kart dizilişi ve oyunun logosu ekranı
// kaplar. Sağ üstte Albüm ve Ayarlar; altında, yalnız kulüp etkinliği sürerken, etkinlik hapı (açılan kare / kare sayısı).
// Altta büyük kiremit düğme: yarım el varsa "Devam et" ve o elin oyunu; yoksa "Oyna" ve son seçilen oyun (yeni el açar).
// Onun altında üç düğme: Yeni oyun, Günlük, Deste. En altta Düzada Games imzası. Alt sekme çubuğu yok.
// Kart dizilişi (src/ekranlar/Yelpaze.tsx → ANA_YELPAZE) masada oynanan kartın aynısıyla kurulur: oyuncunun seçtiği ön yüz, arka ve
// renk ayarı (Kemal, 30 Aralık 2026). Her çizimde yeniden kurulur ki Deste'de seçim değişince buradaki kartlar da hemen değişsin.

interface Ozellik {
  secim: SonSecim; // yarım el yokken büyük düğmenin açacağı oyun: son seçilen
  yarimEl: YarimEl | null;
  devamEt: () => void;
  oyna: () => void; // son seçilen oyundan yeni el
  yeniOyun: () => void;
  gunluk: () => void;
  deste: () => void;
  album: () => void;
  ayarAc: () => void;
  etkinlik: () => void;
}

export const oyunAdi = (oyun: 'spider' | 'klasik', zorluk: number) =>
  oyun === 'spider' ? m('oyun.spiderZorluk', zorluk) : m('oyun.klasikZorluk', zorluk);
// Düğmelere sığan kısa ad: "Spider · 1 renk", "Klasik · 1 kart"
export const oyunKisaAdi = (oyun: 'spider' | 'klasik', zorluk: number) =>
  oyun === 'spider' ? m('masa.baslik', zorluk) : m('masa.baslikKlasik', zorluk);

export function AnaEkran({ secim, yarimEl, devamEt, oyna, yeniOyun, gunluk, deste, album, ayarAc, etkinlik }: Ozellik) {
  const oyun = yarimEl?.oyun ?? secim.oyun;
  const zorluk = yarimEl?.zorluk ?? (oyun === 'spider' ? secim.renk : secim.cekme);
  // Kulüp etkinliği hapı: yalnız etkinlik sürerken
  const kayit = etkinlikOku(localStorage);
  const etkin = etkinlikTakvimi(kayit, Date.now()).etkin;

  return (
    <Sahne sinif={`ana-ekran ${etkin ? 'hapli' : ''}`}>
      <header className="ana-ust">
        <div className="ana-ust-dugmeler">
          <YuvarlakDugme simge="album" ad={m('ana.album')} onClick={album} sinif="ana-album" />
          <YuvarlakDugme simge="ayar" ad={m('masa.ayarlar')} onClick={ayarAc} sinif="ana-ayar" />
        </div>
        {etkin && (
          <button type="button" className="ana-hap" onClick={etkinlik} aria-label={`${m('ana.etkinlik')} ${acilanKareler(kayit, etkin.no).length}/${KARE_SAYISI}`}>
            <span aria-hidden="true">♠</span>
            {m('ana.kulup', acilanKareler(kayit, etkin.no).length, KARE_SAYISI)}
          </button>
        )}
      </header>

      {/* Kart dizilişi ve logo tek grup; üst düğmelerle alt düğmeler arasındaki boşlukta ortalanır */}
      <div className="ana-grup">
        <Yelpaze dizilis={ANA_YELPAZE} sinif="ana-yelpaze" />
        <h1 className="oyun-adi logolu">
          <YaziLogosu zemin="koyu" />
        </h1>
      </div>

      <section className="ana-dugmeler">
        {yarimEl ? (
          <BuyukDugme ust={m('ana.devamKisa')} alt={oyunKisaAdi(oyun, zorluk)} onClick={devamEt} />
        ) : (
          <BuyukDugme ust={m('ana.oyna')} alt={oyunKisaAdi(oyun, zorluk)} onClick={oyna} />
        )}
        <div className="karo-sira">
          <KaroDugme simge="arti" yazi={m('ana.yeniOyun')} onClick={yeniOyun} sinif="ana-yeni-oyun" />
          <KaroDugme simge="takvim" yazi={m('ana.gunlukKisa')} onClick={gunluk} sinif="ana-gunluk" />
          <KaroDugme simge="deste" yazi={m('ana.deste')} onClick={deste} sinif="ana-deste" />
        </div>
      </section>

      <footer className="ana-imza">
        <div className="dg-imza">
          <img src={duzadaGames} alt={m('acilis.duzadaGames')} draggable={false} />
        </div>
      </footer>
    </Sahne>
  );
}
