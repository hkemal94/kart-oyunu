// Üretilen Android paketinin (.aab) içine bakar (24 Aralık 2026; DK Lite'taki yöntem). Küçültme (R8), adıyla bulunup
// parametresiz kurucusuyla kurulan bir sınıfı ya da kurucusunu silerse uygulama telefonda çöker; derleme bunu söylemez.
// DK Lite 1.0.1 ve 1.0.2 böyle çıktı (WorkDatabase_Impl). Biri eksikse hata verir, paket yüklenmez.
//   node araclar/android/aab-denetimi.mjs [paket.aab] [--ayrinti]
// Bakılanlar: manifestteki bütün ekran, hizmet, alıcı, sağlayıcı ve androidx.startup sınıfları; Capacitor eklentileri;
// Room veritabanları (…_Impl) ve WorkManager'ın adıyla kurduğu sınıflar. AdMob kimlikleri: manifestteki uygulama kimliği ve oyunun
// içindeki iki reklam birimi araclar/admob-kimlikleri.mjs'in verdiğiyle aynı olmalı (ADMOB_ZORUNLU=1: gerçek kimlik şart).
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { admobKimlikleri } from '../admob-kimlikleri.mjs';
import AYAR from './deneme-ayari.mjs';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '../..');
const AAB = process.argv[2] ?? join(KOK, 'android/app/build/outputs/bundle/release/app-release.aab');
if (!existsSync(AAB)) {
  console.error(`aab-denetimi: paket yok: ${AAB}`);
  process.exit(1);
}
const unzip = (...a) => execFileSync('unzip', a, { maxBuffer: 1 << 28 });
const icerik = unzip('-Z1', AAB).toString().split('\n');
const oku = (yol) => unzip('-p', AAB, yol);

// Dex dosyasından: sınıf adı → parametresiz kurucusu var mı (biçim: source.android.com/docs/core/runtime/dex-format).
function dexSiniflari(d) {
  const u4 = (o) => d.readUInt32LE(o);
  const u2 = (o) => d.readUInt16LE(o);
  let yer = 0;
  const uleb = () => {
    let s = 0;
    for (let k = 0; ; k += 7) {
      const b = d[yer++];
      s |= (b & 0x7f) << k;
      if (b < 0x80) return s >>> 0;
    }
  };
  const dizi = (i) => {
    yer = u4(u4(60) + i * 4);
    uleb();
    return d.toString('utf8', yer, d.indexOf(0, yer));
  };
  const tip = (i) => dizi(u4(u4(68) + i * 4));
  const sonuc = new Map();
  for (let i = 0; i < u4(96); i++) {
    const c = u4(100) + i * 32;
    let kurucu = false;
    const veri = u4(c + 24);
    if (veri) {
      yer = veri;
      const [sabit, ornek, dogrudan] = [uleb(), uleb(), uleb(), uleb()];
      for (let k = 0; k < (sabit + ornek) * 2; k++) uleb();
      for (let k = 0, no = 0; k < dogrudan; k++) {
        no += uleb();
        uleb();
        uleb();
        const donus = yer;
        const m = u4(92) + no * 8;
        const parametreler = u4(u4(76) + u2(m + 2) * 12 + 8);
        if (!parametreler && dizi(u4(m + 4)) === '<init>') kurucu = true;
        yer = donus;
      }
    }
    sonuc.set(tip(u4(c)).slice(1, -1).replaceAll('/', '.'), kurucu);
  }
  return sonuc;
}
const siniflar = new Map(icerik.filter((y) => /^base\/dex\/.*\.dex$/.test(y)).flatMap((y) => [...dexSiniflari(oku(y))]));

const gereken = new Map(); // sınıf → neden
const manifest = oku('base/manifest/AndroidManifest.xml').toString('latin1');
// Manifestin sınıf adı taşıyan alanları: bileşenler ve startup kayıtları. Paketin kendi sınıfı olmayanlar (izin, eylem) elenir.
for (const [ad] of manifest.matchAll(/(?:androidx|com|company)\.[\w.$]*\.[A-Z][\w$]*/g))
  if (/(Activity|Service|Receiver|Provider|Initializer|Proxy)$/.test(ad) && !/CustomTabsService$/.test(ad)) gereken.set(ad, 'manifest');
for (const e of JSON.parse(oku('base/assets/capacitor.plugins.json').toString())) gereken.set(e.classpath, 'Capacitor eklentisi');
for (const ad of AYAR.siniflar) gereken.set(ad, 'uygulamanın kendi sınıfı');
// WorkManager yalnız onu getiren kütüphane (ör. AdMob) varsa pakettedir.
if (/androidx\.work\.WorkManagerInitializer/.test(manifest)) {
  gereken.set('androidx.work.impl.WorkDatabase_Impl', 'Room veritabanı');
  for (const ad of ['OverwritingInputMerger', 'ArrayCreatingInputMerger']) gereken.set(`androidx.work.${ad}`, 'WorkManager');
}
for (const ad of siniflar.keys()) if (/Database_Impl$/.test(ad)) gereken.set(ad, 'Room veritabanı');

const sorunlar = [...gereken]
  .filter(([ad]) => !siniflar.get(ad))
  .map(([ad, neden]) => `${ad} (${neden}): ${siniflar.has(ad) ? 'parametresiz kurucusu silinmiş' : 'pakette yok'}`);
// Kimliklerin kendisi yazılmaz, yalnız sonucu.
const kimlik = admobKimlikleri();
sorunlar.push(...kimlik.sorunlar);
const ayni = (yazi, beklenen) => {
  const bulunan = new Set(yazi.match(/ca-app-pub-\d{16}[/~]\d{10}/g));
  return bulunan.size === beklenen.size && [...beklenen].every((b) => bulunan.has(b));
};
const oyunKodu = icerik.filter((y) => /^base\/assets\/public\/.*\.(js|html)$/.test(y)).map((y) => oku(y).toString('latin1')).join('\n');
if (!ayni(manifest, new Set([kimlik.uygulama]))) sorunlar.push('manifestteki AdMob uygulama kimliği beklenen değil');
if (!ayni(oyunKodu, new Set([kimlik.geriAl, kimlik.ipucu]))) sorunlar.push('oyunun içindeki reklam birimleri beklenen değil');
if (gereken.size < AYAR.enAzSinif) sorunlar.push(`yalnız ${gereken.size} sınıf bulundu; denetim boşa çalışıyor`);
if (sorunlar.length) {
  console.error(`aab-denetimi: paketi YÜKLEME (eksik sınıf varsa uygulama çöker):\n  ${sorunlar.join('\n  ')}`);
  process.exit(1);
}
console.log(`Pakette adıyla kurulan ${gereken.size} sınıfın hepsi ve kurucuları yerinde; AdMob kimlikleri ${kimlik.gercek ? 'gerçek ve verilenlerle aynı' : "Google'ın test kimlikleri (bu paket imzalanmaz)"}`);
console.log(`Manifestte geçen izin adları: ${[...new Set(manifest.match(/(?:android|com|company)\.[\w.]*permission\.\w+|company\.[\w.]+_PERMISSION/g))].join(', ')}`);
if (process.argv.includes('--ayrinti')) console.log([...gereken.keys()].join('\n'));
