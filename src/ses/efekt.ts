// Kart sesleri (Kemal seçti, 25 Aralık 2026: A yönü, gerçek kart kaydı). Dosyalar public/sesler/, kaynak ve lisans docs/lisanslar.md.
// Yöntem DK Lite'taki gibi Web Audio: <audio> telefonun ses odağını alır, oyuncunun dinlediği müziği durdurur ya da kısar; Web
// Audio başka uygulamanın sesiyle birlikte çalar. Web Audio yoksa, dosya inmezse ya da çözülemezse oyun sessiz sürer.
// Telefon sessizde ya da titreşimdeyse oyun da sessizdir (Android: sessizMod.ts; iPhone: "ambient" oturum).
// Titreşim burada değil, ses.ts'te. Testleri testler/ses.test.ts.
import type { SesAyari } from './ses.ts';
import { telefonSessizMi } from './sessizMod.ts';

export type SesAni = 'kaldirma' | 'birakma' | 'gecersiz' | 'deste' | 'dagitma' | 'seri' | 'kazanma' | 'dugme';

// Birden çok dosya sırayla değişir ki aynı ses üst üste gelmesin.
const dosya = (an: SesAni, adet: number) => Array.from({ length: adet }, (_, i) => `sesler/${an}-a${i + 1}.mp3`);
export const SES_DOSYALARI: Record<SesAni, string[]> = {
  kaldirma: dosya('kaldirma', 3), // kart seçildi ya da sürüklenmeye başladı
  birakma: dosya('birakma', 3), // kart yerine geçti (klasikte temele giden de)
  gecersiz: dosya('gecersiz', 1), // kart gidemedi, sallandı
  deste: dosya('deste', 3), // klasikte desteden kart açıldı
  dagitma: dosya('dagitma', 3), // kartlar dağıtılıyor
  seri: dosya('seri', 1), // Spider'da papazdan asa dizi tamamlandı
  kazanma: dosya('kazanma', 1), // el kazanıldı
  dugme: dosya('dugme', 1), // düğmeye dokunuldu
};

// Efektin düzeyi (0-1); kapalıysa 0
export const efektDuzeyi = (a: SesAyari) => (a.efekt ? Math.max(0, Math.min(100, a.seviye)) / 100 : 0);

// Çalınacak dosya: efekt kapalıysa ya da seviye 0'sa null
export function calinacakDosya(a: SesAyari, an: SesAni, no = 0, dosyalar = SES_DOSYALARI): string | null {
  const liste = dosyalar[an];
  return efektDuzeyi(a) === 0 || liste.length === 0 ? null : liste[no % liste.length];
}

// Masada ne olduğu: iki durum arasındaki farktan çalınacak ses. Dağıtmanın sesi burada değil (ses.ts → dagitma).
export interface MasaDurumu {
  hamle: number;
  eslesme: number; // Spider: tamamlanan dizi; klasik: temellerdeki kart
  deste: number; // destede kalan kart
  kazandi: boolean;
}
export function masaSesi(oyun: 'spider' | 'klasik', once: MasaDurumu, simdi: MasaDurumu): SesAni | null {
  if (simdi.kazandi) return once.kazandi ? null : 'kazanma';
  if (simdi.eslesme > once.eslesme) return oyun === 'spider' ? 'seri' : 'birakma';
  if (simdi.hamle <= once.hamle) return null; // yeni el ya da değişen bir şey yok
  if (oyun === 'spider') return simdi.deste < once.deste ? null : 'birakma'; // desteden gelen kartların kendi sesi var
  return simdi.deste < once.deste || (once.deste === 0 && simdi.deste > 0) ? 'deste' : 'birakma';
}

let ayar: SesAyari = { muzik: true, efekt: true, seviye: 100, titresim: true };
let baglam: AudioContext | null = null;
let baglamYok = false; // tarayıcı desteklemiyor ya da açılamadı
let sessiz = true; // telefon sessizde mi; ilk cevap gelene kadar ses çalmaz
let sorulan = -Infinity;
const SORMA_ARALIGI_MS = 1000;
const sesler = new Map<string, AudioBuffer>();
const sira = {} as Record<SesAni, number>;

