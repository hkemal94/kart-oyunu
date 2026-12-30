// Ödüllü reklam, oyuncu gibi (28 Aralık 2026; yöntem DK Lite'tan): ipucu hakkı bitmişken İpucu → kutu → reklam → ipucu yanar; geri al hakkı
// bitmişken Geri al → kutu → reklam → bir hak; uçak modunda kutuda "reklam yok" yazar, oyun sürer. Dokunuşlar ekrana; oyunun sayfası
// yalnız okunur. Başta tek seferlik kayıt kurulur (klasik el, haklar 0), yoksa altı hak tüketmek gerekirdi.
//
// Gerçek reklam riski: Google, emülatörü kendiliğinden test cihazı sayar
// (https://developers.google.com/admob/android/next-gen/test-ads). Yine de günlükte "configured as a test device" görülmeden reklam
// düğmesine basılmaz. Reklamın kendisine hiç dokunulmaz; kapatmak için telefonun geri tuşu, ona cevap vermeyen iki parçalı reklamda
// yalnız kumanda satırındaki düğme kullanılır, o da ekranda "Test Ad" yazısı okunduysa (reklam-kapatma.mjs).
// 30 Aralık 2026: yarıda kapanan reklam da denenir (reklam açıkken oyunun simgesine basılır; Android reklam ekranını kapatır). Hak
// gelmemeli, günün sayacı artmamalı, kutu açık kalmalı. Reklamın içine dokunulmaz.
import AYAR from './deneme-ayari.mjs';
import { bekle, kabuk } from './ortak.mjs';
import { bas, HAMLE, hamleBekle, rastgele, TOHUM } from './oyun-akisi.mjs';
import { reklamEkraniOku } from './reklam-kapatma.mjs';
import * as klondike from '../../src/kart/klondike.ts';

const [GERI_AL, IPUCU] = [1, 2].map((n) => `.masa-dugmeler .dugme:nth-of-type(${n})`);
const KUTU = '.oyun-sonu-kutu[data-reklam]';
const HAK = (dugme) => `Number(document.querySelector('${dugme} .hak').textContent)`;
const SAYAC = (tur) => `(JSON.parse(localStorage.getItem('kartOyunu.reklam') ?? '{}').sayi ?? {}).${tur} ?? 0`;
const SURE = `(() => { const y = /(\\d+):(\\d\\d)$/.exec([...document.querySelectorAll('.masa-sayaclar span')].map((e) => e.textContent.trim()).find((t) => /\\d:\\d\\d$/.test(t)) ?? ''); return y ? y[1] * 60 + +y[2] : NaN; })()`;

// Reklam isteği başarısız olursa oyun bir dakika sonra yeniden ister, bir istek en çok bir dakika sürer (src/reklam/reklam.ts):
// iki yeni denemeye yetecek bekleme.
const REKLAM_BEKLEME_SN = 150;
// Ödüllü reklam en çok 60 saniye sayılır; iki parçalı reklam ve yavaş simülatör için pay.
const KAPANMA_SINIRI_SN = 300;

