// Reklam ekranının kumandaları (28 Aralık 2026). Örnekler DK Lite'ın 28 Aralık denemesindeki gerçek ekran ağaçlarından kırpıldı
// (testler/reklam-ekranlari.json): iki parçalı reklamda deneme takılmıştı. Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import ekranlar from './reklam-ekranlari.json' with { type: 'json' };
import { reklamEkraniOku } from '../araclar/android/reklam-kapatma.mjs';

const oku = (ad: keyof typeof ekranlar, degis = (s: string) => s) => reklamEkraniOku(degis(ekranlar[ad].join('\n')));

test('"Ad 1 of 2 · Next Ad": sağdaki düğme bulunur', () => {
  assert.deepEqual(oku('ilkParca'), { test: true, odul: false, parca: 'Ad 1 of 2', sonraki: true, dugme: [1041, 197] });
});
test('ikinci parça sürerken basılacak düğme yok', () => {
  assert.deepEqual(oku('ikinciParcaSurerken'), { test: true, odul: false, parca: 'Ad 2 of 2', sonraki: false, dugme: null });
});
test('"Reward granted": kapatma düğmesi bulunur', () => {
  assert.deepEqual(oku('odulVerildi'), { test: true, odul: true, parca: 'Ad 2 of 2', sonraki: false, dugme: [1027, 200] });
});
test('"Test Ad" yazısı yoksa, ekran okunamadıysa ya da oyunun ekranıysa düğme verilmez', () => {
  assert.equal(oku('ilkParca', (s) => s.replace('Test Ad', '')).dugme, null);
  assert.deepEqual(reklamEkraniOku(''), { test: false, odul: false, parca: '', sonraki: false, dugme: null });
  assert.equal(oku('oyun').dugme, null);
});
test('reklamın içindeki "Close" yazısı kumanda sayılmaz', () => {
  const s = reklamEkraniOku([...ekranlar.ikinciParcaSurerken, '<node text="Close" class="android.widget.Button" content-desc="" bounds="[100,1500][400,1600]">'].join('\n'));
  assert.equal(s.dugme, null);
});
