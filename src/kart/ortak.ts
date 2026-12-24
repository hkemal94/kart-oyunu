// Spider ve klasik solitaire'in ortak kural parçaları: karıştırma ve geri al (belge 1.3).
// Ekrandan ayrı; bu dosya hiçbir şey içe almaz. Testleri: testler/spider.test.ts,
// testler/yardimcilar.test.ts, testler/klondike.test.ts.

export function karistir<T>(dizi: T[], rastgele: () => number = Math.random): T[] {
  const sonuc = [...dizi];
  for (let i = sonuc.length - 1; i > 0; i--) {
    const j = Math.floor(rastgele() * (i + 1));
    [sonuc[i], sonuc[j]] = [sonuc[j], sonuc[i]];
  }
  return sonuc;
}

// Geri al: her hamleden önceki masa saklanır; geri alınca bir öncekine dönülür. Geri almak da bir
// hamle sayılır (Kemal, 15 Kasım soru turu). Hak sınırı burada değil, src/kart/geriAlHakki.ts'te.
export interface GeriAlSonucu<T> {
  masa: T;
  gecmis: T[];
}

export function geriAl<T extends { hamle: number }>(masa: T, gecmis: T[]): GeriAlSonucu<T> | null {
  if (gecmis.length === 0) return null;
  const onceki = gecmis[gecmis.length - 1];
  return { masa: { ...onceki, hamle: masa.hamle + 1 }, gecmis: gecmis.slice(0, -1) };
}

// İpucu ışığı, sürüklenen kart gibi yalnız o anki masa için doğru olan bilgiler ait oldukları masayla birlikte saklanır; masa
// değiştiği an (hamle, geri al, yeni el, otomatik çöz) kendiliğinden düşer. Önceden bir sonraki çizimden sonra siliniyordu: klasikte
// yanan ipucu eski masadaki kartı yeni masada arıyor, bulamayınca oyun boş ekrana düşüyordu (24 Aralık 2026).
export const masayaAit = <T extends { masa: unknown }>(bilgi: T | null, masa: T['masa']): T | null =>
  bilgi && bilgi.masa === masa ? bilgi : null;

// Parmak kartı sürüklüyor mu, yoksa yalnız dokundu mu: tutulduğu yerden bu kadar uzaklaşınca sürüklemedir. Bir kez başlayınca
// parmak geri dönse de sürükleme sayılır.
export const SURUKLEME_ESIGI = 8;
export const surukleniyor = (s: { basladi: boolean; baslaX: number; baslaY: number }, parmak: { clientX: number; clientY: number }): boolean =>
  s.basladi || Math.hypot(parmak.clientX - s.baslaX, parmak.clientY - s.baslaY) > SURUKLEME_ESIGI;