export default async function reklamAkisi(d, { ucak, satir = () => {} }) {
  // Reklam gelmedi: ekran ve bütün günlük saklanır, neden yazılır. Dönen değer sonucu kırmızı yapar.
  const reklamYok = (ad) => {
    d.goruntu(`${ad}-yok`);
    const g = d.gunlukBak();
    d.yaz(`${ad}-yok.log`, g);
    const satirlar = (g.match(/.*(No fill|no ad config|ERROR_CODE\w+|Failed to load ad|onAdFailedToLoad|LoadAdError|Unable to resolve host|ERR_\w+|misconfiguration).*/gi) ?? []).map((x) => x.replace(/ca-app-pub-[\d/~]+/g, '[kimlik]').slice(0, 400));
    const yazi = satirlar.join();
    // Google reklamı verdi ama videosu inmedi: video sunucusuna giden istek cevapsız (28 Aralık 2026, Android 16; oyunla ilgisi yok).
    const olay = (ad) => [...g.matchAll(new RegExp(`"event":"${ad}","components":\\["(network_request_[\\w-]+)"\\](.*)`, 'g'))];
    const cevaplanan = new Set(olay('onNetworkResponse').map((m) => m[1]));
    const videoGelmedi = olay('onNetworkRequest').some((m) => /googlevideo\.com/.test(m[2]) && !cevaplanan.has(m[1]));
    const neden = videoGelmedi ? 'Google reklamı verdi, videosu inmedi (video sunucusu bu makineye cevap vermedi)'
      : /No fill|NO_FILL|no ad config/i.test(yazi) ? 'Google bu istekte reklam vermedi (no fill)'
      : /Unable to resolve host|ERR_|NETWORK/i.test(yazi) ? 'internet hatası'
      : satirlar.length ? 'başka yükleme hatası' : 'günlükte hata yazmıyor (istek cevap vermemiş olabilir)';
    console.log(`::warning::${ad}: reklam gelmedi. Neden: ${neden}\n${satirlar.slice(-5).join('\n')}`);
    return 'reklam-yok';
  };
  const usttekiEkran = () => kabuk('dumpsys activity activities | grep -E "topResumedActivity|mResumedActivity|ResumedActivity:"');
  const reklamEkrani = () => /AdActivity/.test(usttekiEkran());

  // Reklam açıldıktan sonra kapanana kadar. Dönen: reklamın ekranda kaldığı süre (sn, en az).
  const reklamiBitir = async (ad) => {
    const basla = Date.now();
    await bekle(6);
    d.goruntu(`${ad}-reklam`);
    let test = false;
    let son = basla;
    let geri = 0;
    for (let i = 0; reklamEkrani(); i++) {
      son = Date.now();
      const sn = Math.round((son - basla) / 1000);
      if (sn > KAPANMA_SINIRI_SN) throw new Error(`${ad}: reklam ${KAPANMA_SINIRI_SN} saniyede kapanmadı`);
      const agac = d.ekranAgaci();
      const r = reklamEkraniOku(agac);
      test ||= r.test;
      console.log(`${ad}: ${sn}. sn: ${agac ? [r.test ? '"Test Ad"' : '"Test Ad" yazısı yok', r.parca, r.odul && 'ödül verildi', r.sonraki && 'sıradaki reklam düğmesi var'].filter(Boolean).join(', ') : 'ekran okunamadı'}`);
      if (agac) d.yaz(`${ad}-reklam-${i}.xml`, agac);
      if (r.sonraki && r.dugme) kabuk(`input tap ${r.dugme.join(' ')}`);
      else if (r.odul || sn > 35) { // ağaç hiç okunamasa da ödül süresi dolmuş olabilir
        d.goruntu(`${ad}-reklam-sonu`);
        // Önce geri tuşu; iki kez cevap vermediyse kapatma düğmesi.
        if (geri++ < 2 || !r.dugme) kabuk('input keyevent 4');
        else kabuk(`input tap ${r.dugme.join(' ')}`);
      }
      await bekle(3);
    }
    if (!usttekiEkran().includes('company.kems.cardsclub')) throw new Error(`${ad}: reklamdan sonra oyun önde değil: ${usttekiEkran()}`);
    console.log(`${ad}: reklam kapandı${test ? '' : '; "Test Ad" yazısı hiç okunamadı, reklam ekranında düğmeye basılmadı'}`);
    await bekle(5); // yoldaki haber için oyunun kendi beklemesi 3 sn
    return (son - basla) / 1000;
  };

  // Kutu açık: reklamı açar, ekranı görünür görünmez kapatır (kısa test reklamı 5 sn'de ödülü verir; beklenirse ödül hak edilir).
  // Dönen: 'kapandi' (gerçek yarıda kapatma: ödül yok, sınandı), 'odullu' (Google kapanıştan önce ödülü verdi, günlükte
  // "admob_reward_granted"; yarıda sayılmaz, ödül tam bir kez gelmiş olmalı: sınandı), 'izlendi' (reklam bu yolla kapanmadı, sonuna
  // kadar izlendi), 'reklam-yok'.
  const odulSayisi = () => (d.gunlukBak().match(/admob_reward_granted/g) ?? []).length;
  const yaridaKapat = async (s, ad, tur, dugme) => {
    if (!(await s.olana(`document.querySelector('${KUTU}')?.dataset.reklam === 'hazir'`, REKLAM_BEKLEME_SN))) return 'reklam-yok';
    if (!/configured as a test device/.test(d.gunlukBak())) throw new Error('emülatörün test cihazı olduğu günlükte yok; gerçek reklam riski, reklam açılmadı');
    const [hak, sayac, verilen] = [await s.oku(HAK(dugme)), await s.oku(SAYAC(tur)), odulSayisi()];
    await s.dokun(`${KUTU} .dugme.ana`);
    let acildi = false;
    for (let i = 0; i < 80 && !(acildi = reklamEkrani()); i++) await bekle(0.25);
    if (!acildi) throw new Error(`${ad}: reklam ekranı açılmadı`);
    kabuk(`am start -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -n ${AYAR.uygulama}/${AYAR.etkinlik}`);
    let kapandi = false;
    for (let i = 0; i < 24 && !(kapandi = !reklamEkrani()); i++) await bekle(0.5);
    if (!kapandi) {
      console.log(`::warning::${ad}: oyunun simgesine basınca reklam kapanmadı; yarıda kapatma emülatörde YAPILAMADI (sahte eklentiyle denenir)`);
      await reklamiBitir(ad);
      return 'izlendi';
    }
    const hakEdildi = odulSayisi() - verilen;
    await bekle(6); // yoldaki haber için oyunun kendi beklemesi 3 sn
    d.goruntu(`${ad}-sonra`);
    const son = { kutu: await s.oku(`!!document.querySelector('${KUTU}')`), hak: await s.oku(HAK(dugme)), sayac: await s.oku(SAYAC(tur)) };
    console.log(`${ad}: kapanmadan önce Google'ın verdiği ödül ${hakEdildi}; hak ${hak} → ${son.hak}, günün sayacı ${sayac} → ${son.sayac}, kutu ${son.kutu ? 'açık' : 'kapandı'}`);
    if (hakEdildi > 0) {
      if (son.kutu || son.sayac !== sayac + 1) throw new Error(`${ad}: kapanmadan ödülü hak edilen reklam ödülü bir kez vermedi: ${JSON.stringify(son)}`);
      return 'odullu';
    }
    if (!son.kutu || son.hak !== hak || son.sayac !== sayac) throw new Error(`${ad}: yarıda kapanan reklam ödül verdi ya da kutuyu kapattı: ${JSON.stringify(son)}`);
    return 'kapandi';
  };

  // Kutu açık: reklam hazır olunca izler; ödülün geldiğini ve elin süresinin durduğunu sınar.
  const izle = async (s, ad, tur) => {
    if (reklamEkrani()) throw new Error(`${ad}: kutuda düğmeye basılmadan reklam açıldı`);
    if (!(await s.olana(`document.querySelector('${KUTU}')?.dataset.reklam === 'hazir'`, REKLAM_BEKLEME_SN))) return false;
    await s.cizildi();
    d.goruntu(`${ad}-kutu`);
    const yazi = await s.oku(`document.querySelector('${KUTU}').innerText`);
    if (!yazi.includes('Watch an ad') || !yazi.includes('No, thanks') || !yazi.includes('+1')) throw new Error(`${ad}: kutuda ne kazanılacağı ya da düğmeler yazmıyor: ${yazi}`);
    if (!/configured as a test device/.test(d.gunlukBak())) throw new Error('emülatörün test cihazı olduğu günlükte yok; gerçek reklam riski, reklam açılmadı');
    const [sure, an] = [await s.oku(SURE), Date.now()];
    await s.dokun(`${KUTU} .dugme.ana`);
    let acildi = false;
    for (let i = 0; i < 40 && !(acildi = reklamEkrani()); i++) await bekle(0.5);
    if (!acildi) throw new Error(`${ad}: reklam ekranı açılmadı`);
    const reklam = await reklamiBitir(ad);
    if (!(await s.olana(`!document.querySelector('${KUTU}')`, 10))) throw new Error(`${ad}: reklam izlendi, kutu kapanmadı (ödül gelmedi)`);
    const [artan, gecen] = [(await s.oku(SURE)) - sure, (Date.now() - an) / 1000];
    console.log(`${ad}: elin süresi ${artan} sn arttı; geçen ${Math.round(gecen)} sn, reklam en az ${Math.round(reklam)} sn`);
    if (!(artan <= gecen - reklam + 3)) throw new Error(`${ad}: reklam açıkken elin süresi durmadı`);
    if ((await s.oku(SAYAC(tur))) !== 1) throw new Error(`${ad}: günün ödül sayısı 1 olmadı`);
    d.goruntu(`${ad}-sonra`);
    return true;
  };

  // Kayıt: ilk ipucusu "taşı" olan klasik el; iki cep de boş.
  const r = rastgele(TOHUM + 9);
  let masa;
  do masa = klondike.cek(klondike.klondikeDagit(1, r));
  while (klondike.ipuclari(masa)[0]?.tur !== 'tasi');
  const el = { surum: 1, oyun: 'klasik', zorluk: 1, saniye: 5, masa };
  const elAc = async (ad) => {
    await d.ac(ad, 8);
    const s = await d.sayfa();
    await bas(s, '.acilis .dugme.ana', '.ana-ekran');
    await bas(s, '.ana-dugmeler .dugme', '.masa');
    await bekle(1);
    return s;
  };
  await d.ac('9-reklam-hazirlik', 5);
  let s = await d.sayfa();
  await s.oku(`(() => { const L = localStorage; L.removeItem('kartOyunu.reklam'); for (const c of ['ipucu', 'geriAl']) L.setItem('kartOyunu.' + c, '{"kalan":0}'); L.setItem('kartOyunu.yarimEl', ${JSON.stringify(JSON.stringify(el))}); return 1; })()`);
  s.kapat();
  // Tarayıcı kaydı diske birkaç saniye sonra yazar; hemen kapatılırsa kayıt gider.
  kabuk('input keyevent KEYCODE_HOME');
  await bekle(12);

  // Gerçek yarıda kapatma hangi reklam yerinde oldu (hiç olmadıysa özet "yapılamadı" yazar).
  let yaridaOldu = '';
  // İpucu: cep boş. Reklam gelmezse uygulama en çok üç kez yeniden açılır.
  for (let tur = 1; ; tur++) {
    s = await elAc(`10-ipucu-reklam-${tur}`);
    await hamleBekle(s, masa.hamle, 'deneme eli açılmadı (deneme betiğinin sorunu)');
    if ((await s.oku(HAK(IPUCU))) !== 0) throw new Error('ipucu düğmesinde kalan sayı 0 yazmıyor');
    if (!(await s.dokunOlana(IPUCU, `!!document.querySelector('${KUTU}')`, 6))) throw new Error('ipucu hakkı bitmişken kutu açılmadı');
    const yarida = await yaridaKapat(s, '10a-yarida', 'ipucu', IPUCU);
    if (yarida === 'izlendi' || yarida === 'odullu') {
      if (!(await s.olana(`!document.querySelector('${KUTU}')`, 10)) || (await s.oku(SAYAC('ipucu'))) !== 1) throw new Error('10a-yarida: ödülü hak edilen reklam ödülü bir kez vermedi');
      break;
    }
    if (yarida === 'kapandi') yaridaOldu = 'ipucu';
    if (yarida === 'kapandi' && (await izle(s, '10-ipucu', 'ipucu'))) break;
    reklamYok(`10-ipucu-reklam-${tur}`);
    s.kapat();
    if (tur === 3) return 'reklam-yok';
  }
  if ((await s.oku(HAK(IPUCU))) !== 0) throw new Error('reklamla gelen ipucu kullanılmadı');
  // Aynı masada yeniden bakmak hak istemez: ipucu yanar, kutu açılmaz.
  await bekle(2);
  if (!(await s.dokunOlana(IPUCU, `!!document.querySelector('.oyun-alani .ipucu')`, 6))) throw new Error('reklamdan sonra ipucu gösterilmedi');
  if (await s.oku(`!!document.querySelector('${KUTU}')`)) throw new Error('aynı masada ikinci bakışta kutu açıldı');
  d.gunlukBak();

  // Geri al: cep boş.
  let hamle = masa.hamle;
  const desteden = async () => {
    await s.dokunOlana('.deste.klasik', `${HAMLE} === ${hamle + 1}`, 6);
    await hamleBekle(s, ++hamle, 'desteye dokununca kart gelmedi');
    await bekle(1);
  };
  await desteden();
  if (!(await s.dokunOlana(GERI_AL, `!!document.querySelector('${KUTU}')`, 6))) throw new Error('geri al hakkı bitmişken kutu açılmadı');
  // İpucunda gerçek yarıda kapatma olmadıysa burada bir kez daha denenir.
  let geriAlIzlendi = false;
  if (!yaridaOldu) {
    const yarida = await yaridaKapat(s, '11a-yarida', 'geriAl', GERI_AL);
    if (yarida === 'reklam-yok') return reklamYok('11-geri-al');
    if (yarida === 'kapandi') yaridaOldu = 'geri al';
    else {
      if (!(await s.olana(`!document.querySelector('${KUTU}')`, 10)) || (await s.oku(SAYAC('geriAl'))) !== 1) throw new Error('11a-yarida: ödülü hak edilen reklam ödülü bir kez vermedi');
      geriAlIzlendi = true;
    }
  }
  if (!yaridaOldu) console.log('::warning::yarıda kapatma: iki reklam yerinde de gerçek yarıda kapatma olmadı; YAPILAMADI');
  satir('reklam yarıda kapandı', yaridaOldu ? `${yaridaOldu}: ödül yok, sayaç artmadı, kutu açık kaldı` : 'yapılamadı');
  if (!geriAlIzlendi && !(await izle(s, '11-geri-al', 'geriAl'))) return reklamYok('11-geri-al');
  if ((await s.oku(HAK(GERI_AL))) !== 1) throw new Error('reklamdan sonra geri al hakkı 1 olmadı');
  if (!(await s.dokunOlana(GERI_AL, `${HAMLE} === ${hamle + 1}`, 6))) throw new Error('reklamla gelen hak kullanılamadı');
  hamle++;
  if ((await s.oku(HAK(GERI_AL))) !== 0) throw new Error('kullanılan geri al hakkı düşmedi');
  await desteden();
  d.gunlukBak();
  kabuk('input keyevent KEYCODE_HOME');
  await bekle(12);
  s.kapat();

  // Uçak modunda: kutuda sakin yazı, reklam düğmesi yok; "No, thanks" kapatır, oyun sürer.
  await ucak(true);
  s = await elAc('12-reklamsiz');
  await hamleBekle(s, hamle, 'yarım el açılmadı');
  if ((await s.oku(HAK(GERI_AL))) !== 0) throw new Error('kapatıp açınca geri al hakkı yenilendi');
  await desteden();
  if (!(await s.dokunOlana(GERI_AL, `document.querySelector('${KUTU}')?.dataset.reklam === 'yok'`, 6))) throw new Error('internet yokken kutuda "reklam yok" yazmıyor');
  const yazi = await s.oku(`document.querySelector('${KUTU}').innerText`);
  if (yazi.includes('Watch an ad') || !yazi.includes('No ad is available')) throw new Error(`internet yokken kutu yanlış: ${yazi}`);
  await s.cizildi();
  d.goruntu('12-reklamsiz-kutu');
  if (!(await s.dokunOlana(`${KUTU} .dugme.ikincil`, `!document.querySelector('${KUTU}')`, 6))) throw new Error('"No, thanks" kutuyu kapatmadı');
  await desteden();
  d.gunlukBak();
  s.kapat();
  await ucak(false);
  return 'tamam';
}
