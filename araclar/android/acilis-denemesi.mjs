// Mağaza paketini (küçültülmüş, R8) çalışan emülatörde dener (24 Aralık 2026; DK Lite'taki yöntem; Kemal: hiçbir paket
// bu denemeden geçmeden imzalanmaz). Emülatörü ve paketi .github/workflows/acilis-denemesi.yml hazırlar.
//   node araclar/android/acilis-denemesi.mjs <çıktı klasörü>
// İlk açılışta Google'ın Avrupa izni penceresi çıkarsa "Consent"e basılır (ortak.mjs → izinPenceresi); sonra çıkarsa hatadır.
// Sırayla: ilk açılış, ikinci açılış, uçak modunda açılış; oyunun kendi akışı (deneme-ayari.mjs → akis); ödüllü reklam (→ reklam).
// Her adımda sayfadaki yakalanmamış betik hataları da toplanır; biri bile varsa kırmızı.
// Biri tutmazsa çıkış kodu 1. Çıkış kodu 3: oyunda hata yok ama Google reklam vermedi; bu da geçmiş sayılmaz.
import { appendFileSync } from 'node:fs';
import AYAR from './deneme-ayari.mjs';
import { adb, bekle, denemeKur, emulatorDursun, izinPenceresi, kabuk } from './ortak.mjs';

const d = denemeKur(AYAR, process.argv[2] ?? 'cikti');
const ozet = [];
const ucak = async (ac) => {
  kabuk(`cmd connectivity airplane-mode ${ac ? 'enable' : 'disable'}`);
  await bekle(ac ? 3 : 15);
};

// Emülatörün kendisi kapanırsa bu oyunun hatası değildir; yine de geçmiş sayılmaz (çıkış kodu 4).
process.on('uncaughtException', (e) => {
  console.error(e);
  let cihaz = '';
  try {
    cihaz = adb('get-state');
  } catch {
    // cihaz yok
  }
  console.log(cihaz.includes('device') ? '::error::deneme betiği yarıda kaldı' : '::error::EMÜLATÖR KAPANDI: oyun denenemedi, yeniden çalıştır (emulator.log)');
  process.exit(cihaz.includes('device') ? 1 : 4);
});

await emulatorDursun();
kabuk('settings put secure immersive_mode_confirmations confirmed'); // Android'in "Viewing full screen" uyarısı oyunun üstünü örter
adb('root'); // yalnız "yanıt vermiyor" kaydını (/data/anr) okuyabilmek için
await bekle(3);
adb('wait-for-device');
console.log(kabuk(`dumpsys package ${AYAR.uygulama}`).match(/version(Name|Code)=\S+/g)?.join(' '), '·', kabuk('dumpsys webviewupdate').match(/Current WebView package.*/)?.[0]);

async function acilis(ad, sn) {
  const once = d.hatalar.length;
  await d.ac(ad, sn);
  let eksik = AYAR.girisYazilari;
  let izin = false;
  for (let i = 0; i < 3 && eksik.length; i++) {
    let agac = d.ekranAgaci();
    // Google'ın Avrupa izni penceresi girişi örter. Yalnız ilk açılışta ve bir kez: "Consent"e basılır, pencere ayrı adla saklanır,
    // sonra giriş yazıları aynen aranır. Sonraki açılışlarda çıkarsa cevap hatırlanmıyor demektir; basılmaz, hata yazılır.
    const pencere = izinPenceresi(agac);
    if (pencere && ad.startsWith('1') && !izin) {
      izin = true;
      console.log(`${ad}: Avrupa izni penceresi çıktı; "Consent"e basılıyor`);
      d.yaz(`${ad}-izin-penceresi.xml`, agac);
      d.goruntu(`${ad}-izin-penceresi`);
      kabuk(`input tap ${pencere.x} ${pencere.y}`);
      await bekle(6);
      agac = d.ekranAgaci();
    } else if (pencere) {
      d.sorun(ad.startsWith('1') ? '"Consent"e basıldı ama Avrupa izni penceresi kapanmadı' : 'Avrupa izni penceresi yeniden çıktı: ilk açılışta verilen cevap hatırlanmıyor');
      d.yaz(`${ad}.xml`, agac);
      break;
    }
    d.yaz(`${ad}.xml`, agac);
    eksik = AYAR.girisYazilari.filter((y) => !agac.includes(`text="${y}"`));
    if (eksik.length) await bekle(5);
  }
  d.goruntu(ad);
  d.gunlukBak();
  try {
    await d.betikDenetimi(ad.startsWith('1'));
  } catch (e) {
    d.sorun(`betik hatalarına bakılamadı: ${e.message}`);
  }
  if (eksik.length) d.sorun(`giriş ekranında yazmıyor: ${eksik.join(', ')}`);
  ozet.push([ad, (d.hatalar.length === once ? 'temiz' : 'HATA') + (izin ? ' · Avrupa izni penceresi çıktı' : '')]);
}

await acilis('1-ilk-acilis', 40);
await acilis('2-ikinci-acilis', 35);
await ucak(true);
await acilis('3-ucak-modu', 35);
await ucak(false);

// Akış açılışlar bozuk olsa da oynanamaz; o zaman "denenmedi" yazılır ve sonuç zaten kırmızıdır.
if (!d.hatalar.length) {
  const { default: akis } = await import(AYAR.akis);
  try {
    await akis(d, { ucak, ozet });
  } catch (e) {
    d.goruntu('akis-hata');
    d.gunlukBak();
    d.sorun(`akış bozuk: ${e.message}`);
    ozet.push(['oyun akışı', 'HATA (yarıda kaldı)']);
  }
} else ozet.push(['oyun akışı', 'denenmedi (açılış geçmedi)']);

let reklamYok = false;
if (!d.hatalar.length) {
  const { default: akis } = await import(AYAR.reklam);
  try {
    reklamYok = (await akis(d, { ucak, satir: (ad, sonuc) => ozet.push([ad, sonuc]) })) === 'reklam-yok';
  } catch (e) {
    d.goruntu('reklam-hata');
    d.gunlukBak();
    d.sorun(`reklam akışı bozuk: ${e.message}`);
  }
  ozet.push(['ödüllü reklam: ipucu, geri al, reklamsız kutu', d.hatalar.length ? 'HATA' : reklamYok ? 'Google reklam vermedi; ödül akışı DENENMEDİ' : 'temiz']);
} else ozet.push(['ödüllü reklam', 'denenmedi (önceki adımlar geçmedi)']);

const tablo = ozet.map(([a, s]) => `| ${a} | ${s} |`).join('\n');
console.log(tablo);
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### ${process.env.DENEME_ADI ?? 'Emülatör'}\n\n| Adım | Sonuç |\n|---|---|\n${tablo}\n\n${d.hatalar.map((h) => `- ${h}`).join('\n')}\n`);
if (d.hatalar.length) process.exit(1);
if (reklamYok) {
  console.log('::error::Google reklam vermedi: ödül akışı denenemedi, sonuç geçmiş sayılmaz. Bir süre sonra yeniden çalıştır.');
  process.exit(3);
}
