import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { m } from '../metinler';
import { useGeriTusu } from './geriTusu';

// Ekran kalıpları (Kemal, 30 Aralık 2026: yeni ekran düzeni; belge 2, "Üç kalıp"). Her ekran üçünden biridir:
// - Sahne: resim ekranı kaplar; üstüne düğmeler gelir (ana ekran; sonra açılış ve Kazandın).
// - Sayfa: düz koyu lacivert zemin, sol üstte yuvarlak geri düğmesi ve başlık (Yeni oyun; sonra Günlük, Deste, Albüm).
// - Kâğıt: oyun arkada kararır, alttan krem kâğıt çıkar; üstünde baklava desenli kiremit şerit (Mola, Ayarlar,
//   "Yeni el mi?", "Hamle kalmadı"). Kâğıtların hepsi krem, yazı lacivert; tema ayarı kâğıdı değiştirmez.
// Kiremit üstünde yazı beyaz, küçük yazı kalın (Kemal, 29 Aralık 2026).
// Simgeler deponun yöntemiyle kodla çizilir (16'lık kutu, çizgi; stil.css → .simge).

const YOLLAR = {
  geri: 'M10 3.5 5.5 8 10 12.5',
  ileri: 'M6 3.5 10.5 8 6 12.5',
  arti: 'M8 3v10M3 8h10',
  takvim: 'M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5V5M10.5 2.5V5',
  deste: 'M6 2.5h7.5v10H6zM6 4.5 3 5.2l2.2 8.3L10 12.6',
  album: 'M3 2.5h10v11H3zM6 2.5v11M8.5 5.5h2.5M8.5 8h2.5',
  mola: 'M6 3.5v9M10 3.5v9',
  ev: 'M2.5 7.5 8 2.5l5.5 5M4 6.5v7h8v-7',
  yenile: 'M13.5 8a5.5 5.5 0 1 1-1.6-3.9M12.5 1.5v3h-3',
  geriAl: 'M5.5 3.5 2.5 6.5l3 3M3 6.5h6.5a4 4 0 0 1 0 8H7',
  ipucu: 'M6 12.5h4M6.5 14.5h3M8 1.5a4.5 4.5 0 0 0-2.5 8.2c.4.3.5.7.5 1.3v.5h4V11c0-.6.1-1 .5-1.3A4.5 4.5 0 0 0 8 1.5Z',
  bilgi: 'M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM8 7.2v4M8 4.8v.1',
  // Çark: sekiz dişli çerçeve ve göbek
  ayar: 'M7.0 1.8 9.0 1.8 9.2 3.3 10.5 3.8 11.7 2.9 13.1 4.3 12.2 5.5 12.7 6.8 14.2 7.0 14.2 9.0 12.7 9.2 12.2 10.5 13.1 11.7 11.7 13.1 10.5 12.2 9.2 12.7 9.0 14.2 7.0 14.2 6.8 12.7 5.5 12.2 4.3 13.1 2.9 11.7 3.8 10.5 3.3 9.2 1.8 9.0 1.8 7.0 3.3 6.8 3.8 5.5 2.9 4.3 4.3 2.9 5.5 3.8 6.8 3.3ZM8 5.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Z',
} as const;
export type SimgeAdi = keyof typeof YOLLAR;

export function Simge({ ad, sinif = '' }: { ad: SimgeAdi; sinif?: string }) {
  return (
    <svg className={`simge ${sinif}`} viewBox="0 0 16 16" aria-hidden="true">
      <path d={YOLLAR[ad]} />
    </svg>
  );
}

// Yuvarlak krem düğme (geri, Albüm, Ayarlar, Mola): yalnız simge; adı ekran okuyucuya okunur. Dokunma alanı 44 piksel.
export function YuvarlakDugme({ simge, ad, onClick, sinif = '' }: { simge: SimgeAdi; ad: string; onClick: () => void; sinif?: string }) {
  return (
    <button type="button" className={`yuvarlak-dugme ${sinif}`} aria-label={ad} onClick={onClick}>
      <Simge ad={simge} />
    </button>
  );
}

