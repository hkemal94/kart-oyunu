// Oyunda yazan sürüm Android paketinin ayarından gelir (android/app/build.gradle → versionName; vite.config.ts), ayrıca
// elle yazılmaz. Sondaki ".0" yazılmaz: 1.0.0 ekranda "1.0", 1.0.1 "1.0.1".
export const SURUM: string = __SURUM__;

// Telefon uygulamasına giren derleme mi (`npm run build:magaza`)? Web sürümünü anlatan yazılar orada görünmez.
export const MAGAZA: boolean = import.meta.env.MODE === 'magaza';
