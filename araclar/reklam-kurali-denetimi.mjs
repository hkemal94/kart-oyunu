// Reklam kuralı denetimi (Kemal, 28 Aralık 2026: yalnız isteğe bağlı ödüllü reklam; yöntem DK Lite'tan). Her derlemede çalışır, tutmazsa derleme durur.
//  1. Kişiselleştirilmiş reklam hiçbir ülkede istenmez: her istek "npa", formda izin verilse de. src/reklam/reklam.ts'in gerçek
//     kodu, AdMob'un taklidiyle ülke ülke açılır ve reklam isteğindeki npa değerine bakılır. İnternet sonradan gelirse onay
//     ve reklam yeniden denenir.
//  2. Kendiliğinden açılan, araya giren ya da banner reklam yok: açılışta reklam gösterilmez; kodda yalnız ödüllü reklam çağrısı
//     var, o da tek yerde (odulIste).
//  3. Ödül kazanılınca oyun, reklam kapanana kadar beklemede kalır; yarıda kapanan reklam ödül vermez.
//  4. Reklam yokken "yok" denir; web'de reklam açılmadan ödül verilir; içerik sınıfı PG.
import { build } from 'esbuild';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const gecici = mkdtempSync(join(tmpdir(), 'kart-reklam-'));
const hatalar = [];

const TAKLIT = {
  '@capacitor/core': 'export const Capacitor = { isNativePlatform: () => !globalThis.TAKLIT.web }; export const registerPlugin = () => ({});',
  '@capacitor/app': 'export const App = { addListener: async () => ({ remove: async () => {} }) };',
  '@capacitor-community/admob': `
    const g = new Proxy({}, { get: (_, a) => globalThis.TAKLIT[a], set: (_, a, v) => ((globalThis.TAKLIT[a] = v), true) });
    export const AdMob = {
      requestConsentInfo: async () => { if (g.internetYok) throw new Error('internet yok'); return g.bilgi; },
      showConsentForm: async () => { g.form++; return (g.bilgi = g.formSonucu); },
      showPrivacyOptionsForm: async () => { g.form++; },
      initialize: async (o) => { g.baslatma.push(o); },
      prepareRewardVideoAd: async (o) => { g.istekler.push(o); },
      addListener: async (ad, fn) => { if (ad !== 'onRewardedVideoAdDismissed') return { remove: async () => {} }; g.dinleyen = fn; return { remove: async () => { g.dinleyen = null; } }; },
      showRewardVideoAd: async () => { g.gosterilen++; if (g.yaridaKapat) throw new Error('yarıda kapandı'); },
    };
    export const RewardAdPluginEvents = { Dismissed: 'onRewardedVideoAdDismissed', Showed: 'onRewardedVideoAdShowed' };
    export const AdmobConsentStatus = { REQUIRED: 'REQUIRED' };
    export const MaxAdContentRating = { ParentalGuidance: 'ParentalGuidance' };`,
};

const FORMSUZ = { status: 'NOT_REQUIRED', isConsentFormAvailable: false, canRequestAds: true, privacyOptionsRequirementStatus: 'NOT_REQUIRED' };
const AVRUPA_SORULACAK = { status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: false, privacyOptionsRequirementStatus: 'REQUIRED' };
const AVRUPA_CEVAPLI = { ...AVRUPA_SORULACAK, status: 'OBTAINED', canRequestAds: true };
const BILINMEYEN = { status: 'UNKNOWN', isConsentFormAvailable: false, canRequestAds: true, privacyOptionsRequirementStatus: 'UNKNOWN' };

// [durum, saat dilimi, telefonun dili, Google'ın onay bilgisi, beklenen npa (null: istek yok)]
const DURUMLAR = [
  ['Brezilya', 'America/Sao_Paulo', 'pt-BR', FORMSUZ, true],
  ['Hindistan', 'Asia/Kolkata', 'en-IN', FORMSUZ, true],
  ['Pakistan', 'Asia/Karachi', 'en-PK', FORMSUZ, true],
  ['ABD', 'America/New_York', 'en-US', FORMSUZ, true],
  ['Brezilya, telefonu Türkçe', 'America/Sao_Paulo', 'tr-TR', FORMSUZ, true],
  ['Saat dilimi bilinmiyor, telefon Türkçe', undefined, 'tr-TR', FORMSUZ, true],
  ['Google onay durumunu bilmiyor', 'Asia/Tokyo', 'ja-JP', BILINMEYEN, true],
  ['Türkiye', 'Europe/Istanbul', 'tr-TR', FORMSUZ, true],
  ['Avrupa, formu cevapladı', 'Europe/Berlin', 'de-DE', AVRUPA_SORULACAK, true],
  ['Avrupa, önceden cevaplamış', 'Europe/Paris', 'fr-FR', AVRUPA_CEVAPLI, true],
  ['Avrupa, form cevapsız ama istek açık', 'Europe/Berlin', 'de-DE', { ...AVRUPA_SORULACAK, isConsentFormAvailable: false, canRequestAds: true }, true],
  ['İnternet yok', 'America/Sao_Paulo', 'pt-BR', null, null],
];

