import { useEffect, useRef } from 'react';
import { geriYigini, type GeriYigini } from '../oyun/geriYigini';

// Telefonun geri tuşu (Kemal, 8 Aralık 2026; kurallar src/oyun/geriYigini.ts). Bir ekran ya da pencere açıkken
// useGeriTusu(kapat) der; geri tuşu en son açılanın işini çalıştırır.

let yigin: GeriYigini | null = null;
function ortakYigin(): GeriYigini {
  if (!yigin) {
    const y = geriYigini(window.history);
    window.addEventListener('popstate', () => y.geriBasildi());
    yigin = y;
  }
  return yigin;
}

// aktif false iken iş yığında durmaz (ör. açılış ekranında geri tuşu oyundan çıkar)
export function useGeriTusu(is: () => void, aktif = true) {
  const son = useRef(is);
  son.current = is;
  useEffect(() => {
    if (!aktif) return;
    return ortakYigin().ekle(() => son.current());
  }, [aktif]);
}
