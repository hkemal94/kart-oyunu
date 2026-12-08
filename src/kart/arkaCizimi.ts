// Renk geçişli kart arkalarının çizimi (src/oyun/kartArkalari.ts; Kemal, 8 Aralık 2026). Her arka bir SVG; kartın
// arka planına resim olarak konur (src/kart/KartYuzu.tsx) ve bir kez üretilip saklanır. Çizim alanı 100 × 142
// (kart oranı); desenin her çizgisi kartın ortasına göre 180° simetrik üretilir. Yazı, harf, logo yok.

import type { ArkaDesen, GecisArkasi } from '../oyun/kartArkalari.ts';

const EN = 100;
const BOY = 142;
const OX = EN / 2;
const OY = BOY / 2;
const IC = 7; // iç çerçevenin kenardan uzaklığı
const KALINLIK = 1.6; // desen çizgisi (kart 36 piksel enindeyken ~0,6 piksel; telefonda ince doku gibi)

const s = (n: number) => Number(n.toFixed(2));

// Ortaya göre simetrik adımlar: 0, ±a, ±2a… (sınır dahil)
function adimlar(aralik: number, sinir: number): number[] {
  const l = [0];
  for (let k = aralik; k <= sinir; k += aralik) l.push(k, -k);
  return l.sort((a, b) => a - b);
}

function desenYolu(d: ArkaDesen): string {
  const p: string[] = [];
  if (d === 'cizgi') {
    // Tek yönde ince çapraz çizgiler (45°)
    for (const c of adimlar(9, 140)) p.push(`M${s(OX + c - 90)} ${s(OY - 90)}L${s(OX + c + 90)} ${s(OY + 90)}`);
  } else if (d === 'elmas') {
    // İki yönde çapraz: elmas kafes
    for (const c of adimlar(14, 150)) {
      p.push(`M${s(OX + c - 90)} ${s(OY - 90 * 1.4)}L${s(OX + c + 90)} ${s(OY + 90 * 1.4)}`);
      p.push(`M${s(OX + c + 90)} ${s(OY - 90 * 1.4)}L${s(OX + c - 90)} ${s(OY + 90 * 1.4)}`);
    }
  } else if (d === 'kafes') {
    for (const c of adimlar(10, 80)) p.push(`M${s(OX + c)} 0V${BOY}`);
    for (const c of adimlar(10, 80)) p.push(`M0 ${s(OY + c)}H${EN}`);
  } else if (d === 'serit') {
    for (const c of adimlar(6, 60)) p.push(`M${s(OX + c)} 0V${BOY}`);
  } else if (d === 'dalga') {
    // y = c + A·sin(k(x − 50)); c'ler ortaya göre simetrik olduğu için 180° dönünce aynı
    const A = 2.6;
    const k = (2 * Math.PI) / 20;
    for (const c of adimlar(8, 80)) {
      const noktalar: string[] = [];
      for (let x = -4; x <= EN + 4; x += 2) noktalar.push(`${s(x)} ${s(OY + c + A * Math.sin(k * (x - OX)))}`);
      p.push(`M${noktalar.join('L')}`);
    }
  } else if (d === 'halka') {
    // Ortadan dışa iç içe halkalar (kart oranında elips)
    for (let r = 7; r <= 95; r += 7) p.push(`M${s(OX - r)} ${OY}a${r} ${s(r * 1.42)} 0 1 0 ${s(2 * r)} 0a${r} ${s(r * 1.42)} 0 1 0 ${s(-2 * r)} 0`);
  }
  return p.join('');
}

function noktalar(): string {
  // Yarım kaydırmalı nokta ızgarası; ortadaki nokta tam ortada
  const p: string[] = [];
  const a = 8;
  for (const y of adimlar(a, 80))
    for (const x of adimlar(a, 60)) {
      const kay = Math.round(y / a) % 2 === 0 ? 0 : a / 2;
      for (const xx of kay ? [x + kay] : [x]) p.push(`<circle cx="${s(OX + xx)}" cy="${s(OY + y)}" r="1.25"/>`);
    }
  return p.join('');
}

// Bir arkanın SVG'si. ikinciSet: Spider'ın 2. seti; geçiş ters döner.
export function arkaSvg(a: GecisArkasi, ikinciSet = false): string {
  const [orta, kenar] = ikinciSet ? [a.renkler[1], a.renkler[0]] : a.renkler;
  const gecis =
    a.gecis === 'orta'
      ? `<radialGradient id="g" cx="50%" cy="50%" r="72%"><stop offset="0" stop-color="${orta}"/><stop offset="1" stop-color="${kenar}"/></radialGradient>`
      : `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${kenar}"/><stop offset="0.5" stop-color="${orta}"/><stop offset="1" stop-color="${kenar}"/></linearGradient>`;
  const desen =
    a.desen === 'nokta'
      ? `<g fill="${a.cizgi}" fill-opacity="${a.saydam}">${noktalar()}</g>`
      : `<path d="${desenYolu(a.desen)}" fill="none" stroke="${a.cizgi}" stroke-opacity="${a.saydam}" stroke-width="${KALINLIK}"/>`;
  const ic = `x="${IC}" y="${IC}" width="${EN - 2 * IC}" height="${BOY - 2 * IC}" rx="4"`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${EN} ${BOY}" preserveAspectRatio="none">` +
    `<defs>${gecis}<clipPath id="c"><rect ${ic}/></clipPath></defs>` +
    `<rect width="${EN}" height="${BOY}" fill="url(#g)"/>` +
    `<g clip-path="url(#c)">${desen}</g>` +
    `<rect ${ic} fill="none" stroke="${a.cizgi}" stroke-opacity="${Math.min(1, a.saydam * 2.4)}" stroke-width="1.4"/>` +
    `</svg>`
  );
}

const onbellek = new Map<string, string>();
// Kartın arka planına konacak adres (bir kez üretilir)
export function arkaAdresi(a: GecisArkasi, ikinciSet = false): string {
  const anahtar = `${a.id}/${ikinciSet ? 2 : 1}`;
  let adres = onbellek.get(anahtar);
  if (!adres) {
    adres = `url("data:image/svg+xml,${encodeURIComponent(arkaSvg(a, ikinciSet))}")`;
    onbellek.set(anahtar, adres);
  }
  return adres;
}
