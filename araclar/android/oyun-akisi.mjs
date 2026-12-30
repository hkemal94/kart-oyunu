// Oyunun kendi akışı, oyuncu gibi (24 Aralık 2026): Spider ve klasik solitaire'den birer el başlar, desteden kart gelir, bir
// kart parmakla sürüklenir, uygulama kapatılıp açılınca "Oyuna devam et" aynı eli açar. Sonra aynısı uçak modunda.
// Dokunuşlar ekrana; oyunun sayfası yalnız okunur. Hangi kartın nereye gidebileceğini oyunun kendi kuralları söyler
// (src/kart/spider.ts, klondike.ts); masa, oyunun sakladığı yarım elden okunur (kartOyunu.yarimEl).
import { bekle, kabuk } from './ortak.mjs';
import * as spider from '../../src/kart/spider.ts';
import * as klondike from '../../src/kart/klondike.ts';
import { readdirSync } from 'node:fs';

const SES_SAYISI = readdirSync(new URL('../../public/sesler/', import.meta.url)).length; // listeyle aynı olduğunu testler/ses.test.ts denetler

// Eller her çalıştırmada aynı dağıtılır ki kırmızı olunca aynı el kurulabilsin: oyunun rastgele sayısı deneme boyunca sabit tohumdan
// gelir (başka el için TOHUM=…). Masanın kendisi de çıktıya yazılır (<adım>-el.json).
export const TOHUM = Number(process.env.TOHUM ?? 20261224);
export const rastgele = (tohum) => () => {
  tohum = (tohum + 0x6d2b79f5) | 0;
  let t = Math.imul(tohum ^ (tohum >>> 15), 1 | tohum);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const EL = `JSON.parse(localStorage.getItem('kartOyunu.yarimEl') ?? 'null')`;
export const HAMLE = `Number(/\\d+/.exec([...document.querySelectorAll('.masa-sayaclar span')].map((e) => e.textContent).find((y) => /^Moves/.test(y)) ?? '')?.[0] ?? NaN)`;
// Ekrandaki masa: hangi kart nerede (yarım el aynı mı buradan anlaşılır).
const MASA = `(() => { const a = document.querySelector('.oyun-alani')?.getBoundingClientRect(); return a && [...document.querySelectorAll('[data-kart]')].map((e) => { const r = e.getBoundingClientRect(); return e.dataset.kart + '@' + Math.round(r.x - a.x) + ',' + Math.round(r.y - a.y); }).sort().join(' '); })()`;
const yeri = (oge) => `(() => { const r = ${oge}.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()`;
const kartYeri = (id) => yeri(`document.querySelector('[data-kart="${id}"]')`);

const OYUNLAR = {
  spider: { ad: 'Spider', sira: 1, // Yeni oyun sayfasındaki sıra: Spider 1, 2, 4 renk; klasik 1, 3 kart
   kartSayisi: 54, deste: '.masa-alt .deste', kural: spider },
  klasik: { ad: 'klasik solitaire', sira: 4, kartSayisi: 28, deste: '.deste.klasik', kural: klondike },
};

export default async function oyunAkisi(d, { ucak, ozet }) {
  const adim = async (ad, is) => {
    const once = d.hatalar.length;
    await is();
    d.gunlukBak();
    ozet.push([ad, d.hatalar.length === once ? 'temiz' : 'HATA']);
  };
  await adim('Spider: el, kart taşıma, kapat-aç, devam', () => birEl(d, 'spider', '4-spider'));
  await adim('Klasik: el, kart taşıma, kapat-aç, devam', () => birEl(d, 'klasik', '5-klasik'));
  await ucak(true);
  await adim('Uçak modu: yarım el sürer; Spider', () => birEl(d, 'spider', '6-ucak-spider', true));
  await adim('Uçak modu: klasik', () => birEl(d, 'klasik', '7-ucak-klasik'));
  await ucak(false);
  await adim('Klasik: ipucu yanarken hamle, geri al', () => ipucuHamlesi(d));
  await adim('Sesler: çalar, başka uygulamanın sesini kesmez, telefon sessizken susar', () => sesler(d));
}

// Sesin kendisi duyulamaz; Android'in ses kaydına bakılır: uygulamanın çalan sesi var mı, ses odağını (başka uygulamanın müziğini
// durduran istek) almış mı. Hangi anda hangi dosyanın çaldığı: araclar/ses-denetimi.cjs.
async function sesler(d) {
  const UYGULAMA = 'company.kems.cardsclub';
  const kayit = () => kabuk('dumpsys audio');
  // Zil ayarı: Android 15'ten önce simülatörde "set-ringer-mode" yok; zil sesi 0'a inince telefon titreşime, olmazsa rahatsız etmeyle
  // sessize geçer. Hangisi tuttuysa Android'in kendi kaydından okunur; hiçbiri tutmazsa sınama yapılmış sayılmaz.
  const zilModu = () => /mode \(external\) = (\w+)/.exec(kayit())?.[1];
  const YOLLAR = {
    sesli: ['cmd audio set-ringer-mode NORMAL', 'cmd media_session volume --stream 2 --set 5', 'cmd notification set_dnd off'],
    sessiz: ['cmd audio set-ringer-mode SILENT', 'cmd media_session volume --stream 2 --set 0', 'cmd notification set_dnd none'],
  };
  const zil = async (istenen) => {
    const tamam = () => (zilModu() === 'NORMAL') === (istenen === 'sesli');
    for (const komut of istenen === 'sesli' ? [...YOLLAR.sesli].reverse() : YOLLAR.sessiz) {
      if (tamam()) break;
      kabuk(komut);
      await bekle(1);
    }
    console.log(`zil: ${istenen} istendi, ${zilModu()}`);
    if (!tamam()) throw new Error(`simülatörün zil ayarı ${istenen} olmadı (${zilModu()}); sesler denenemedi`);
  };
  const uid = /uid:(\d+)/.exec(kabuk(`cmd package list packages -U ${UYGULAMA}`))?.[1];
  const caliyor = () => kayit().split('\n').filter((l) => l.includes(`u/pid:${uid}/`) && /AudioPlaybackConfiguration/.test(l) && /state:started/.test(l)).length > 0;
  const olunca = async (kosul) => {
    for (let i = 0; i < 16; i++) {
      if (kosul()) return true;
      await bekle(0.5);
    }
    return false;
  };
  await zil('sesli');
  await d.ac('9-ses', 8);
  const s = await d.sayfa();
  await bas(s, '.acilis .dugme.ana', '.ana-ekran');
  // Telefonun tarayıcısı paketten gelen dosyanın boyunu yazmaz (hep 0): oyunun istediği dosyalar sayılır, sonra her biri okunup çözülür.
  const ISTENEN = `[...new Set(performance.getEntriesByType('resource').map((r) => r.name).filter((a) => a.includes('/sesler/')))]`;
  if (!(await s.olana(`${ISTENEN}.length === ${SES_SAYISI}`, 10))) throw new Error(`oyun ses dosyalarını istemedi (${await s.oku(`${ISTENEN}.length`)})`);
  const bozuk = await s.oku(`Promise.all(${ISTENEN}.map(async (a) => { try { const v = await (await fetch(a)).arrayBuffer(); return (await new OfflineAudioContext(1, 1, 44100).decodeAudioData(v)).duration > 0.03 ? '' : a; } catch (e) { return a + ' ' + e; } })).then((l) => l.filter(Boolean).join(', '))`);
  if (bozuk) throw new Error(`ses dosyası okunamadı: ${bozuk}`);
  const acik = await olunca(caliyor);
  d.yaz('9-ses-acik.txt', kayit());
  if (!acik) throw new Error('telefon sesliyken oyunun sesi çalmıyor');
  const odak = kayit().split('\n').filter((l) => l.includes(UYGULAMA) && /AudioFocus|focus/i.test(l) && /requestAudioFocus|source:|-- pack/.test(l));
  if (odak.length) throw new Error(`oyun ses odağını aldı, başka uygulamanın müziği kesilir: ${odak[0].trim()}`);
  await zil('sessiz');
  await bas(s, '.ana-gunluk', '.mucadeleler'); // alt sekme çubuğu kalktı (30 Aralık 2026): Günlük ana ekrandaki düğmeden
  const sustu = await olunca(() => !caliyor());
  d.yaz('9-ses-sessiz.txt', kayit());
  if (!sustu) throw new Error('telefon sessizken oyunun sesi sürüyor');
  await zil('sesli');
  await bekle(1);
  await bas(s, '.mucadeleler .sayfa-ust .yuvarlak-dugme', '.ana-ekran');
  if (!(await olunca(caliyor))) throw new Error('telefon yeniden sesli olunca oyunun sesi dönmedi');
  console.log(`sesler: ${SES_SAYISI} dosya; sesliyken çalıyor, ses odağı alınmadı, sessizken susuyor`);
  s.kapat();
}

// İpucu yanarken gösterdiği hamle yapılınca oyun bütün ekranı kaybediyordu (24 Aralık 2026, #85): açılan tek kart temele gidince.
// Tam o durumu veren bir el kurulur, ipucuna basılır, ipucu sönmeden (1,6 sn) kart sürüklenir, geri alınır.
async function ipucuHamlesi(d) {
  await d.ac('8-ipucu', 8);
  const s = await d.sayfa();
  await bas(s, '.acilis .dugme.ana', '.ana-ekran');
  const el = await s.oku(EL); // bir önceki adımın klasik eli; yalnız masası değişir
  let masa, h;
  const r = rastgele(TOHUM);
  do {
    masa = klondike.cek(klondike.klondikeDagit(1, r));
    h = klondike.ipuclari(masa)[0];
  } while (h.tur !== 'tasi' || h.yer.tur !== 'acilan' || h.hedef.tur !== 'temel');
  await s.oku(`localStorage.setItem('kartOyunu.yarimEl', ${JSON.stringify(JSON.stringify({ ...el, masa }))})`);
  await bas(s, '.ana-dugmeler .dugme', '.masa');
  await hamleBekle(s, masa.hamle, 'ipucu eli açılmadı');
  await s.oku(`addEventListener('pointerup', () => (window.ipucuYaniyor = !!document.querySelector('.oyun-alani .ipucu')), true)`);
  d.yaz('8-ipucu-el.json', JSON.stringify({ ...el, masa }));
  const kart = masa.acilan[0];
  const orta = (k) => [k.x + k.w / 2, k.y + k.h / 2];
  let hamle = masa.hamle;
  for (let i = 1; ; i++) {
    await bekle(2); // önceki ipucu sönsün
    await s.cizildi();
    const [a, z] = [await s.oku(kartYeri(kart.id)), await s.oku(yeri(`document.querySelectorAll('.yuva.temel')[${klondike.temelNo(kart.takim)}]`))];
    await s.dokunVeSurukle('.masa-dugmeler .dugme:nth-of-type(2)', orta(a), orta(z));
    await bekle(1);
    if (!(await s.oku(`!!document.querySelector('.masa')`))) throw new Error('ipucu yanarken hamle yapılınca oyun ekranı kayboldu');
    await hamleBekle(s, ++hamle, 'ipucunun gösterdiği hamle olmadı');
    const yaniyor = await s.oku('window.ipucuYaniyor');
    if (yaniyor) {
      await s.cizildi();
      d.goruntu('8-ipucu-hamle');
    }
    if (!(await s.dokunOlana('.masa-dugmeler .dugme:nth-of-type(1)', `${HAMLE} === ${++hamle}`, 6))) throw new Error('"Geri al" hamleyi geri almadı ya da ekran kayboldu');
    // Geri almak da bir hamle sayılır (Kemal, 15 Kasım).
    if (JSON.stringify((await s.oku(EL)).masa) !== JSON.stringify({ ...masa, hamle })) throw new Error('"Geri al"dan sonra masa eskisi gibi değil');
    console.log(`ipucu: ${kart.id}, hamle ${yaniyor ? 'ipucu yanarken yapıldı' : 'geç kaldı, ipucu sönmüştü'} (${i}. deneme)`);
    if (yaniyor) break;
    if (i === 3) throw new Error('simülatör yavaş: hamle ipucu sönmeden yapılamadı, bu adım denenmiş sayılmaz; yeniden çalıştır');
  }
  s.kapat();
}

async function birEl(d, oyun, ad, onceDevam = false) {
  const o = OYUNLAR[oyun];
  await d.ac(ad, 8);
  let s = await d.sayfa();
  await bas(s, '.acilis .dugme.ana', '.ana-ekran');
  await geriTusu(s, '.acilis'); // her açılışta yeniden: hata yalnız bazı açılışlarda çıkıyordu
  await bas(s, '.acilis .dugme.ana', '.ana-ekran');
  if (onceDevam) {
    // İnternet varken başlanan el, internetsiz de sürer.
    const el = await s.oku(EL);
    await bas(s, '.ana-dugmeler .dugme.ana', '.masa');
    await hamleBekle(s, el.masa.hamle, 'yarım el açılmadı');
    await geriTusu(s, '.ana-ekran'); // el saklı kalır
  }
  const eskiEl = await s.oku(`!!${EL}`);
  await bas(s, '.ana-yeni-oyun', eskiEl ? '.yeni-el-kagidi' : '.yeni-oyun');
  if (eskiEl) await bas(s, '.yeni-el-basla', '.yeni-oyun');
  await bekle(1);
  await s.oku(`{ let tohum = ${TOHUM + Number(ad[0])}; Math.random = ${rastgele(0).toString()}; } 1`);
  if (ad.startsWith('4')) await s.cizildi();
  if (ad.startsWith('4')) d.goruntu(`${ad}-secim`);
  await bas(s, `.oyun-secenegi:nth-of-type(${o.sira})`, `.oyun-secenegi.secili:nth-of-type(${o.sira})`);
  await bas(s, '.yeni-oyun .sayfa-alt .dugme', '.masa');
  if (!(await s.olana(`document.querySelectorAll('[data-kart]').length >= ${o.kartSayisi} && !document.querySelector('.hareket-kalkani')`, 15)))
    throw new Error(`${o.ad}: kartlar dağıtılmadı (${await s.oku(`document.querySelectorAll('[data-kart]').length`)} kart)`);

  // Desteden: hamle 1 olur, el saklanır.
  let hamle = 0;
  const desteden = async () => {
    await s.dokunOlana(o.deste, `${HAMLE} === ${hamle + 1}`, 6);
    await hamleBekle(s, ++hamle, `${o.ad}: desteye dokununca kart gelmedi`);
    await s.olana(`!document.querySelector('.hareket-kalkani')`, 10);
    await bekle(1);
  };
  await desteden();
  d.yaz(`${ad}-el.json`, JSON.stringify(await s.oku(EL)));

  // Kural bir taşıma bulana kadar desteden kart; sonra kart parmakla sürüklenir.
  let beklenen;
  for (let i = 0; !beklenen; i++) {
    const { masa } = await s.oku(EL);
    if (masa.hamle !== hamle) throw new Error(`${o.ad}: saklanan el ekrandakiyle aynı değil (${masa.hamle}, ${hamle})`);
    const h = o.kural.ipuclari(masa)[0];
    if (h?.tur === 'tasi') beklenen = await tasi(s, o, masa, h);
    else if (i > 30 || !h) throw new Error(`${o.ad}: bu elde taşınacak kart çıkmadı; yeniden çalıştır`);
    else await desteden();
  }
  await hamleBekle(s, ++hamle, `${o.ad}: sürüklenen kart yerine geçmedi`);
  await bekle(1.5);
  const once = await s.oku(MASA);
  const saklanan = await s.oku(EL);
  if (JSON.stringify(saklanan.masa) !== JSON.stringify(beklenen)) throw new Error(`${o.ad}: masa, oyunun kuralının dediği gibi değil`);
  await s.cizildi();
  d.goruntu(`${ad}-kart-tasindi`);

  // Kapat, yeniden aç: "Oyuna devam et" aynı eli açar. Tarayıcı kaydı diske birkaç saniye sonra yazar; oyuncu gibi önce ana
  // ekrana çıkılır, sonra uygulama kapatılır.
  kabuk('input keyevent KEYCODE_HOME');
  await bekle(12);
  s.kapat(); // buraya kadar çıkan betik hataları da toplanır
  d.gunlukBak(); // açılış günlüğü siler
  await d.ac(`${ad}-devam`, 8);
  s = await d.sayfa();
  await bas(s, '.acilis .dugme.ana', '.ana-ekran');
  await geriTusu(s, '.acilis');
  await bas(s, '.acilis .dugme.ana', '.ana-ekran');
  await bekle(0.5);
  const yazi = await s.oku(`document.querySelector('.ana-dugmeler .dugme').innerText`);
  if (!yazi.includes('Continue')) throw new Error(`${o.ad}: kapatıp açınca "Continue" yok ("${yazi}")`); // yarım el yoksa düğme "Play" der
  if (ad.startsWith('4')) await s.cizildi();
  if (ad.startsWith('4')) d.goruntu(`${ad}-ana-ekran`);
  await bas(s, '.ana-dugmeler .dugme', '.masa');
  await hamleBekle(s, hamle, `${o.ad}: yarım el açılmadı`);
  await bekle(1.5);
  await s.cizildi();
  d.goruntu(`${ad}-devam`);
  if ((await s.oku(MASA)) !== once) throw new Error(`${o.ad}: kapatıp açınca masa aynı değil`);
  if (JSON.stringify((await s.oku(EL)).masa) !== JSON.stringify(saklanan.masa)) throw new Error(`${o.ad}: kapatıp açınca saklanan el değişti`);

  // Açılan el oynanıyor mu.
  await desteden();
  console.log(`${ad}: ${o.ad}, ${hamle} hamle; kart taşındı, kapatıp açınca aynı el sürdü`);
  s.kapat();
}

// Düğmeye basar, beklenen ekran gelene kadar bekler.
export async function bas(s, dugme, gelen) {
  if (!(await s.olana(`!!document.querySelector(${JSON.stringify(dugme)})`, 10))) throw new Error(`düğme gelmedi: ${dugme}`);
  await bekle(0.5);
  if (!(await s.dokunOlana(dugme, `!!document.querySelector(${JSON.stringify(gelen)})`, 8))) throw new Error(`"${dugme}" düğmesinden sonra ekran gelmedi: ${gelen}`);
}

// Telefonun geri tuşu. Sayfaya hiçbir şey eklenmez: Capacitor'ın "backbutton" olayını dinlemek kendi başına bir dinleyici kaydeder ve
// oyunun dinleyicisinin silindiği hatayı gizler (24 Aralık 2026: Android 13'te açılışların üçte birinde geri tuşu ölüydü).
async function geriTusu(s, gelen) {
  kabuk('input keyevent 4');
  if (!(await s.olana(`!!document.querySelector(${JSON.stringify(gelen)})`, 8))) throw new Error(`geri tuşu çalışmadı, gelmeyen ekran: ${gelen}`);
}

export async function hamleBekle(s, sayi, hata) {
  if (!(await s.olana(`${HAMLE} === ${sayi}`, 6))) throw new Error(`${hata} (hamle ${await s.oku(HAMLE)}, beklenen ${sayi})`);
}

// Kuralın söylediği taşımayı parmakla sürükleyerek yapar. Dönen: taşımadan sonra olması gereken masa.
async function tasi(s, o, masa, h) {
  const klasik = o.kural === klondike;
  const yer = klasik ? h.yer : { tur: 'sutun', no: h.kaynak, sira: h.sira };
  const hedef = klasik ? h.hedef : { tur: 'sutun', no: h.hedef };
  const kaynakSutun = yer.tur === 'sutun' ? masa.sutunlar[yer.no] : masa.acilan;
  const sira = yer.tur === 'sutun' ? yer.sira : kaynakSutun.length - 1;
  const k = await s.oku(kartYeri(kaynakSutun[sira].id));
  const ustteki = kaynakSutun[sira + 1] && (await s.oku(kartYeri(kaynakSutun[sira + 1].id)));
  const tutY = k.y + (ustteki ? Math.min(ustteki.y - k.y, k.h) : k.h) / 2; // kartın görünen şeridinin ortası
  let v;
  if (hedef.tur === 'temel') v = await s.oku(yeri(`document.querySelectorAll('.yuva.temel')[${klondike.temelNo(kaynakSutun[sira].takim)}]`));
  else {
    const son = masa.sutunlar[hedef.no].at(-1);
    v = await s.oku(son ? kartYeri(son.id) : yeri(`document.querySelectorAll('.yuva:not(.temel):not(.deste-yuvasi)')[${hedef.no}]`));
  }
  await s.surukle([k.x + k.w / 2, tutY], [v.x + v.w / 2, v.y + v.h / 2]);
  console.log(`${o.ad}: ${kaynakSutun[sira].id} sürüklendi → ${hedef.tur} ${hedef.no ?? ''}`);
  return klasik ? klondike.tasi(masa, yer, hedef) : spider.tasi(masa, h.kaynak, h.sira, h.hedef);
}
