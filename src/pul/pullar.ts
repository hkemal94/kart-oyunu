// Pul görsellerinin kaydı. Anahtar oyundan bağımsız: "YYYY-AA" aylık pul, "YYYY-Q1".."YYYY-Q4"
// çeyreğin büyük pulu. Değer görselin yolu (public/ altından, ör. "pullar/2027-01.webp") ya da null.
// Kayıtta olmayan ya da null olan pul yer tutucu çerçeveyle çizilir (Pul.tsx).
//
// Her pul ayrı tasarlanır (Kemal, 15 Kasım akşam). Bir pulun görseli gelince yalnız buraya bir
// satır eklenir; görsel pulun tamamıdır (dişli kenar içinde, dışı saydam webp; oran Pul.tsx'teki
// çerçeveninki: aylık 50:60, büyük 66:80). Görselin kaynağı ve lisansı docs/lisanslar.md'ye yazılır.
// Yalnız Kemal'in onayladığı pullar girer (kkm/pullar.json'da "onayli"; 1 Aralık 2026: 12 pul;
// 8 Aralık 2026: 20 pul daha, Pul Onay Panosu'ndan; 2027 ve 2028'in bütün pulları tamam).
// Pullar Ocak 2027 ile başlar (Kemal, 7 Aralık 2026: "çizilenler bir sene sonraya ötelenir, yalnız yıl
// değişsin"): eski 2026-AA → 2027-AA, 2026-Qn → 2027-Qn, 2027 → 2028; görseller aynı, yalnız ad değişti.

export const PUL_GORSELLERI: Record<string, string | null> = {
  '2027-01': 'pullar/2027-01.webp',
  '2027-02': 'pullar/2027-02.webp',
  '2027-03': 'pullar/2027-03.webp',
  '2027-Q1': 'pullar/2027-Q1.webp',
  '2027-04': 'pullar/2027-04.webp',
  '2027-05': 'pullar/2027-05.webp',
  '2027-06': 'pullar/2027-06.webp',
  '2027-Q2': 'pullar/2027-Q2.webp',
  '2027-07': 'pullar/2027-07.webp',
  '2027-08': 'pullar/2027-08.webp',
  '2027-09': 'pullar/2027-09.webp',
  '2027-Q3': 'pullar/2027-Q3.webp',
  '2027-10': 'pullar/2027-10.webp',
  '2027-11': 'pullar/2027-11.webp',
  '2027-12': 'pullar/2027-12.webp',
  '2027-Q4': 'pullar/2027-Q4.webp',
  '2028-01': 'pullar/2028-01.webp',
  '2028-02': 'pullar/2028-02.webp',
  '2028-03': 'pullar/2028-03.webp',
  '2028-Q1': 'pullar/2028-Q1.webp',
  '2028-04': 'pullar/2028-04.webp',
  '2028-05': 'pullar/2028-05.webp',
  '2028-06': 'pullar/2028-06.webp',
  '2028-Q2': 'pullar/2028-Q2.webp',
  '2028-07': 'pullar/2028-07.webp',
  '2028-08': 'pullar/2028-08.webp',
  '2028-09': 'pullar/2028-09.webp',
  '2028-Q3': 'pullar/2028-Q3.webp',
  '2028-10': 'pullar/2028-10.webp',
  '2028-11': 'pullar/2028-11.webp',
  '2028-12': 'pullar/2028-12.webp',
  '2028-Q4': 'pullar/2028-Q4.webp',
};

export const pulGorseli = (anahtar: string): string | null => PUL_GORSELLERI[anahtar] ?? null;
