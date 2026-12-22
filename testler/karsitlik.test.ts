// Koyu temada yazı ile zemin arasındaki karşıtlık (22 Aralık 2026: sayfa başlıkları lacivert üstünde lacivert kalmıştı). Tarayıcı
// gerekmez: stil.css okunur, aşağıdaki her yazı için renk, zemin ve opaklık kuralların sırasına ve ağırlığına göre bulunur.
// Yeni menü sayfası ya da yeni yazı türü eklenince YAZILAR'a satır girer. Küçük yazı en az 4,5:1.
// Burada olmayanlar: basılamayan soluk ögeler (gelecek günler, kilitli seçenekler).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

type Oge = { etiket: string; siniflar: string[]; tema?: string };
type Parca = { etiket: string; siniflar: string[]; degil: string[]; tema?: string; kok: boolean; cocuk: boolean };
type Kural = { yol: Parca[]; agirlik: number; sira: number; ozellik: Record<string, string> };

// ---------- stil.css: yalnız düz kurallar (@media ve @keyframes dışarıda; menü renkleri orada değil) ----------
const css = readFileSync(new URL('../src/stil.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const kurallar: Kural[] = [];
function secici(metin: string): Parca[] | null {
  const yol: Parca[] = [];
  let cocuk = false;
  for (const p of metin.trim().replace(/\s*>\s*/g, ' > ').split(/\s+/)) {
    if (p === '>') {
      cocuk = true;
      continue;
    }
    const degil = [...p.matchAll(/:not\(\.([\w-]+)\)/g)].map((e) => e[1]);
    const tema = p.match(/\[data-tema='(\w+)'\]/)?.[1];
    const kalan = p.replace(/:not\(\.[\w-]+\)/g, '').replace(/\[data-tema='\w+'\]/, '');
    const e = kalan.match(/^(:root)?([a-z][\w]*)?((?:\.[\w-]+)*)$/);
    if (!e) return null; // öbür sözde sınıflar, öznitelikler, ::before
    yol.push({ etiket: e[2] ?? '', siniflar: e[3].split('.').filter(Boolean), degil, tema, kok: !!e[1], cocuk });
    cocuk = false;
  }
  return yol;
}
{
  let i = 0;
  let sira = 0;
  while (i < css.length) {
    const ac = css.indexOf('{', i);
    if (ac < 0) break;
    const bas = css.slice(i, ac).trim();
    let son = ac + 1;
    for (let d = 1; d > 0; son++) d += css[son] === '{' ? 1 : css[son] === '}' ? -1 : 0;
    i = son;
    if (bas.startsWith('@')) continue;
    const ozellik: Record<string, string> = {};
    for (const o of css.slice(ac + 1, son - 1).split(/;(?![^(]*\))/)) {
      const k = o.indexOf(':');
      if (k > 0) ozellik[o.slice(0, k).trim()] = o.slice(k + 1).trim();
    }
    for (const s of bas.split(',')) {
      const yol = secici(s);
      if (!yol) continue;
      const agirlik = yol.reduce((t, p) => t + 100 * (p.siniflar.length + p.degil.length + (p.tema ? 1 : 0) + (p.kok ? 1 : 0)) + (p.etiket ? 1 : 0), 0);
      kurallar.push({ yol, agirlik, sira: sira++, ozellik });
    }
  }
}
const uyar = (p: Parca, o: Oge, kok: boolean) =>
  (!p.kok || kok) && (!p.tema || p.tema === o.tema) && (!p.etiket || p.etiket === o.etiket) && p.siniflar.every((s) => o.siniflar.includes(s)) && !p.degil.some((s) => o.siniflar.includes(s));
function eslesir(yol: Parca[], ogeler: Oge[]): boolean {
  const ara = (y: number, o: number): boolean => {
    if (!uyar(yol[y], ogeler[o], o === 0)) return false;
    if (y === 0) return true;
    if (yol[y].cocuk) return o > 0 && ara(y - 1, o - 1);
    for (let k = o - 1; k >= 0; k--) if (ara(y - 1, k)) return true;
    return false;
  };
  return ara(yol.length - 1, ogeler.length - 1);
}
function deger(ogeler: Oge[], ...adlar: string[]): string | undefined {
  let en: { a: number; s: number; d: string } | null = null;
  for (const k of kurallar) {
    const ad = adlar.filter((x) => x in k.ozellik).pop();
    if (!ad || (en && (k.agirlik < en.a || (k.agirlik === en.a && k.sira < en.s))) || !eslesir(k.yol, ogeler)) continue;
    en = { a: k.agirlik, s: k.sira, d: k.ozellik[ad] };
  }
  return en?.d;
}

// ---------- Renk ----------
type Renk = [number, number, number, number];
function renk(d: string | undefined, kok: Oge): Renk | null {
  if (!d) return null;
  const v = d.match(/^var\((--[\w-]+)(?:,\s*(.+))?\)$/);
  if (v) return renk(deger([kok], v[1]) ?? v[2], kok);
  const h = d.match(/#([0-9a-f]{6}|[0-9a-f]{3})\b/i)?.[1];
  // Geçişli zeminde ilk renk (en açık yer) alınır
  const r = d.match(/rgba?\(([^)]+)\)/)?.[1].split(',').map(Number);
  if (h && (!r || d.indexOf('#') < d.indexOf('rgb'))) {
    const t = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
    return [0, 2, 4].map((k) => parseInt(t.slice(k, k + 2), 16)).concat(1) as Renk;
  }
  return r ? [r[0], r[1], r[2], r[3] ?? 1] : null;
}
const ustune = (a: Renk, b: Renk, o = 1): Renk => {
  const k = a[3] * o;
  return [a[0] * k + b[0] * (1 - k), a[1] * k + b[1] * (1 - k), a[2] * k + b[2] * (1 - k), 1];
};
const parlaklik = (c: Renk) => {
  const f = c.slice(0, 3).map((x) => (x / 255 <= 0.03928 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2];
};
const oran = (a: Renk, b: Renk) => {
  const [x, y] = [parlaklik(a), parlaklik(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// yol: "main.sekme-ekrani.ben h1.sekme-baslik" gibi, dıştan içe
function karsitlik(yol: string, tema: 'acik' | 'koyu'): number {
  const kok: Oge = { etiket: 'html', siniflar: [], tema };
  const ogeler: Oge[] = [kok, ...`div.cerceve ${yol}`.split(' ').map((p) => ({ etiket: p.split('.')[0], siniflar: p.split('.').slice(1) }))];
  let zemin: Renk = renk('var(--lacivert)', kok)!;
  let yazi: Renk = zemin;
  let opaklik = 1;
  for (let i = 0; i < ogeler.length; i++) {
    const dal = ogeler.slice(0, i + 1);
    opaklik *= Number(deger(dal, 'opacity') ?? 1);
    const z = renk(deger(dal, 'background', 'background-color'), kok);
    if (z) zemin = ustune(z, zemin, opaklik);
    const y = deger(dal, 'color');
    if (y && y !== 'inherit') yazi = renk(y, kok) ?? yazi;
  }
  return oran(ustune(yazi, zemin, opaklik), zemin);
}

const ALT = 'main.sekme-ekrani.ben.alt-sayfa';
const AYAR = 'div.ayarlar-katman main.ayarlar';
const OZEL = 'div.ayarlar-katman main.ayarlar.ozellestirme';
const MUC = 'main.sekme-ekrani.mucadeleler';
const ANA = 'main.sekme-ekrani.ana-ekran';
const KUNYE = 'div.hakkinda div.hakkinda-kunye';
const YAZILAR = [
  // Sayfa başlıkları ve bloğun dışındaki yazılar
  'main.sekme-ekrani.ben h1.sekme-baslik',
  `${ALT} header.alt-sayfa-ust h1.sekme-baslik`,
  `${ALT} header.alt-sayfa-ust button.geri-dugmesi`,
  `${ALT} p.ben-metin`,
  `${ALT} p.ben-not`,
  `${ALT} div.arkalar p.ben-not`,
  `${ALT} div.pul-koleksiyonu p.pul-sayac`,
  `${ALT} div.pul-koleksiyonu p.pul-not`,
  ...[ALT, AYAR].flatMap((s) => ['h2.hakkinda-ad', 'p.hakkinda-alt', 'p.hakkinda-sirket', 'p.hakkinda-imza', 'p.ben-metin'].map((y) => `${s} ${KUNYE} ${y}`)),
  `${MUC} h1.sekme-baslik`,
  `${MUC} section.gunluk-secim header.gunluk-secim-ust strong`,
  `${MUC} section.gunluk-secim p.gunluk-kilitli`,
  `${MUC} section.gunluk-secim button.gunluk-secim-satiri`,
  'main.secim header.secim-ust h1',
  'main.secim header.secim-ust span.secim-oyun-adi',
  'main.secim nav.secim-alt button.acik',
  `${AYAR} header.ayarlar-ust h1`,
  `${AYAR} header.ayarlar-ust button.geri-dugmesi`,
  `${AYAR} h1.ayarlar-alt-baslik`,
  `${OZEL} header.ayarlar-ust h1`,
  `${OZEL} h2.ozel-bolum`,
  // Blokların içi
  `${AYAR} section.ayar-bolum h2`,
  `${AYAR} section.ayar-bolum small.ayar-not`,
  `${AYAR} section.ayar-bolum label.ayar-satiri span.ayar-yazi small`,
  `${AYAR} section.ayar-bolum div.ayar-secim div.secenekler button`,
  `${AYAR} section.ayar-bolum div.ayar-secim div.secenekler button.secili`,
  `${OZEL} div.secenekler.ozel-sekmeler button`,
  `${OZEL} div.secenekler.ozel-sekmeler button.secili`,
  `${OZEL} div.ozel-izgara button.ozel-secenek span.ozel-ad`,
  `${OZEL} label.ayar-satiri.ozel-dort-renk span.ayar-yazi small`,
  'main.sekme-ekrani.ben section.ben-bolum h2',
  'main.sekme-ekrani.ben section.ben-bolum button.odul-karti small',
  'main.sekme-ekrani.ben section.ben-bolum.liste button.ben-satir',
  `${ALT} div.hakkinda section.ben-bolum.liste div.hukuk-metni p.hukuk-alt`,
  `${ALT} div.hakkinda section.ben-bolum.liste div.hukuk-metni p.taslak-isareti`,
  `${ALT} div.hakkinda section.ben-bolum.liste dl.hukuk-metni.lisanslar dd`,
  `${ALT} table.istatistik thead th`,
  `${ALT} table.istatistik tbody td`,
  `${ALT} div.pul-koleksiyonu section.pul-yil h2`,
  `${ALT} div.pul-koleksiyonu section.pul-yil figure.pul-ceyrek figcaption`,
  `${ALT} div.pul-koleksiyonu section.pul-yil span.pul-hucre span.pul-ay`,
  `${ALT} div.pul-koleksiyonu section.pul-yil span.pul-hucre.gelecek span.pul-ay`,
  `${MUC} section.takvim div.takvim-izgara span.takvim-gun-adi`,
  `${MUC} section.takvim div.takvim-izgara button.takvim-gun`,
  `${MUC} section.takvim div.takvim-izgara button.takvim-gun.bugun`,
  `${MUC} section.takvim div.takvim-baslik small.rozet-yakinda`,
  `${MUC} section.gunluk-secim small.rozet-acik`,
  `${MUC} button.ana-kart.etkinlik-kart.gunluk-etkinlik small`,
  `${ANA} button.ana-kart.gunluk-kart small`,
  `${ANA} button.ana-kart.gunluk-kart.yakinda small`,
  `${ANA} button.ana-kart.gunluk-kart.kazanildi small`,
  `${ANA} button.ana-kart.etkinlik-kart small`,
  `${ANA} button.ana-kart.etkinlik-kart small.soluk`,
  `${ANA} button.ana-kart.gunluk-kart span.gunluk-kart-tarih`,
  'main.secim section.oyun-karti p',
  'nav.sekme-cubugu button',
  'nav.sekme-cubugu button.secili',
];

// Kiremit zeminli düğme ve etiketler: yazı iki temada da lacivert (Kemal, 22 Aralık 2026).
const KIREMIT = [
  'main.acilis button.dugme.ana',
  `${ANA} section.ana-dugmeler button.dugme.ana.genis`,
  `${ANA} button.ana-kart.gunluk-kart small`,
  `${ANA} button.ana-kart.gunluk-kart svg.simge.ana-kart-simge`,
  `${ANA} button.ana-kart.etkinlik-kart small`,
  'main.secim section.oyun-karti button.dugme.ana.genis',
  `${MUC} section.gunluk-secim button.dugme.ana.genis`,
  `${MUC} section.takvim div.takvim-baslik small.rozet-yakinda`,
  `${MUC} section.takvim div.takvim-izgara button.takvim-gun.bugun`,
  `${MUC} button.ana-kart.etkinlik-kart.gunluk-etkinlik small`,
  `${AYAR} header.ayarlar-ust button.dugme.ana`,
  `${ALT} div.hakkinda section.ben-bolum.liste div.hukuk-metni p.taslak-isareti`,
  'main.etkinlik-ekrani section.etkinlik-alt button.dugme.ana.genis',
  'main.etkinlik-ekrani div.etkinlik-izgara button.etkinlik-kare.zor',
  'div.oyun-sonu section.oyun-sonu-kutu button.dugme.ana',
];

test('koyu tema: menü sayfalarındaki her yazı zemininden en az 4,5:1 ayrılır', () => {
  const dusuk = YAZILAR.map((y) => [y, karsitlik(y, 'koyu')] as const).filter(([, o]) => o < 4.5);
  assert.deepEqual(dusuk.map(([y, o]) => `${o.toFixed(2)} ${y}`), []);
});

test('kiremit üstündeki yazı iki temada da lacivert, en az 4,5:1', () => {
  for (const tema of ['acik', 'koyu'] as const) for (const y of KIREMIT) assert.equal(karsitlik(y, tema).toFixed(1), '5.5', `${tema}: ${y}`);
  // Kiremit zemin yazan hiçbir kural krem yazı vermez
  for (const k of kurallar) if (k.ozellik.background === 'var(--kiremit)') assert.notEqual(k.ozellik.color, 'var(--krem)', JSON.stringify(k.yol.at(-1)));
});

test('karşıtlık hesabı: bilinen değerler', () => {
  assert.equal(oran([255, 255, 255, 1], [0, 0, 0, 1]).toFixed(1), '21.0');
  // Açık temada sayfa başlığı: kremin üstünde lacivert
  assert.ok(karsitlik('main.sekme-ekrani.ben h1.sekme-baslik', 'acik') > 13);
});
