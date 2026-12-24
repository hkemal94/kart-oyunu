// Oyunun kendi akışı, oyuncu gibi (24 Aralık 2026): Spider ve klasik solitaire'den birer el başlar, desteden kart gelir, bir
// kart parmakla sürüklenir, uygulama kapatılıp açılınca "Oyuna devam et" aynı eli açar. Sonra aynısı uçak modunda.
// Dokunuşlar ekrana; oyunun sayfası yalnız okunur. Hangi kartın nereye gidebileceğini oyunun kendi kuralları söyler
// (src/kart/spider.ts, klondike.ts); masa, oyunun sakladığı yarım elden okunur (kartOyunu.yarimEl).
import { bekle, kabuk } from './ortak.mjs';
import * as spider from '../../src/kart/spider.ts';
import * as klondike from '../../src/kart/klondike.ts';

const EL = `JSON.parse(localStorage.getItem('kartOyunu.yarimEl') ?? 'null')`;
const HAMLE = `Number(/\\d+/.exec([...document.querySelectorAll('.masa-sayaclar span')].map((e) => e.textContent).find((y) => /^Moves/.test(y)) ?? '')?.[0] ?? NaN)`;
// Ekrandaki masa: hangi kart nerede (yarım el aynı mı buradan anlaşılır).
const MASA = `(() => { const a = document.querySelector('.oyun-alani')?.getBoundingClientRect(); return a && [...document.querySelectorAll('[data-kart]')].map((e) => { const r = e.getBoundingClientRect(); return e.dataset.kart + '@' + Math.round(r.x - a.x) + ',' + Math.round(r.y - a.y); }).sort().join(' '); })()`;
const yeri = (oge) => `(() => { const r = ${oge}.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()`;
const kartYeri = (id) => yeri(`document.querySelector('[data-kart="${id}"]')`);

const OYUNLAR = {
  spider: { ad: 'Spider', sira: 1, kartSayisi: 54, deste: '.masa-alt .deste', kural: spider },
  klasik: { ad: 'klasik solitaire', sira: 2, kartSayisi: 28, deste: '.deste.klasik', kural: klondike },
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
}

async function birEl(d, oyun, ad, onceDevam = false) {
  const o = OYUNLAR[oyun];
  await d.ac(ad, 8);
  let s = await d.sayfa();
  await bas(s, '.acilis .dugme.ana', '.ana-ekran');
  if (onceDevam) {
    // İnternet varken başlanan el, internetsiz de sürer.
    const el = await s.oku(EL);
    await bas(s, '.ana-dugmeler .dugme.ana', '.masa');
    await hamleBekle(s, el.masa.hamle, 'yarım el açılmadı');
    kabuk('input keyevent 4'); // geri tuşu: ana ekrana döner, el saklı kalır
    if (!(await s.olana(`!!document.querySelector('.ana-ekran')`, 5))) throw new Error('geri tuşu ana ekrana dönmedi');
  }
  const eskiEl = await s.oku(`!!${EL}`);
  await bas(s, '.ana-dugmeler .dugme:last-child', eskiEl ? '.birak-soru' : '.secim');
  if (eskiEl) await bas(s, '.birak-dugmeler .dugme.ana', '.secim');
  await bekle(1);
  if (ad.startsWith('4')) d.goruntu(`${ad}-secim`);
  await bas(s, `.oyun-karti:nth-of-type(${o.sira}) .dugme.ana`, '.masa');
  if (!(await s.olana(`document.querySelectorAll('[data-kart]').length >= ${o.kartSayisi} && !document.querySelector('.hareket-kalkani')`, 15)))
    throw new Error(`${o.ad}: kartlar dağıtılmadı (${await s.oku(`document.querySelectorAll('[data-kart]').length`)} kart)`);

  // Desteden: hamle 1 olur, el saklanır.
  let hamle = 0;
  const desteden = async () => {
    await s.dokun(o.deste);
    await hamleBekle(s, ++hamle, `${o.ad}: desteye dokununca kart gelmedi`);
    await s.olana(`!document.querySelector('.hareket-kalkani')`, 10);
    await bekle(1);
  };
  await desteden();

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
  d.goruntu(`${ad}-kart-tasindi`);
  s.kapat();

  // Kapat, yeniden aç: "Oyuna devam et" aynı eli açar. Tarayıcı kaydı diske birkaç saniye sonra yazar; oyuncu gibi önce ana
  // ekrana çıkılır, sonra uygulama kapatılır.
  kabuk('input keyevent KEYCODE_HOME');
  await bekle(12);
  d.gunlukBak(); // açılış günlüğü siler
  await d.ac(`${ad}-devam`, 8);
  s = await d.sayfa();
  await bas(s, '.acilis .dugme.ana', '.ana-ekran');
  await bekle(0.5);
  const yazi = await s.oku(`document.querySelector('.ana-dugmeler .dugme').innerText`);
  if (!yazi.includes('Continue game')) throw new Error(`${o.ad}: kapatıp açınca "Continue game" yok ("${yazi}")`);
  if (ad.startsWith('4')) d.goruntu(`${ad}-ana-ekran`);
  await bas(s, '.ana-dugmeler .dugme', '.masa');
  await hamleBekle(s, hamle, `${o.ad}: yarım el açılmadı`);
  await bekle(1.5);
  d.goruntu(`${ad}-devam`);
  if ((await s.oku(MASA)) !== once) throw new Error(`${o.ad}: kapatıp açınca masa aynı değil`);
  if (JSON.stringify((await s.oku(EL)).masa) !== JSON.stringify(saklanan.masa)) throw new Error(`${o.ad}: kapatıp açınca saklanan el değişti`);

  // Açılan el oynanıyor mu.
  await desteden();
  console.log(`${ad}: ${o.ad}, ${hamle} hamle; kart taşındı, kapatıp açınca aynı el sürdü`);
  s.kapat();
}

// Düğmeye basar, beklenen ekran gelene kadar bekler.
async function bas(s, dugme, gelen) {
  if (!(await s.olana(`!!document.querySelector(${JSON.stringify(dugme)})`, 10))) throw new Error(`düğme gelmedi: ${dugme}`);
  await bekle(0.5);
  await s.dokun(dugme);
  if (!(await s.olana(`!!document.querySelector(${JSON.stringify(gelen)})`, 8))) throw new Error(`"${dugme}" düğmesinden sonra ekran gelmedi: ${gelen}`);
}

async function hamleBekle(s, sayi, hata) {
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
