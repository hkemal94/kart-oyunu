// Kozmetik kataloğunun denetimi (8 Aralık 2026): src/oyun/kozmetikler.json kodla çizilen öğelerle ve kulüp
// etkinlikleriyle uyuşuyor mu. Derleme (vite.config.ts) ve testler (testler/kozmetik.test.ts) bunu çağırır;
// hata varsa derleme durur. Kurallar src/oyun/kozmetikKatalogu.ts → katalogHatalari.

import katalog from './kozmetikler.json' with { type: 'json' };
import { katalogHatalari, type Bilinenler } from './kozmetikKatalogu.ts';
import { DESTELER, KART_ONLERI, KAZANMA_HAREKETLERI, MASA_DOKULARI } from './oyuncuAyarlari.ts';
import { ETKINLIK_SAYISI } from './etkinlik.ts';

export const BILINENLER: Bilinenler = {
  masaDokusu: MASA_DOKULARI,
  kartOnu: KART_ONLERI,
  kazanma: KAZANMA_HAREKETLERI,
  kartArkasi: DESTELER,
  etkinlikSayisi: ETKINLIK_SAYISI,
};

export const katalogDenetle = (veri: unknown = katalog) => katalogHatalari(veri, BILINENLER);
