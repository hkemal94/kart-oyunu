import type { CSSProperties } from 'react';
import { m } from '../metinler';

// Kulüp etkinliğiyle açılan kart arkaları (Kemal, 1 Aralık 2026; belge 8.2). Çizimleri İllüstratör taslak
// çizer, Kemal Canva'da seçip onaylar. Onaylanan görsel gelince YALNIZ bu dosya değişir: görsel
// src/assets/ altına konur ve aşağıdaki GORSELLER'e etkinlik numarasıyla eklenir, ör.
//   import etkinlikArka1 from '../assets/etkinlik-arka-1.webp';
//   const GORSELLER: Record<number, string> = { 1: etkinlikArka1 };
// Görseli olmayan arka açıkça yer tutucu olarak kodla çizilir: lacivert zemin, krem çerçeve, ortada
// etkinliğin sıra numarası. Yer adı ve başka yazı yok (kart arkaları yazısız; belge 4.2 ve 8.2).

const GORSELLER: Record<number, string> = {};

export const gorseliVarMi = (no: number) => no in GORSELLER;

export function EtkinlikArkasi({ no, sinif, stil }: { no: number; sinif?: string; stil: CSSProperties }) {
  const gorsel = GORSELLER[no];
  if (gorsel)
    return <div className={`kart arka etkinlik-arka ${sinif ?? ''}`} style={{ ...stil, backgroundImage: `url(${gorsel})` }} aria-label={m('kart.kapali')} />;
  const genislik = typeof stil.width === 'number' ? stil.width : 40;
  return (
    <div className={`kart arka etkinlik-arka yer-tutucu ${sinif ?? ''}`} style={stil} aria-label={m('kart.kapali')}>
      <span className="etkinlik-arka-cerceve" style={{ inset: Math.max(2, genislik * 0.07), borderWidth: Math.max(1, genislik * 0.02) }}>
        <span style={{ fontSize: genislik * 0.3 }}>{no}</span>
      </span>
    </div>
  );
}
