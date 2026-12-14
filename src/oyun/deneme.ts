// GİZLİ DENEME ANAHTARI (Kemal, 5 Aralık 2026: "deneme sürecinde bana tüm bölümler açık olsun, ben olduğumu anla";
// seçim "gizli deneme anahtarı", dört oyunda aynı). İki aşamalı giriş (Kemal, 13 Aralık 2026: "7 kere falan basmak
// istemiyorum; ayarlardan bir yere girelim, onun içinde bir butona basınca şifre alanı gelsin, orada da basit bir şifre
// olsun"): Ayarlar → Hakkında → Sürüm satırı açılır → "Deneme kodu" düğmesi → kod alanı ve "Aç". Doğru kod girilince bu
// telefon "deneme" olur ve telefonda hatırlanır; yanlış kodda alan sessizce kapanır. 7 dokunuş kalktı.
// Deneme modu açıkken bugün değişenler (önceden de böyleydi): özelleştirmedeki kilitli masa dokuları ve kazanma
// hareketleri açık (etkinlik arkaları yine etkinlikle), günlük mücadele ve pul koleksiyonu Ocak 2027'yi beklemez.
// Puan, istatistik, pul, etkinlik normal işler.
// Kod aşağıda düz yazıyla durur ve web sürümünün dosyalarında da okunabilir: gerçek bir kilit değil, yalnız sıradan
// oyuncu yanlışlıkla açmasın diye. Mağaza sürümünden önce kalkar.

import type { Depo } from './oyuncuAyarlari.ts';

// Kod: DK Lite'taki gibi "komuta" (DK Lite, 13 Aralık 2026: "Dört oyunda aynı"). DENEME: Kemal bu oyun için başka
// kod seçerse yalnız bu satır değişir. Büyük-küçük harf önemsiz.
export const DENEME_KODU = 'komuta'; // DENEME [Kemal]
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

// Girilen kod doğru mu: büyük-küçük harf ve baştaki, sondaki boşluk önemsiz.
export function denemeKoduDogruMu(girilen: string): boolean {
  return girilen.trim().toLocaleLowerCase('tr-TR') === DENEME_KODU.toLocaleLowerCase('tr-TR');
}

// Kod doğruysa deneme modunu açar ve true döner.
export function denemeKoduDene(depo: Depo, kod: string): boolean {
  if (!denemeKoduDogruMu(kod)) return false;
  denemeAyarla(depo, true);
  return true;
}
