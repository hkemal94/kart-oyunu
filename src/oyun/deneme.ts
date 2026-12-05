// GİZLİ DENEME ANAHTARI (Kemal, 5 Aralık 2026: "deneme sürecinde bana tüm bölümler açık olsun, ben olduğumu anla";
// seçim "gizli deneme anahtarı", dört oyunda aynı). Ayarlar'daki Sürüm satırına 7 kez art arda dokununca kod penceresi
// açılır; doğru kod girilince bu telefon "deneme" olur ve telefonda hatırlanır; Ayarlar'da "Deneme modu açık · Kapat".
// Bu oyunda bugün kilitli oyun ya da masa yok (Spider ve klasik solitaire açık); deneme modu ileride gelecek kilitler
// için hazır işarettir. Puan, istatistik, pul, etkinlik normal işler. Kod tek yerde: src/oyun/ayarlar.json → deneme → kod
// (DENEME). Mağaza sürümünden önce kalkar.

import { ayarSayisi } from './ayarOku.ts';
import type { Depo } from './oyuncuAyarlari.ts';

export const DENEME_KODU = String(ayarSayisi('deneme', 'kod', 4815)); // DENEME
export const DENEME_ANAHTARI = 'kartOyunu.denemeModu';

export function denemeAcikMi(depo: Depo): boolean {
  try {
    return depo.getItem(DENEME_ANAHTARI) === '1';
  } catch {
    return false;
  }
}

export function denemeAyarla(depo: Depo, ac: boolean): void {
  try {
    depo.setItem(DENEME_ANAHTARI, ac ? '1' : '0');
  } catch {
    // Saklanamazsa yalnız bu açılışta geçerli.
  }
}

// Kod doğruysa deneme modunu açar ve true döner.
export function denemeKoduDene(depo: Depo, kod: string): boolean {
  if (kod.trim() !== DENEME_KODU) return false;
  denemeAyarla(depo, true);
  return true;
}

// Sürüm satırına art arda dokunuş sayacı: dokunuşlar arası en çok 1,5 sn; yedincide true döner.
export const GEREKEN_DOKUNUS = 7;
const DOKUNUS_ARASI = 1500;
export function dokunusSayaci() {
  let sayac = 0;
  let son = -Infinity;
  return (simdi = Date.now()): boolean => {
    sayac = simdi - son <= DOKUNUS_ARASI ? sayac + 1 : 1;
    son = simdi;
    if (sayac < GEREKEN_DOKUNUS) return false;
    sayac = 0;
    return true;
  };
}
