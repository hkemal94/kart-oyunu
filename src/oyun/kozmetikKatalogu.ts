// Kozmetik kataloğu (Kemal, 8 Aralık 2026: "Elimizdeki bütün kart kozmetikleri KKM'de dursun; hangilerinin ve
// kaçının oyuna konacağı KKM'den ayarlansın"). Bütün kozmetikler ve açılma yolları tek dosyada:
// src/oyun/kozmetikler.json (belge 4.4). KKM → Oyunlar o dosyayı düzenler; oyun yalnız buradan okur.
// "oyunda: false" olan öğe oyunda hiç görünmez. Bu dosya yalnız JSON'u içe alır (Node testleri ve derleme denetimi
// de bunu kullanır; JSON içe alma biçimi bu yüzden "with { type: 'json' }").

import ham from './kozmetikler.json' with { type: 'json' };

export type KozmetikGrubu = 'masaRengi' | 'masaDokusu' | 'kartOnu' | 'kartArkasi' | 'kazanma';
export const KOZMETIK_GRUPLARI: KozmetikGrubu[] = ['masaRengi', 'masaDokusu', 'kartOnu', 'kartArkasi', 'kazanma'];

// Açılış: hep baştan açık; etkinlik: o numaralı kulüp etkinliğinin ızgarası bitince; buyukPul: oyuncunun o sıradaki
// büyük pulu (çeyreğin pulu) kazanılınca
export type Acilis = { tur: 'hep' } | { tur: 'etkinlik'; sira: number } | { tur: 'buyukPul'; sira: number };

export interface KozmetikOge {
  ad: string; // yalnız KKM'de görünür (betim); oyundaki yazı metin dosyasından
  oyunda: boolean;
  acilis: Acilis;
  varsayilan?: boolean;
  renk?: string; // masa rengi
}

export interface KozmetikKatalogu {
  _aciklama?: string;
  gruplar: Record<KozmetikGrubu, { ad: string; ogeler: Record<string, KozmetikOge> }>;
}

export const KATALOG = ham as unknown as KozmetikKatalogu;

export interface KatalogOgesi extends KozmetikOge {
  id: string;
}

// Grubun bütün öğeleri, dosyadaki sırayla (oyunda olmayanlar dahil)
export const butunOgeler = (g: KozmetikGrubu, k: KozmetikKatalogu = KATALOG): KatalogOgesi[] =>
  Object.entries(k.gruplar[g].ogeler).map(([id, o]) => ({ ...o, id }));

// Oyunda görünen öğeler, dosyadaki sırayla
export const oyundakiler = (g: KozmetikGrubu, k: KozmetikKatalogu = KATALOG): KatalogOgesi[] =>
  butunOgeler(g, k).filter((o) => o.oyunda);

export const oyundaMi = (g: KozmetikGrubu, id: string, k: KozmetikKatalogu = KATALOG): boolean =>
  k.gruplar[g].ogeler[id]?.oyunda === true;

// Grubun varsayılanı (denetim tek ve oyunda olduğunu garanti eder)
export function varsayilanId(g: KozmetikGrubu, k: KozmetikKatalogu = KATALOG): string {
  const o = butunOgeler(g, k).find((x) => x.varsayilan);
  if (!o) throw new Error(`kozmetikler.json: ${g} grubunda varsayılan yok`);
  return o.id;
}

// ---------------------------------------------------------------------------------------------
// Denetim: dosya bozuksa derleme (vite.config.ts) ve testler (testler/kozmetik.test.ts) durur.
// bilinen: kodla çizilen öğelerin kimlikleri (masa rengi hariç: rengi dosyadan geldiği için yeni renk eklenebilir).
// etkinlikSayisi: kulüp etkinliklerinin sayısı (src/oyun/etkinlik.ts).

export interface Bilinenler {
  masaDokusu: readonly string[];
  kartOnu: readonly string[];
  kazanma: readonly string[];
  kartArkasi: readonly string[]; // etkinlik arkaları hariç (onlar etkinlik-N)
  etkinlikSayisi: number;
}

