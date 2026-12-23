// Elin süresi. Oyun arka plandayken (başka uygulama, kilitli ekran) süre durur, dönünce kaldığı yerden sürer
// (23 Aralık 2026). Önceden bir saat sonra dönen oyuncunun süresi bir saat uzuyor, puanı en aza iniyordu; oyun
// kapanıp açılınca ise o süre sayılmıyordu. Ekrandan ayrı; testleri testler/sure.test.ts. Çağıran: masaOrtak.useSure.

export interface Sure {
  basladi: number; // elin başladığı an (ms); arka planda geçen süre kadar ileri kayar
  gizlendi: number | null; // oyun arka plana gittiyse o an
}

export const sureBaslat = (simdi: number, saniye = 0): Sure => ({ basladi: simdi - saniye * 1000, gizlendi: null });

export const sureDurdur = (s: Sure, simdi: number): Sure => (s.gizlendi === null ? { ...s, gizlendi: simdi } : s);

export const sureSurdur = (s: Sure, simdi: number): Sure =>
  s.gizlendi === null ? s : { basladi: s.basladi + Math.max(0, simdi - s.gizlendi), gizlendi: null };

export const sureSaniye = (s: Sure, simdi: number): number =>
  Math.max(0, Math.floor(((s.gizlendi ?? simdi) - s.basladi) / 1000));
