import { useEffect, useRef } from 'react';
import { dagitmaTitresiminiDurdur, olay } from './ses';

// Masadaki olayları ses ve titreşim modülüne bağlar (src/ses/ses.ts). Masanın kendisine, hareketlerine,
// açılışlarına ve oyun sonu akışına dokunmaz; yalnız sayıların artışını izler.
// hamle: hamle sayısı (artınca kart sesi), eslesme: tamamlanan dizi ya da temeldeki kart sayısı
// (artınca eşleşme sesi), kazandi: el kazanılınca bir kez kazanma sesi. Geri al (azalış) ses çıkarmaz.
export function useSesOlaylari(hamle: number, eslesme: number, kazandi: boolean): void {
  const once = useRef({ hamle, eslesme, kazandi });
  useEffect(() => {
    const o = once.current;
    if (kazandi && !o.kazandi) olay('kazanma');
    else if (eslesme > o.eslesme) olay('eslesme');
    else if (hamle > o.hamle) olay('kart');
    once.current = { hamle, eslesme, kazandi };
  }, [hamle, eslesme, kazandi]);
  // Masadan çıkınca yarım kalan dağıtma tıkları durur
  useEffect(() => dagitmaTitresiminiDurdur, []);
}
