// Sürek destesinin arka yüz görselleri (src/oyun/surekDesenleri.ts). Her görsel ayrı dosya olarak yayınlanır;
// telefon yalnız seçili desenin iki rengini indirir.
import type { SurekDesen, SurekRenk } from '../oyun/surekDesenleri';

const DOSYALAR = import.meta.glob<string>('../assets/surek/*.webp', { eager: true, query: '?url', import: 'default' });

export function surekArkaAdresi(d: SurekDesen, r: SurekRenk): string {
  return DOSYALAR[`../assets/surek/${d}-${r}.webp`] ?? DOSYALAR['../assets/surek/v3-lacivert-kiremit.webp'];
}
