import tr from './tr.json' with { type: 'json' };
import enHam from './en.json' with { type: 'json' };
import ptHam from './pt.json' with { type: 'json' };
import type { Dil } from '../oyun/oyuncuAyarlari.ts';

// Ekrandaki bütün yazılar buradan gelir; koda yazı gömülmez.
// Üç dil: Türkçe, İngilizce ve Portekizce (Brezilya; 25 Aralık 2026). Yeni yazı üç dosyaya birden eklenir;
// İngilizcede ya da Portekizcede eksik anahtar olursa derleme hata verir.
export type MetinAnahtari = keyof typeof tr;
const en: Record<MetinAnahtari, string> = enHam;
const pt: Record<MetinAnahtari, string> = ptHam;

export type { Dil };
const SOZLUKLER: Record<Dil, Record<MetinAnahtari, string>> = { tr, en, pt };
const ETIKETLER: Record<Dil, string> = { tr: 'tr-TR', en: 'en-US', pt: 'pt-BR' };

// Seçili dil (5. paket): açılışta Uygulama ayarlardan belirler; ayarlardan değişince dilSec
// çağrılır ve ekran yeniden çizilir.
let dil: Dil = 'tr';

export function dilSec(yeni: Dil): void {
  dil = yeni;
  if (typeof document !== 'undefined') document.documentElement.lang = yeni === 'pt' ? ETIKETLER.pt : yeni;
}

export const seciliDil = (): Dil => dil;

// Metni seçili dilde verir; {0}, {1} yerine verilen değerler gelir. {0|tekil|çoğul}: değer 1 ise ilk söz, değilse ikincisi
// (Portekizce "1 carta" / "3 cartas"; DK Lite'taki yazım).
export function m(anahtar: MetinAnahtari, ...degerler: (string | number)[]): string {
  let s = SOZLUKLER[dil][anahtar];
  degerler.forEach((d, i) => {
    s = s.replace(new RegExp(`\\{${i}\\|([^|{}]*)\\|([^|{}]*)\\}`, 'g'), (_, tekil: string, cogul: string) => (Number(d) === 1 ? tekil : cogul));
    s = s.split(`{${i}}`).join(String(d));
  });
  return s;
}

// Sayıyı seçili dilin biçimiyle yazar (Türkçe ve Portekizcede 1.240, İngilizcede 1,240).
export function sayi(n: number): string {
  return n.toLocaleString(ETIKETLER[dil]);
}