// Büyük kiremit düğme: üstte küçük kalın satır (ne yapar), altında büyük satır (neyi)
export function BuyukDugme({ ust, alt, onClick, sinif = '' }: { ust: string; alt?: string; onClick: () => void; sinif?: string }) {
  return (
    <button type="button" className={`dugme ana genis buyuk-dugme ${sinif}`} onClick={onClick}>
      <span className="buyuk-dugme-ust">{ust}</span>
      {alt && <span className="buyuk-dugme-alt">{alt}</span>}
    </button>
  );
}

// Karo düğme: simge üstte, yazı altta (ana ekranın üçlüsü, Mola'nın üçlüsü)
export function KaroDugme({ simge, yazi, onClick, sinif = '' }: { simge: SimgeAdi; yazi: string; onClick: () => void; sinif?: string }) {
  return (
    <button type="button" className={`karo-dugme ${sinif}`} onClick={onClick}>
      <Simge ad={simge} />
      <span>{yazi}</span>
    </button>
  );
}

// Sahne: resim (arka) ekranı kaplar, içerik onun üstünde durur. Resim tek yerden verilir.
export function Sahne({ resim, sinif = '', children }: { resim?: ReactNode; sinif?: string; children: ReactNode }) {
  return (
    <main className={`sahne ${sinif}`}>
      {resim && (
        <div className="sahne-resim" aria-hidden="true">
          {resim}
        </div>
      )}
      {children}
    </main>
  );
}

// Sayfa: koyu lacivert zemin; sol üstte geri, yanında başlık, sağda isteğe bağlı küçük bilgi; içerik kayar, "alt" hep görünür.
export function Sayfa({ baslik, geri, sag, alt, sinif = '', children }: { baslik: string; geri: () => void; sag?: ReactNode; alt?: ReactNode; sinif?: string; children: ReactNode }) {
  return (
    <main className={`sayfa ${sinif}`}>
      <header className="sayfa-ust">
        <YuvarlakDugme simge="geri" ad={m('ben.geri')} onClick={geri} />
        <h1>{baslik}</h1>
        {sag && <span className="sayfa-sag">{sag}</span>}
      </header>
      <div className="sayfa-govde">{children}</div>
      {alt && <footer className="sayfa-alt">{alt}</footer>}
    </main>
  );
}

// Kâğıt: oyunun (ya da ana ekranın) üstüne alttan çıkar. kapat: boşluğa dokunma, telefonun geri tuşu ve Esc. geri verilirse
// başlığın solunda geri oku görünür (Ayarlar: geldiği yere döner; alt sayfada listeye). Açılınca odak kâğıda geçer,
// kapanınca eski yerine döner. "Animasyonları azalt" açıksa kayma yok (stil.css).
export function Kagit({
  baslik,
  kapat,
  geri,
  uyari = false,
  sayfa,
  sinif = '',
  children,
}: {
  baslik: string;
  kapat: () => void;
  geri?: () => void;
  uyari?: boolean; // karar isteyen soru: ekran okuyucu hemen okur
  sayfa?: string; // kâğıdın içindeki sayfa değişince içerik baştan görünür (kaydırılmış açılmaz; 23 Aralık 2026)
  sinif?: string;
  children: ReactNode;
}) {
  const kimlik = useId();
  const kutu = useRef<HTMLElement>(null);
  const govde = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (govde.current) govde.current.scrollTop = 0;
  }, [sayfa]);
  useGeriTusu(geri ?? kapat);
  useEffect(() => {
    const onceki = document.activeElement as HTMLElement | null;
    kutu.current?.focus({ preventScroll: true });
    const tus = (e: KeyboardEvent) => {
      if (e.key === 'Escape') (geri ?? kapat)();
    };
    document.addEventListener('keydown', tus);
    return () => {
      document.removeEventListener('keydown', tus);
      onceki?.focus?.({ preventScroll: true });
    };
  }, []);
  return (
    <div className="kagit-katman" onClick={kapat}>
      <section
        ref={kutu}
        className={`kagit ${sinif}`}
        role={uyari ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-labelledby={kimlik}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="kagit-serit" aria-hidden="true" />
        <div className="kagit-govde" ref={govde}>
          <header className={`kagit-ust ${geri ? 'geri-var' : ''}`}>
            {geri && (
              <button type="button" className="kagit-geri" aria-label={m('ben.geri')} onClick={geri}>
                <Simge ad="geri" />
              </button>
            )}
            <h1 id={kimlik}>{baslik}</h1>
          </header>
          {children}
        </div>
      </section>
    </div>
  );
}
