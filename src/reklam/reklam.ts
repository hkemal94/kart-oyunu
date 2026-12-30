// Ödüllü reklam (Kemal, 9 ve 28 Aralık 2026; tasarım belgesi 5). Yalnız isteğe bağlı ödüllü reklam, iki ödül, iki ayrı reklam
// birimi: geri al ve ipucu. Reklam yalnız oyuncu düğmeye basınca açılır; banner, geçiş ve açılış reklamı yok ve eklenmez.
// Yöntem DK Lite'taki gibi (orada kapalı testte çalışıyor):
// - Telefon uygulamasında reklam AdMob'dan gelir (@capacitor-community/admob). Açılışta önce Google'ın onay aracı (UMP) çalışır;
//   onay bilgisi "reklam istenebilir" demeden reklam kütüphanesi başlatılmaz, reklam istenmez.
// - Kişiselleştirilmiş reklam hiçbir ülkede istenmez: her istek "npa". Avrupa'da kişiselleştirilmemiş reklam da onay ister.
// - Web sürümünde reklam yok: aynı düğme reklam açmadan ödülü verir; sınırlar aynı (src/reklam/sinir.ts).
// Reklam birimleri derlemede gelir (araclar/admob-kimlikleri.mjs → vite.config.ts, __ADMOB__): gerçek kimlik depoda yazmaz.
// Denetimler: araclar/reklam-kurali-denetimi.mjs, araclar/reklam-denetimi.mjs.

import { Capacitor } from '@capacitor/core';
import { sesBeklet } from '../ses/ses.ts';
import { ODUL_TURLERI, odulSay, sinirDurumu, type OdulTuru } from './sinir.ts';

// Telefon paketinde mi (web'de false: reklam yok, ödül reklamsız).
export const TELEFONDA: boolean = Capacitor.isNativePlatform();
const GERCEK: boolean = __ADMOB__.gercek;
const birim = (tur: OdulTuru): string => __ADMOB__[tur];

type AdMobModulu = typeof import('@capacitor-community/admob');
let admob: AdMobModulu | null = null;
let reklamIstenebilir = false;
let gizlilikGerekli = false;
// İzin değişince eski izinle yüklenmiş reklamlar atılır; yüklenmekte olan da sayılmaz.
let yuklemeSurumu = 0;
// Reklam birimine göre tutulur: eklenti her birim için tek reklam saklar (test kimliğinde iki ödül aynı birimdir).
const hazir = new Set<string>();
const yukleniyor = new Set<string>();
let gosteriliyor = false;
// Ekrandaki reklam kapanınca çözülür: reklam açıkken yeni reklam yüklenmez (aşağıda "Yüklemek").
let gosterimSonu: Promise<void> = Promise.resolve();
let formAcik = false; // Google'ın onay formu ya da gizlilik seçenekleri ekranda

// ---------- Ekrana haber (src/ekranlar/masaOrtak.tsx, Hakkinda.tsx) ----------

const dinleyiciler = new Set<() => void>();
let degisim = 0;
export function reklamDinle(fn: () => void): () => void {
  dinleyiciler.add(fn);
  return () => void dinleyiciler.delete(fn);
}
export const reklamDegisimi = (): number => degisim;
function haberVer(): void {
  degisim++;
  for (const fn of dinleyiciler) fn();
}

// Ödül şu an alınabilir mi. "yok": reklam hazır değil, internet yok ya da onay reklam istemeye izin vermiyor.
export type OdulDurumu = { durum: 'hazir' } | { durum: 'yok' } | { durum: 'bekle'; dk: number } | { durum: 'doldu' };
export function odulDurumu(tur: OdulTuru): OdulDurumu {
  const s = sinirDurumu(window.localStorage, tur, Date.now());
  if (s.durum !== 'uygun') return s;
  if (!TELEFONDA) return { durum: 'hazir' };
  return { durum: reklamIstenebilir && hazir.has(birim(tur)) && !gosteriliyor ? 'hazir' : 'yok' };
}

// Oyunun üstünde reklam ya da onay formu mu var. Reklam ekranı saydam bir pencere sayıldığı için telefon oyuna
// "arka plandasın" demez; elin süresi bu bilgiyle durur (masaOrtak.useSure).
export const oyununUstuKapali = (): boolean => gosteriliyor || formAcik;

// ---------- Reklamı göstermek ----------

