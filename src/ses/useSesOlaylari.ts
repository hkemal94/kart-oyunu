import { useEffect, useRef } from 'react';
import { masaSesi, sesCal, type MasaDurumu } from './efekt';
import { dagitmaTitresiminiDurdur, olay } from './ses';

// Masadaki olayları sese (efekt.ts) ve titreşime (ses.ts) bağlar. Masanın kendisine, hareketlerine, açılışlarına ve oyun sonu
// akışına dokunmaz; yalnız durumun değişmesini izler.
// durum: hamle sayısı, tamamlanan dizi ya da temeldeki kart sayısı, destede kalan kart, el kazanıldı mı.
// tutulan: seçili ya da sürüklenen kart (değişince kaldırma sesi). red: gidemeyip sallanan kart (geçersiz hamle sesi).
export function useSesOlaylari(oyun: 'spider' | 'klasik', durum: MasaDurumu, tutulan: unknown, red: unknown): void {
  const { hamle, eslesme, deste, kazandi } = durum;
  const once = useRef(durum);
  useEffect(() => {
    const o = once.current;
    const ses = masaSesi(oyun, o, durum);
    if (ses) sesCal(ses);
    if (kazandi && !o.kazandi) olay('kazanma');
    else if (eslesme > o.eslesme) olay('eslesme');
    else if (hamle > o.hamle) olay('kart');
    once.current = durum;
  }, [hamle, eslesme, deste, kazandi]);
  useEffect(() => {
    if (tutulan) sesCal('kaldirma');
  }, [tutulan]);
  useEffect(() => {
    if (red) sesCal('gecersiz');
  }, [red]);
  // Masadan çıkınca yarım kalan dağıtma sesleri ve tıkları durur
  useEffect(() => dagitmaTitresiminiDurdur, []);
}