const tamSayiMi = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const nesneMi = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function katalogHatalari(veri: unknown, b: Bilinenler): string[] {
  const h: string[] = [];
  if (!nesneMi(veri) || !nesneMi(veri.gruplar)) return ['"gruplar" nesnesi yok'];
  const gruplar = veri.gruplar;
  const arkalar = nesneMi(gruplar.kartArkasi) && nesneMi(gruplar.kartArkasi.ogeler) ? gruplar.kartArkasi.ogeler : {};
  const etkinlikOyunda = (no: number) => {
    const o = arkalar[`etkinlik-${no}`];
    return nesneMi(o) && o.oyunda === true;
  };
  for (const anahtar of Object.keys(gruplar))
    if (!KOZMETIK_GRUPLARI.includes(anahtar as KozmetikGrubu)) h.push(`bilinmeyen grup: ${anahtar}`);
  for (const g of KOZMETIK_GRUPLARI) {
    const grup = gruplar[g];
    if (!nesneMi(grup) || typeof grup.ad !== 'string' || !nesneMi(grup.ogeler)) {
      h.push(`${g}: grup yok ya da "ad" / "ogeler" eksik`);
      continue;
    }
    const ogeler = Object.entries(grup.ogeler);
    if (!ogeler.length) h.push(`${g}: öğe yok`);
    let varsayilanSayisi = 0;
    for (const [id, o] of ogeler) {
      const yer = `${g}.${id}`;
      if (!nesneMi(o)) {
        h.push(`${yer}: öğe nesne değil`);
        continue;
      }
      if (typeof o.ad !== 'string' || !o.ad.trim()) h.push(`${yer}: "ad" yok`);
      if (typeof o.oyunda !== 'boolean') h.push(`${yer}: "oyunda" true ya da false olmalı`);
      if (o.varsayilan !== undefined && typeof o.varsayilan !== 'boolean') h.push(`${yer}: "varsayilan" true ya da false olmalı`);
      const a = o.acilis;
      if (!nesneMi(a)) h.push(`${yer}: "acilis" yok`);
      else if (a.tur === 'hep') {
        if (a.sira !== undefined) h.push(`${yer}: "hep" açılışta "sira" olmaz`);
      } else if (a.tur === 'etkinlik') {
        if (!tamSayiMi(a.sira) || a.sira < 1 || a.sira > b.etkinlikSayisi)
          h.push(`${yer}: etkinlik sırası 1 ile ${b.etkinlikSayisi} arasında tam sayı olmalı`);
        // Arkası oyunda olmayan etkinlik sıraya girmez: onunla açılan ödül hiç açılamazdı (1 Ocak 2027)
        else if (g !== 'kartArkasi' && o.oyunda === true && !etkinlikOyunda(a.sira)) h.push(`${yer}: ${a.sira}. kulüp etkinliği oyunda değil, bu öğe açılamaz`);
      } else if (a.tur === 'buyukPul') {
        if (!tamSayiMi(a.sira) || a.sira < 1) h.push(`${yer}: büyük pul sırası 1 ya da büyük tam sayı olmalı`);
      } else h.push(`${yer}: açılış türü hep, etkinlik ya da buyukPul olmalı`);
      if (o.varsayilan === true) {
        varsayilanSayisi++;
        if (o.oyunda !== true) h.push(`${yer}: varsayılan öğe oyunda olmalı`);
        if (nesneMi(a) && a.tur !== 'hep') h.push(`${yer}: varsayılan öğe baştan açık (hep) olmalı`);
      }
      // Kimlik kodla çizilen bir öğeye bağlı mı
      if (g === 'masaRengi') {
        if (typeof o.renk !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(o.renk)) h.push(`${yer}: "renk" #rrggbb olmalı`);
      } else if (g === 'kartArkasi') {
        const e = /^etkinlik-([1-9]\d{0,2})$/.exec(id);
        if (e) {
          const no = Number(e[1]);
          if (no > b.etkinlikSayisi) h.push(`${yer}: böyle bir kulüp etkinliği yok`);
          // Etkinlik arkası etkinliğin kendi ödülüdür: yalnız kendi etkinliğiyle açılır
          if (!nesneMi(a) || a.tur !== 'etkinlik' || a.sira !== no) h.push(`${yer}: yalnız ${no}. kulüp etkinliğiyle açılır`);
        } else if (!b.kartArkasi.includes(id)) h.push(`${yer}: oyunda çizimi olmayan kart arkası`);
      } else if (!b[g].includes(id)) h.push(`${yer}: oyunda çizimi olmayan öğe`);
    }
    if (varsayilanSayisi !== 1) h.push(`${g}: tam bir varsayılan öğe olmalı (${varsayilanSayisi} var)`);
    if (!ogeler.some(([, o]) => nesneMi(o) && o.oyunda === true)) h.push(`${g}: en az bir öğe oyunda olmalı`);
  }
  return h;
}
