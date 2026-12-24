// İpucu ışığı masa değişince düşer, kart bulunamazsa ekran çökmez (24 Aralık 2026). Çalıştırma: npm test
// Ekrandaki hâli: araclar/ipucu-denetimi.cjs (tarayıcıda, bütün eller)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { masayaAit } from '../src/kart/ortak.ts';
import { tohumluRastgele } from '../src/oyun/gunluk.ts';
import * as k from '../src/kart/klondike.ts';

test('masaya ait bilgi yalnız o masada geçerli', () => {
  const a = { hamle: 1 };
  const bilgi = { masa: a, x: 5 };
  assert.equal(masayaAit(bilgi, a), bilgi);
  assert.equal(masayaAit(bilgi, { hamle: 1 }), null); // içeriği aynı, başka masa
  assert.equal(masayaAit(null as typeof bilgi | null, a), null);
});

test('ipucunun temeli: her ipucu, sonraki her masada da çökmeden okunur (1 ve 3 kart, 400 el)', () => {
  let bulunamayan = 0;
  for (const cekme of [1, 3] as const)
    for (let el = 0; el < 200; el++) {
      let masa = k.klondikeDagit(cekme, tohumluRastgele(el * 7 + cekme));
      let eski: k.KlondikeIpucu[] = [];
      for (let adim = 0; adim < 80; adim++) {
        const liste = k.ipuclari(masa);
        for (const i of liste) {
          const dogru = i.tur === 'tasi' && i.hedef.tur === 'temel' ? k.temelNo(k.yerdekiKartlar(masa, i.yer)[0].takim) : null;
          assert.equal(k.ipucuTemeli(masa, i), dogru);
        }
        for (const i of eski) if (i.tur === 'tasi' && i.hedef.tur === 'temel' && k.ipucuTemeli(masa, i) === null) bulunamayan++;
        if (!liste.length) break;
        eski = liste;
        const i = liste[0];
        masa = (i.tur === 'cek' ? k.cek(masa) : k.tasi(masa, i.yer, i.hedef))!;
      }
    }
  assert.ok(bulunamayan > 0); // eski ipucunun kartı gerçekten kayboluyor: çöken durum denendi
});
