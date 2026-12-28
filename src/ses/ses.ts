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

// Titreşim süreleri (milisaniye). Kemal onaylı (8 Aralık 2026, "Titreşim desenleri" sorusunun cevabı):
// dağıtmada her kart masaya düşünce çok hafif bir tık; el kazanılınca belirgin ama abartısız bir kutlama
// (üç vuruş, sonuncusu biraz uzun). Kart taşıma ve eşleşme Kemal'in listesinde yok: DENEME kalır (Kemal'e soru).
export const DAGITMA_TIKI = 7;
export const KAZANMA_DESENI = [30, 50, 30, 50, 70];
export const TITRESIM: Record<SesOlayi, number | number[]> = {
  kart: 10, // DENEME
  eslesme: 30, // DENEME
  kazanma: KAZANMA_DESENI,
};

export interface SesAyari {
  muzik: boolean;
  efekt: boolean;
  seviye: number; // 0-100
  titresim: boolean;
}

let ayar: SesAyari = { muzik: true, efekt: true, seviye: 100, titresim: true };
let muzikCalar: HTMLAudioElement | null = null;

// Reklam ekrandayken ses, müzik ve titreşim susar (28 Aralık 2026; src/reklam/reklam.ts). Reklam ekranı oyunu arka plana
// atmış sayılmadığı için ayrıca söylenir.
const bekletenler = new Set<string>();
export function sesBeklet(neden: string, beklet: boolean): void {
  if (beklet) {
    bekletenler.add(neden);
    dagitmaTitresiminiDurdur();
  } else bekletenler.delete(neden);
  muzikGuncelle();
}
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
export const titresimDeseni = (a: SesAyari, olay: SesOlayi): number | number[] | null => (a.titresim ? TITRESIM[olay] : null);

// Ayar değişince Uygulama çağırır
export function sesAyarla(yeni: SesAyari): void {
  ayar = { ...yeni };
  muzikGuncelle();
}

// Dağıtmada her kartın masaya düştüğü an (ms, dağıtım başından): i. kart i × adım gecikmeyle kalkar,
// uçuş süresi sonunda yerine varır. Sayılar ekrandaki hareketle aynı kaynaktan gelir (src/kart/hareket.ts).
export function dagitmaZamanlari(adet: number, adim: number, ucus: number): number[] {
  return Array.from({ length: Math.max(0, adet) }, (_, i) => Math.round(i * adim + ucus));
}

// Bir tıkın süresi: art arda iki kart arasından kısa kalsın diye en çok adımın yarısı (tıklar üst üste binmez)
export const dagitmaTikSuresi = (adim: number, tik = DAGITMA_TIKI) => (adim > 0 ? Math.max(1, Math.min(tik, Math.floor(adim / 2))) : tik);

export const titresimVarMi = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

// Oyun olayı: efekt kanalı ve titreşim
export function olay(o: SesOlayi): void {
  if (bekletenler.size) return;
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

// Dağıtma titreşimi: her kart masaya düştüğü an bir tık. Kart hareketine dokunmaz, yalnız aynı zamanlamayı
// izler; "animasyonları azalt" açıkken de aynı aralıkla çalışır. Yeni dağıtım ya da masadan çıkış eskisini durdurur.
let dagitmaSayaclari: ReturnType<typeof setTimeout>[] = [];
export function dagitmaTitresiminiDurdur(): void {
  dagitmaSayaclari.forEach(clearTimeout);
  dagitmaSayaclari = [];
}
export function dagitmaTitresimi(adet: number, adim: number, ucus: number): void {
  dagitmaTitresiminiDurdur();
  if (!ayar.titresim || !titresimVarMi()) return;
  const tik = dagitmaTikSuresi(adim);
  // Hepsi aynı anda düşüyorsa (adım 0) tek tık
  const zamanlar = adim > 0 ? dagitmaZamanlari(adet, adim, ucus) : dagitmaZamanlari(Math.min(adet, 1), 0, ucus);
  dagitmaSayaclari = zamanlar.map((t) =>
    setTimeout(() => {
      try {
        navigator.vibrate(tik);
      } catch {
        // Titreşim yoksa geçilir
      }
    }, t),
  );
}

// Oyun arka plana gidince (başka uygulama, kilitli ekran) ses ve titreşim durur; dönünce müzik sürer.
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      dagitmaTitresiminiDurdur();
      muzikCalar?.pause();
    } else if (muzikCalar) muzikGuncelle();
  });

// Müzik kanalı: dosya varsa döngüde çalar; kapalıysa durur. Tarayıcı ilk dokunuştan önce çalmaya izin vermeyebilir.
function muzikGuncelle(): void {
  const duzey = kanalDuzeyi(ayar, 'muzik');
  if (bekletenler.size || duzey === 0 || MUZIK_DOSYALARI.length === 0 || typeof Audio !== 'function') {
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