// Reklamın kapanma haberi kaybolursa (ör. reklam açıkken oyunun simgesine basılınca Android reklam ekranını kapatır) oyun
// duraklı kalmasın (DK Lite). Süreye değil Android'in işaretine bakılır: reklam ayrı bir ekrandır; o üstteyken oyunun ekranı
// durur ("pause"), ancak üstü yeniden açılınca döner ("resume"). Ana ekrana çıkıp dönünce reklamın ekranı öne gelir, oyuna
// "resume" gelmez. Reklam göründüğünde oyunun ekranı durmamışsa yalnız kapanma haberi beklenir.
interface OneDonus {
  dondu: Promise<void>;
  birak(): void;
}
// Ekran döndükten sonra, yolda olan ödül ya da kapanma haberi için kısa bekleme (teknik değer).
const HABER_BEKLEME_MS = 3000;
async function oneDonusuDinle(m: AdMobModulu): Promise<OneDonus> {
  let dondur = () => {};
  const dondu = new Promise<void>((coz) => (dondur = coz));
  const birakilacak: { remove(): Promise<void> }[] = [];
  let durdu = false;
  let ayriEkran = false;
  let sayac = 0;
  try {
    const { App } = await import('@capacitor/app');
    birakilacak.push(
      await App.addListener('pause', () => {
        durdu = true;
        window.clearTimeout(sayac);
      }),
      await m.AdMob.addListener(m.RewardAdPluginEvents.Showed, () => (ayriEkran = durdu)),
      await App.addListener('resume', () => {
        durdu = false;
        if (ayriEkran) sayac = window.setTimeout(dondur, HABER_BEKLEME_MS);
      }),
    );
  } catch {
    // dinlenemedi: yalnız kapanma haberi beklenir
  }
  return {
    dondu,
    birak: () => {
      window.clearTimeout(sayac);
      for (const d of birakilacak) void d.remove();
    },
  };
}

// Ödülü ister: web'de hemen verir; telefonda reklamı gösterir. Oyuncu reklamı sonuna kadar izlerse true; yarıda kapatırsa ya
// da reklam gelmezse false (ödül yok). Ödül kazanıldığında reklam hâlâ ekrandadır: cevap ancak reklam kapanınca döner.
// Aynı anda tek reklam: reklam açılırken gelen ikinci istek (çift dokunuş) false döner, ödül bir kez verilir.
// Eklenti göstermeyi reddederse (reklamı bulamadı, Google göstermedi) kutuda "şu an reklam yok" yazar, yerine hemen yenisi istenir.
export async function odulIste(tur: OdulTuru): Promise<boolean> {
  if (odulDurumu(tur).durum !== 'hazir') return false;
  if (!TELEFONDA) {
    odulSay(window.localStorage, tur, Date.now());
    haberVer();
    return true;
  }
  if (!admob) return false;
  gosteriliyor = true;
  hazir.delete(birim(tur));
  let gosterimBitti = () => {};
  gosterimSonu = new Promise<void>((coz) => (gosterimBitti = coz));
  sesBeklet('reklam', true); // reklam boyunca oyunun sesi, müziği ve titreşimi susar
  haberVer();
  let odullendi = false;
  let bitti = false;
  let donus: OneDonus | null = null;
  let dinleyici: { remove(): Promise<void> } | null = null;
  try {
    let kapandi = () => {};
    const kapanis = new Promise<void>((coz) => (kapandi = coz));
    dinleyici = await admob.AdMob.addListener(admob.RewardAdPluginEvents.Dismissed, () => kapandi());
    donus = await oneDonusuDinle(admob);
    const reklam = admob.AdMob.showRewardVideoAd({ adId: birim(tur) }).then(() => {
      if (bitti) return; // oyun sürdükten sonra gelen haber sayılmaz
      odullendi = true;
      odulSay(window.localStorage, tur, Date.now());
      return kapanis;
    });
    // Kapanma haberi gelmezse oyunun ekranının öne dönmesi yeter: ödül kazanıldıysa verilir, kazanılmadıysa verilmez.
    await Promise.race([reklam, donus.dondu]);
  } catch {
    // yarıda kapandı ya da gösterilemedi: ödül yok
  } finally {
    bitti = true;
    donus?.birak();
    void dinleyici?.remove();
    sesBeklet('reklam', false);
    gosteriliyor = false;
    gosterimBitti();
    void yukle(birim(tur)); // gösterilen ya da gösterilemeyen reklamın yerine hemen yenisi istenir
    haberVer();
  }
  return odullendi;
}

// ---------- Yüklemek ----------

// Yüklenemeyen reklam bir dakika sonra yeniden denenir; bir istek en çok bir dakika beklenir (teknik beklemeler; oyun
// dengesine girmez).
const YENIDEN_DENEME_MS = 60 * 1000;
const YUKLEME_SINIRI_MS = 60 * 1000;

// Reklamlar TEKER TEKER yüklenir, reklam ekrandayken yüklenmez (30 Aralık 2026). Önlem: eklenti (@capacitor-community/admob
// 9.0.1) yüklenen reklamları iş parçacığı güvenli olmayan bir tabloda saklıyor, Google'ın kitaplığı "yüklendi" haberini arka plan
// iş parçacıklarında veriyor. İki birim aynı anda yüklenirken iki haber aynı ana gelirse biri tablodan düşebilir: oyun reklamı
// hazır sanar, eklenti "No Reward Video Ad can be shown" diye reddeder. DK Lite'ın denemesinde bir kez görülen açılmayan reklamın
// en güçlü adayı budur; kanıtlanmadı. Mağaza paketinde iki ayrı birim vardır (deneme paketinde ikisi aynı test birimi).
let yuklemeSirasi: Promise<void> = Promise.resolve();