try {
  await build({
    entryPoints: [join(KOK, 'src/reklam/reklam.ts')], bundle: true, format: 'esm', outfile: join(gecici, 'reklam.mjs'), logLevel: 'error',
    define: { 'import.meta.env': '{}', __ADMOB__: 'globalThis.TAKLIT.birimler' },
    plugins: [{
      name: 'taklit',
      setup(b) {
        b.onResolve({ filter: /^@capacitor/ }, (a) => ({ path: a.path, namespace: 'taklit' }));
        b.onLoad({ filter: /.*/, namespace: 'taklit' }, (a) => ({ contents: TAKLIT[a.path] }));
      },
    }],
  });
  const paket = pathToFileURL(join(gecici, 'reklam.mjs')).href;
  const asilSaat = Intl.DateTimeFormat;
  const an = () => new Promise((r) => setTimeout(r, 0));
  const IKI = { gercek: true, geriAl: 'birim-geri-al', ipucu: 'birim-ipucu' };
  const TEK = { gercek: false, geriAl: 'birim-test', ipucu: 'birim-test' }; // test kimliğinde iki ödül aynı birim
  let no = 0;
  const kur = async (ek) => {
    const kayit = new Map();
    const g = (globalThis.TAKLIT = { birimler: IKI, bilgi: FORMSUZ, formSonucu: AVRUPA_CEVAPLI, internetYok: false, istekler: [], baslatma: [], form: 0, gosterilen: 0, sonra: [], ...ek });
    globalThis.window = { localStorage: { getItem: (k) => kayit.get(k) ?? null, setItem: (k, v) => void kayit.set(k, v) }, setTimeout: (is) => g.sonra.push(is), clearTimeout: () => {} };
    const m = await import(`${paket}?${no++}`);
    await m.reklamBaslat();
    await an();
    return [m, g];
  };
  const hazirMi = (m, tur) => m.odulDurumu(tur).durum === 'hazir';

  for (const [ad, dilim, dil, bilgi, beklenen] of DURUMLAR)
    for (const birimler of [IKI, TEK]) {
      const adet = new Set([birimler.geriAl, birimler.ipucu]).size;
      Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { language: dil, languages: [dil] } });
      Intl.DateTimeFormat = () => ({ resolvedOptions: () => ({ timeZone: dilim }) });
      const [m, g] = await kur({ birimler, bilgi, internetYok: bilgi === null });
      Intl.DateTimeFormat = asilSaat;
      const npa = g.istekler.map((o) => o.npa);
      if (beklenen === null ? npa.length : npa.length !== adet || npa.some((n) => n !== beklenen))
        hatalar.push(`${ad}: beklenen ${beklenen === null ? 'istek yok' : `npa=${beklenen} (${adet} istek)`}, gelen ${JSON.stringify(npa)}`);
      if (g.istekler.some((o) => o.isTesting === birimler.gercek)) hatalar.push(`${ad}: isTesting yanlış`);
      if (g.baslatma.some((o) => o.maxAdContentRating !== 'ParentalGuidance') || (beklenen !== null && g.baslatma.length !== 1)) hatalar.push(`${ad}: içerik sınıfı PG değil`);
      if (g.gosterilen) hatalar.push(`${ad}: oyuncu basmadan reklam gösterildi`);
      if (g.internetYok) {
        if (m.odulDurumu('ipucu').durum !== 'yok' || (await m.odulIste('ipucu')) || g.gosterilen) hatalar.push(`${ad}: internet yokken "reklam yok" denmedi`);
        Object.assign(g, { internetYok: false, bilgi: FORMSUZ });
        for (const is of g.sonra.splice(0)) is();
        await an();
        if (g.istekler.length !== adet || !hazirMi(m, 'ipucu')) hatalar.push(`${ad}: internet gelince ödül düğmesi açılmadı`);
      }
    }

  for (const birimler of [IKI, TEK]) {
    const [m, g] = await kur({ birimler });
    let haber = 0;
    m.reklamDinle(() => haber++);
    let cevap = null;
    void m.odulIste('ipucu').then((c) => (cevap = c));
    if (!m.oyununUstuKapali() || (await m.odulIste('geriAl'))) hatalar.push('reklam açılırken oyun sürdü ya da ikinci reklam açıldı');
    await an();
    if (cevap !== null || !m.oyununUstuKapali()) hatalar.push('ödül kazanılınca oyun reklam kapanmadan sürdü');
    g.dinleyen?.();
    await an();
    if (cevap !== true || m.oyununUstuKapali() || !haber) hatalar.push('reklam kapanınca ödül verilmedi ya da oyun beklemede kaldı');
    if (g.gosterilen !== 1) hatalar.push(`tek basışta ${g.gosterilen} reklam gösterildi`);
    if (!hazirMi(m, 'geriAl')) hatalar.push('ipucu reklamından sonra geri al reklamı hazır değil');
    g.yaridaKapat = true;
    if ((await m.odulIste('geriAl')) || m.oyununUstuKapali()) hatalar.push('yarıda kapanan reklam ödül verdi ya da oyun beklemede kaldı');
    await an();
    if (!hazirMi(m, 'geriAl')) hatalar.push('yarıda kapanan reklam günün hakkından düştü ya da yeni reklam istenmedi');
  }

  // Avrupa: form çıkar, sonra "Gizlilik seçenekleri" görünür; izin geri çekilirse reklam kalmaz.
  {
    const [m, g] = await kur({ bilgi: AVRUPA_SORULACAK });
    if (g.form !== 1 || !m.gizlilikSecenegiGerekli()) hatalar.push('Avrupa: onay formu ya da "Gizlilik seçenekleri" çıkmadı');
    g.bilgi = { ...AVRUPA_CEVAPLI, canRequestAds: false };
    await m.gizlilikSecenekleriAc();
    if (m.odulDurumu('ipucu').durum !== 'yok') hatalar.push('Avrupa: izin geri çekildi, reklam hâlâ sunuluyor');
  }
  // Web: hiçbir şey istenmez, ödül reklamsız verilir.
  {
    const [m, g] = await kur({ web: true });
    if (!(await m.odulIste('ipucu')) || g.istekler.length || g.gosterilen || m.gizlilikSecenegiGerekli()) hatalar.push("web'de ödül reklamsız verilmedi");
    if (m.odulDurumu('ipucu').durum === 'hazir' && m.odulDurumu('geriAl').durum !== 'hazir') hatalar.push('iki ödülün sınırı karıştı');
  }
} finally {
  rmSync(gecici, { recursive: true, force: true });
}

