import { useEffect, useState } from 'react';
import { ceyrekAnahtari, ceyrekTamamMi, ayinCeyregi } from './seri';

// Pulun açılışı (Kemal, 1 Aralık 2026): pul kazanılınca, onu ilk gösteren ekranda bir kez soluktan
// renkliye açılır, hafifçe büyüyüp yerine oturur (Pul.tsx, stil.css: .pul.pul-acilis). Hangi pulların
// açılışı gösterildi, bu cihazda saklanır; ikinci açılışta oynamaz.
// İlk kurulum: bu kayıt hiç yokken (güncellemeden önce kazanılmış pullar) o ana kadar kazanılan
// bütün pullar "gösterildi" sayılır; açılış yalnız bundan sonra kazanılan pulda oynar.
// Başka oyuna kopyalanırken yalnız kaydın adı değişir.

const ANAHTAR = 'kartOyunu.pulAcilislari';

function oku(): string[] | null {
  try {
    const v = JSON.parse(localStorage.getItem(ANAHTAR) ?? 'null') as unknown;
    return Array.isArray(v) ? v.filter((a): a is string => typeof a === 'string') : null;
  } catch {
    return null;
  }
}

function yaz(liste: string[]) {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify([...new Set(liste)].sort()));
  } catch {
    // Saklanamadı; açılış bir kez daha oynayabilir, oyun sürer.
  }
}

// Kazanılan aylar → kazanılan bütün pulların anahtarları (aylık ve büyük)
export function kazanilanPullar(kazanilanAylar: string[]): string[] {
  const buyuk = kazanilanAylar
    .filter((a) => ceyrekTamamMi(kazanilanAylar, a))
    .map((a) => ceyrekAnahtari(Number(a.slice(0, 4)), ayinCeyregi(Number(a.slice(5, 7)))));
  return [...new Set([...kazanilanAylar, ...buyuk])];
}

// Kayıt yoksa kurar (bkz. yukarı). Kayıt varsa hiçbir şey yapmaz.
export function acilisKurulumu(kazanilanAylar: string[]) {
  if (oku() === null) yaz(kazanilanPullar(kazanilanAylar));
}

const bekliyorMu = (anahtar: string) => {
  const l = oku();
  return !!anahtar && l !== null && !l.includes(anahtar);
};

// Bu pulun açılışı şimdi oynasın mı. Ekran açılırken bir kez bakılır; oynayan pul "gösterildi" olur.
export function usePulAcilisi(anahtar: string, kazanildi: boolean): boolean {
  const [acilis] = useState(() => kazanildi && bekliyorMu(anahtar));
  useEffect(() => {
    if (!acilis) return;
    const l = oku() ?? [];
    if (!l.includes(anahtar)) yaz([...l, anahtar]);
  }, [acilis, anahtar]);
  return acilis;
}
