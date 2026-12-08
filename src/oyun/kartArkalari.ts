// Renk geçişli kart arkaları (Kemal, 8 Aralık 2026 telefon turu, not 7: "Sürek kulüp destesi çok karışık,
// kaldırılsın"; yerine daha sade desenli, renk geçişli arkalar). Kodla çizilir (src/kart/arkaCizimi.ts), görsel
// dosya ve lisans yok. Her arka: iki rengin yumuşak geçişi + tek sade desen + ince iç çerçeve; yazı, harf, logo
// yok; 180° döndürülünce aynı (kart ters dursa da aynı görünür). Renkler marka kitinden (KKM docs/02-marka-kiti.md:
// lacivert, krem, kiremit, Derin Çam Yeşili, Şehir Grisi, Sessiz Bej) ve onlarla uyumlu tonlardan (bal sarısı kitte
// yok; uyumlu ton, öneri). Ad yok: ekrandaki yazı yalnız betim (renk · desen), masa dokuları gibi.
// Spider'ın iki seti (4.1'deki iki set kuralı): 2. sette aynı arkanın geçişi ters döner (ortadaki renk kenara,
// kenardaki ortaya); oyuncu set seçmez. Bu dosya hiçbir şey içe almaz (testler).

export type ArkaDesen = 'cizgi' | 'nokta' | 'dalga' | 'elmas' | 'kafes' | 'serit' | 'halka';
export type Gecis = 'orta' | 'capraz'; // orta: ortadan kenara; capraz: köşeden köşeye, ortada öbür renk

export interface GecisArkasi {
  id: `gecis-${string}`;
  desen: ArkaDesen;
  gecis: Gecis;
  renkler: [string, string]; // [orta, kenar]
  cizgi: string; // desenin ve iç çerçevenin rengi
  saydam: number; // desenin görünürlüğü (0–1)
}

export const GECIS_ARKALARI: GecisArkasi[] = [
  // Kolej Laciverti, ortası biraz açık; krem ince çapraz çizgi
  { id: 'gecis-lacivert', desen: 'cizgi', gecis: 'orta', renkler: ['#2c3c72', '#0e1c4f'], cizgi: '#f3efe8', saydam: 0.22 },
  // Derin Çam Yeşili ve koyusu; krem nokta
  { id: 'gecis-cam', desen: 'nokta', gecis: 'orta', renkler: ['#3f7a6a', '#1d4b2f'], cizgi: '#f3efe8', saydam: 0.3 },
  // Lacivertten çam yeşiline, köşeden köşeye; krem dalga
  { id: 'gecis-gece', desen: 'dalga', gecis: 'capraz', renkler: ['#336659', '#0e1c4f'], cizgi: '#f3efe8', saydam: 0.24 },
  // Dinamik Kiremit ve koyusu (az kullanılır: tek arka); krem elmas kafes
  { id: 'gecis-kiremit', desen: 'elmas', gecis: 'orta', renkler: ['#f26b6f', '#b8383d'], cizgi: '#f3efe8', saydam: 0.28 },
  // Bal sarısı (uyumlu ton); lacivert kare kafes
  { id: 'gecis-bal', desen: 'kafes', gecis: 'orta', renkler: ['#e2b04a', '#b47b26'], cizgi: '#0e1c4f', saydam: 0.2 },
  // Krem'den Sessiz Bej'e; lacivert ince dikey şerit
  { id: 'gecis-bej', desen: 'serit', gecis: 'orta', renkler: ['#f3efe8', '#bba591'], cizgi: '#0e1c4f', saydam: 0.2 },
  // Şehir Grisi'nden laciverte; krem halkalar
  { id: 'gecis-gri', desen: 'halka', gecis: 'orta', renkler: ['#525252', '#0e1c4f'], cizgi: '#f3efe8', saydam: 0.22 },
];

export type GecisId = GecisArkasi['id'];
export const GECIS_IDLERI = GECIS_ARKALARI.map((a) => a.id);
export const gecisArkasiMi = (v: unknown): v is GecisId =>
  typeof v === 'string' && GECIS_ARKALARI.some((a) => a.id === v);
export const gecisArkasi = (id: string): GecisArkasi | undefined => GECIS_ARKALARI.find((a) => a.id === id);
