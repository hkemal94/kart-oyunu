import type { CSSProperties } from 'react';
import { m } from '../metinler';
import etkinlikArka1 from '../assets/etkinlik-arka-1.webp';
import etkinlikArka2 from '../assets/etkinlik-arka-2.webp';
import etkinlikArka8 from '../assets/etkinlik-arka-8.webp';
import etkinlikArka9 from '../assets/etkinlik-arka-9.webp';
import etkinlikArka10 from '../assets/etkinlik-arka-10.webp';
import etkinlikArka11 from '../assets/etkinlik-arka-11.webp';
import etkinlikArka12 from '../assets/etkinlik-arka-12.webp';
import etkinlikArka13 from '../assets/etkinlik-arka-13.webp';
import etkinlikArka18 from '../assets/etkinlik-arka-18.webp';
import etkinlikArka19 from '../assets/etkinlik-arka-19.webp';

// Kulüp etkinliğiyle açılan kart arkaları (Kemal, 1 Aralık 2026; belge 8.2). Çizimleri İllüstratör taslak
// çizer, Kemal Canva'da seçip onaylar. Onaylanan görsel
// src/assets/ altına konur ve aşağıdaki GORSELLER'e etkinlik numarasıyla eklenir, ör.
//   import etkinlikArka1 from '../assets/etkinlik-arka-1.webp';   { 1: etkinlikArka1, … }
// Görsel kart oranında (1 × 1,42), kenarına kadar kendi çerçeve rengiyle dolu olur: krem ya da beyaz pay kalmaz.
// Onu 22 Aralık 2026'da girdi (Kemal; 1, 2 ve 18 şimdilik onaylı, ikinci tur çıkışa yakın); kaynakları docs/lisanslar.md.
// Görseli olmayan etkinlik oyunda görünmez (Kemal, 1 Ocak 2027): src/oyun/kozmetikler.json'da "oyunda: false" durur. Görsel
// buraya bağlanınca o satır true yapılır; etkinlik sıraya, Deste'ye ve Albüm'e kendiliğinden girer.

const GORSELLER: Record<number, string> = {
  1: etkinlikArka1, // kartpostal-iskele
  2: etkinlikArka2, // kartpostal-liman
  8: etkinlikArka8, // deste-liman-1
  9: etkinlikArka9, // deste-liman-2
  10: etkinlikArka10, // deste-iskele-1
  11: etkinlikArka11, // deste-iskele-2
  12: etkinlikArka12, // deste-ciftlik-1
  13: etkinlikArka13, // deste-ciftlik-2
  18: etkinlikArka18, // deste-renk-1
  19: etkinlikArka19, // deste-renk-2
};

export function EtkinlikArkasi({ no, sinif, stil }: { no: number; sinif?: string; stil: CSSProperties }) {
  return <div className={`kart arka etkinlik-arka ${sinif ?? ''}`} style={{ ...stil, backgroundImage: `url(${GORSELLER[no]})` }} aria-label={m('kart.kapali')} />;
}
