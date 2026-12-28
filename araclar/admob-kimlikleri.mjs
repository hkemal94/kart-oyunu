// AdMob kimliklerinin tek kaynağı. Bu depo herkese açık: gerçek kimlik koda, belgeye, PR'a yazılmaz. GitHub Secrets'tan
// gelir ve yalnız imzalanacak pakete girer (Settings → Secrets and variables → Actions → Secrets; docs/magaza/android-paketi.md → "AdMob kimlikleri"):
//   ADMOB_UYGULAMA (ca-app-pub-…~…), ADMOB_GERI_AL ve ADMOB_IPUCU (ca-app-pub-…/…)
// Üçü de yoksa Google'ın herkese açık test kimlikleri. Biri eksik ya da yanlışsa hata: gerçek ile test karışmaz.
// ADMOB_ZORUNLU=1 (imzalanacak paket; "Android paketi" iş akışı): üçü de eksiksiz olmalı, test kimliği kabul edilmez.
//   node araclar/admob-kimlikleri.mjs   → durumu yazar (kimliğin kendisini yazmaz), sorun varsa çıkış kodu 1
import { pathToFileURL } from 'node:url';

export const TEST_YAYINCI = '3940256099942544'; // Google'ın test yayıncısı
const TEST = {
  uygulama: `ca-app-pub-${TEST_YAYINCI}~3347511713`,
  geriAl: `ca-app-pub-${TEST_YAYINCI}/5224354917`, // Android test ödüllü reklam birimi
  ipucu: `ca-app-pub-${TEST_YAYINCI}/5224354917`,
};
const DEGISKENLER = [
  ['uygulama', 'ADMOB_UYGULAMA', /^ca-app-pub-(\d{16})~\d{10}$/],
  ['geriAl', 'ADMOB_GERI_AL', /^ca-app-pub-(\d{16})\/\d{10}$/],
  ['ipucu', 'ADMOB_IPUCU', /^ca-app-pub-(\d{16})\/\d{10}$/],
];

export function admobKimlikleri(env = process.env) {
  const zorunlu = env.ADMOB_ZORUNLU === '1';
  const deger = Object.fromEntries(DEGISKENLER.map(([ad, d]) => [ad, (env[d] ?? '').trim()]));
  if (!zorunlu && !Object.values(deger).some(Boolean)) return { gercek: false, ...TEST, sorunlar: [] };
  const sorunlar = [];
  const yayincilar = new Set();
  for (const [ad, d, bicim] of DEGISKENLER) {
    const yayinci = bicim.exec(deger[ad])?.[1];
    if (!deger[ad]) sorunlar.push(`${d} boş`);
    else if (!yayinci) sorunlar.push(`${d} biçimi yanlış (${ad === 'uygulama' ? 'ca-app-pub-…~…' : 'ca-app-pub-…/…'} olmalı)`);
    else if (yayinci === TEST_YAYINCI) sorunlar.push(`${d} Google'ın test kimliği; gerçek kimlik olmalı`);
    else yayincilar.add(yayinci);
  }
  if (yayincilar.size > 1) sorunlar.push('kimlikler aynı AdMob hesabından değil');
  if (deger.geriAl && deger.geriAl === deger.ipucu) sorunlar.push('ADMOB_GERI_AL ile ADMOB_IPUCU aynı; iki ayrı reklam birimi olmalı');
  return { gercek: true, ...deger, sorunlar };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { gercek, sorunlar } = admobKimlikleri();
  if (sorunlar.length) {
    console.error(`::error::AdMob kimlikleri: ${sorunlar.join(' · ')} (docs/magaza/android-paketi.md → "AdMob kimlikleri")`);
    process.exit(1);
  }
  console.log(gercek ? 'AdMob: üç gerçek kimlik de var ve biçimleri doğru' : 'AdMob: gerçek kimlik verilmedi, Google\'ın test kimlikleri kullanılıyor (bu paket imzalanmaz)');
}