let bekliyor = false; // reklam ekranda (ses.ts → sesBeklet)
const calabilir = () => efektDuzeyi(ayar) > 0 && !sessiz && !bekliyor && document.visibilityState !== 'hidden';

export function efektAyarla(yeni: SesAyari): void {
  ayar = yeni;
  if (typeof document !== 'undefined') uyandir();
}

// Reklam açılınca susar; kapanınca döner (telefon bu arada sessize alındıysa susmaya devam eder)
export function efektBeklet(beklet: boolean): void {
  if (beklet === bekliyor) return;
  bekliyor = beklet;
  if (typeof document === 'undefined') return;
  if (beklet) uyandir();
  else void sor();
}

async function yukle(b: AudioContext, yol: string): Promise<void> {
  try {
    const cevap = await fetch(yol);
    if (cevap.ok) sesler.set(yol, await b.decodeAudioData(await cevap.arrayBuffer()));
  } catch {
    // Dosya inmedi ya da çözülemedi: o ses çalmaz, oyun sürer
  }
}

// Çalınacaksa bağlam uyanır, çalınmayacaksa (kapalı, telefon sessiz, arka plan) uyur. Bağlam ilk dokunuşta kurulur (dokununca).
function uyandir(): void {
  if (!baglam) return;
  if (calabilir()) {
    if (baglam.state !== 'running') void baglam.resume().catch(() => {});
  } else if (baglam.state === 'running') void baglam.suspend().catch(() => {});
}

async function sor(): Promise<void> {
  sorulan = performance.now();
  sessiz = await telefonSessizMi();
  uyandir();
}

// Tarayıcı sesi yalnız dokunuşla açar: ilk dokunuşta bağlam kurulur, dosyalar bir kez iner. Efektler kapalıysa hiçbir şey inmez.
function dokununca(): void {
  if (performance.now() - sorulan > SORMA_ARALIGI_MS) void sor(); // oyuncu telefonu oyun açıkken de sessize alabilir
  if (!baglam && !baglamYok && calabilir()) {
    try {
      // iPhone (Safari 16.4+): başka uygulamanın müziğiyle birlikte çal, onu durdurma; telefon sessizdeyken sus
      const oturum = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (oturum) oturum.type = 'ambient';
      baglam = new AudioContext();
      for (const yol of Object.values(SES_DOSYALARI).flat()) void yukle(baglam, yol);
    } catch {
      baglamYok = true;
    }
  }
  uyandir();
}

// Ses hazır değilse (bağlam uyuyor, dosya inmedi) hiç çalmaz: sonradan geç çalmasın
export function sesCal(an: SesAni): void {
  const yol = calinacakDosya(ayar, an, sira[an] ?? 0);
  if (!yol || !baglam || baglam.state !== 'running' || !calabilir()) return;
  const ses = sesler.get(yol);
  sira[an] = (sira[an] ?? 0) + 1;
  if (!ses) return;
  try {
    const kaynak = baglam.createBufferSource();
    const kazanc = baglam.createGain();
    kaynak.buffer = ses;
    kazanc.gain.value = efektDuzeyi(ayar);
    kaynak.connect(kazanc).connect(baglam.destination);
    kaynak.start();
  } catch {
    // Çalınamadı; oyun sessiz sürer
  }
}

if (typeof document !== 'undefined') {
  void sor();
  document.addEventListener('pointerdown', dokununca, true);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') uyandir();
    else void sor();
  });
  // Bütün düğmeler tek yerden; destenin kendi sesi var
  document.addEventListener('click', (e) => {
    const d = e.target instanceof Element ? e.target.closest('button') : null;
    if (d && !d.matches('.deste')) sesCal('dugme');
  });
}
