// Pul görsellerinin kaydı. Anahtar oyundan bağımsız: "YYYY-AA" aylık pul, "YYYY-Q1".."YYYY-Q4"
// çeyreğin büyük pulu. Değer görselin yolu (public/ altından, ör. "pullar/2026-01.webp") ya da null.
// Kayıtta olmayan ya da null olan pul yer tutucu çerçeveyle çizilir (Pul.tsx).
//
// Her pul ayrı tasarlanır (Kemal, 15 Kasım akşam). Bir pulun görseli gelince yalnız buraya bir
// satır eklenir; görsel pulun tamamıdır (dişli kenar içinde, dışı saydam webp; oran Pul.tsx'teki
// çerçeveninki: aylık 50:60, büyük 66:80). Görselin kaynağı ve lisansı docs/lisanslar.md'ye yazılır.
// Yalnız Kemal'in onayladığı pullar girer (kkm/pullar.json'da "onayli"; 1 Aralık 2026: 12 pul).

export const PUL_GORSELLERI: Record<string, string | null> = {
  '2026-01': 'pullar/2026-01.webp',
  '2026-02': 'pullar/2026-02.webp',
  '2026-03': 'pullar/2026-03.webp',
  '2026-Q1': 'pullar/2026-Q1.webp',
  '2026-10': 'pullar/2026-10.webp',
  '2026-11': 'pullar/2026-11.webp',
  '2026-12': 'pullar/2026-12.webp',
  '2026-Q4': 'pullar/2026-Q4.webp',
  '2027-01': 'pullar/2027-01.webp',
  '2027-02': 'pullar/2027-02.webp',
  '2027-03': 'pullar/2027-03.webp',
  '2027-Q1': 'pullar/2027-Q1.webp',
};

export const pulGorseli = (anahtar: string): string | null => PUL_GORSELLERI[anahtar] ?? null;
