// Ses ve titreşim (çıkışa hazırlık, 8 Aralık 2026; yol haritası 12. paket "Sesler"in altyapısı).
// Tek yer: iki kanal (müzik ve efekt), ortak ses seviyesi, titreşim. Kanal kapalıysa ya da seviye 0'sa
// hiçbir şey çalmaz. Oyunda henüz ses dosyası yok: aşağıdaki listeler boş, bu yüzden oyun sessizdir.
// Gerçek sesler gelince yalnız SES_DOSYALARI doldurulur (kaynağı Kemal'e sorulur, docs/lisanslar.md'ye girer).
// Titreşim telefonda navigator.vibrate varsa çalışır (iPhone'da Safari desteklemez).
// Ekrandan ayrı; testleri testler/ses.test.ts.

export type SesOlayi = 'kart' | 'eslesme' | 'kazanma';

// DENEME: dosya yolları boş (ses yok). Ör. kart: ['./sesler/kart-1.mp3'] gibi dolar; birden çoksa sırayla değişir.
export const SES_DOSYALARI: Record<SesOlayi, string[]> = {
  kart: [],
  eslesme: [],
  kazanma: [],
};
// DENEME: müzik (ortam) dosyası yok
export const MUZIK_DOSYALARI: string[] = [];

// DENEME: titreşim süreleri (milisaniye) onaysız deneme değeri; Kemal onaylayınca kesinleşir.
export const TITRESIM_DENEME: Record<SesOlayi, number | number[]> = {
  kart: 10,
  eslesme: 30,
  kazanma: [40, 60, 40],
};

export interface SesAyari {
  muzik: boolean;
  efekt: boolean;
  seviye: number; // 0-100
  titresim: boolean;
}

let ayar: SesAyari = { muzik: true, efekt: true, seviye: 100, titresim: true };
let muzikCalar: HTMLAudioElement | null = null;
const sira: Record<SesOlayi, number> = { kart: 0, eslesme: 0, kazanma: 0 };

// Kanalın gerçek ses düzeyi (0-1); kapalıysa 0
export function kanalDuzeyi(a: SesAyari, kanal: 'muzik' | 'efekt'): number {
  if (!a[kanal]) return 0;
  return Math.max(0, Math.min(100, a.seviye)) / 100;
}

// Olayda çalınacak dosya: kanal kapalıysa ya da liste boşsa null
export function calinacakDosya(a: SesAyari, olay: SesOlayi, dosyalar = SES_DOSYALARI, no = 0): string | null {
  const liste = dosyalar[olay];
  if (kanalDuzeyi(a, 'efekt') === 0 || liste.length === 0) return null;
  return liste[no % liste.length];
}

// Olayda verilecek titreşim: kapalıysa null
export const titresimDeseni = (a: SesAyari, olay: SesOlayi): number | number[] | null => (a.titresim ? TITRESIM_DENEME[olay] : null);

// Ayar değişince Uygulama çağırır
export function sesAyarla(yeni: SesAyari): void {
  ayar = { ...yeni };
  muzikGuncelle();
}

export const titresimVarMi = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

// Oyun olayı: efekt kanalı ve titreşim
export function olay(o: SesOlayi): void {
  const dosya = calinacakDosya(ayar, o, SES_DOSYALARI, sira[o]++);
  if (dosya && typeof Audio === 'function') {
    try {
      const a = new Audio(dosya);
      a.volume = kanalDuzeyi(ayar, 'efekt');
      void a.play().catch(() => {});
    } catch {
      // Ses çalınamazsa oyun sessiz sürer
    }
  }
  const desen = titresimDeseni(ayar, o);
  if (desen !== null && titresimVarMi()) {
    try {
      navigator.vibrate(desen);
    } catch {
      // Titreşim yoksa geçilir
    }
  }
}

// Müzik kanalı: dosya varsa döngüde çalar; kapalıysa durur. Tarayıcı ilk dokunuştan önce çalmaya izin vermeyebilir.
function muzikGuncelle(): void {
  const duzey = kanalDuzeyi(ayar, 'muzik');
  if (duzey === 0 || MUZIK_DOSYALARI.length === 0 || typeof Audio !== 'function') {
    muzikCalar?.pause();
    return;
  }
  try {
    if (!muzikCalar) {
      muzikCalar = new Audio(MUZIK_DOSYALARI[0]);
      muzikCalar.loop = true;
    }
    muzikCalar.volume = duzey;
    void muzikCalar.play().catch(() => {});
  } catch {
    // Müzik çalınamazsa oyun sessiz sürer
  }
}