function yukle(adId: string): Promise<void> {
  if (!admob || !reklamIstenebilir || hazir.has(adId) || yukleniyor.has(adId)) return Promise.resolve();
  yukleniyor.add(adId);
  const is = yuklemeSirasi.then(() => gosterimSonu).then(() => birYukle(adId));
  yuklemeSirasi = is;
  return is;
}

// Hata fırlatmaz (sıra kopmasın).
async function birYukle(adId: string): Promise<void> {
  const m = admob;
  const surum = yuklemeSurumu;
  let sayac = 0;
  try {
    if (!m || !reklamIstenebilir) return;
    const istek = m.AdMob.prepareRewardVideoAd({ adId, isTesting: !GERCEK, npa: true }).then(() => {
      if (surum !== yuklemeSurumu) return; // bu arada izin değişti: eski izinle gelen reklam sayılmaz
      hazir.add(adId); // süre sınırından sonra gelen reklam da kullanılır
      haberVer();
    });
    // Hiç cevap gelmezse istek sonsuza kadar beklenmez; hata gibi sayılır, yeniden denenir.
    await Promise.race([istek, new Promise((_, red) => (sayac = window.setTimeout(red, YUKLEME_SINIRI_MS)))]);
    // İzin değiştiyse reklam yeni izinle baştan istenir.
    if (surum !== yuklemeSurumu) window.setTimeout(() => void yukle(adId), 0);
  } catch {
    // Yüklenemedi (internet yok, reklam yok, cevap yok): bir süre sonra yeniden denenir; kutuda "şu an reklam yok" yazar.
    window.setTimeout(() => void yukle(adId), YENIDEN_DENEME_MS);
  } finally {
    window.clearTimeout(sayac);
    yukleniyor.delete(adId);
  }
}

// ---------- Onay ve başlatma ----------

function onayIsle(bilgi: { canRequestAds: boolean; privacyOptionsRequirementStatus: string }): void {
  reklamIstenebilir = bilgi.canRequestAds;
  gizlilikGerekli = bilgi.privacyOptionsRequirementStatus === 'REQUIRED';
}

let baslatildi = false;
async function reklamKutuphanesiniBaslat(m: AdMobModulu): Promise<void> {
  if (!reklamIstenebilir) return;
  if (!baslatildi) {
    // Reklam içerik sınıfı PG (hedef yaş 13 ve üstü; DK Lite'taki gibi).
    await m.AdMob.initialize({
      initializeForTesting: !GERCEK,
      maxAdContentRating: m.MaxAdContentRating.ParentalGuidance,
    });
    baslatildi = true;
  }
  for (const adId of new Set(ODUL_TURLERI.map(birim))) void yukle(adId);
}

// Google'ın formu ekrandayken elin süresi durur.
async function formla<T>(ac: () => Promise<T>): Promise<T> {
  formAcik = true;
  haberVer();
  try {
    return await ac();
  } finally {
    formAcik = false;
    haberVer();
  }
}

// Açılışta (src/main.tsx), olmazsa bir dakika arayla yeniden: web'de hiçbir şey yapmaz.
export async function reklamBaslat(): Promise<void> {
  if (!TELEFONDA) return;
  try {
    const m = await import('@capacitor-community/admob');
    admob = m;
    let bilgi = await m.AdMob.requestConsentInfo();
    if (bilgi.isConsentFormAvailable && bilgi.status === m.AdmobConsentStatus.REQUIRED) {
      bilgi = await formla(() => m.AdMob.showConsentForm());
    }
    onayIsle(bilgi);
    await reklamKutuphanesiniBaslat(m);
  } catch {
    // Onay bilgisi gelmedi (ör. internet yok): reklam istenmez, oyun oynanır. İnternet sonradan gelirse uygulama kapatılıp
    // açılmadan yeniden denenir.
    reklamIstenebilir = false;
    window.setTimeout(() => void reklamBaslat(), YENIDEN_DENEME_MS);
  }
  haberVer();
}

// Ayarlar → Hakkında → "Gizlilik seçenekleri": yalnız Google'ın formu gerekiyorsa (Avrupa) görünür.
export const gizlilikSecenegiGerekli = (): boolean => TELEFONDA && gizlilikGerekli;

// Oyuncu onayını sonradan değiştirir; dönünce onay bilgisi yenilenir (geri çekilirse reklam istenmez).
export async function gizlilikSecenekleriAc(): Promise<void> {
  if (!admob) return;
  const m = admob;
  try {
    await formla(() => m.AdMob.showPrivacyOptionsForm());
    onayIsle(await m.AdMob.requestConsentInfo());
    yuklemeSurumu++; // seçim değişmiş olabilir: eski izinle yüklenmiş (ve yüklenmekte olan) reklamlar atılır
    hazir.clear();
    await reklamKutuphanesiniBaslat(m);
  } catch {
    // form açılamadı
  }
  haberVer();
}