// Kodda başka reklam türü yok; ödüllü reklam yalnız bir yerde gösterilir.
const kod = readdirSync(join(KOK, 'src'), { recursive: true })
  .filter((d) => /\.tsx?$/.test(d))
  .map((d) => [d, readFileSync(join(KOK, 'src', d), 'utf8')]);
for (const [d, ic] of kod) {
  const yasak = ic.match(/\b(showBanner|resumeBanner|prepareInterstitial|showInterstitial|\w*RewardInterstitial\w*|\w*AppOpen\w*|\w*NativeAd\w*)\b/);
  if (yasak) hatalar.push(`src/${d}: izin verilmeyen reklam türü (${yasak[0]})`);
}
const gosterme = kod.reduce((n, [, ic]) => n + ic.split('showRewardVideoAd(').length - 1, 0);
if (gosterme !== 1) hatalar.push(`ödüllü reklam ${gosterme} yerde gösteriliyor; yalnız odulIste içinde olmalı`);

if (hatalar.length) {
  console.error('reklam-kurali-denetimi:\n  - ' + hatalar.join('\n  - '));
  process.exit(1);
}
console.log(`Reklam kuralı tutuyor (${DURUMLAR.length} durum): hiçbir yerde kişiselleştirme yok, kendiliğinden açılan reklam yok.`);
