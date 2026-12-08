// Telefonun geri tuşu (Kemal, 8 Aralık 2026). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { geriYigini } from '../src/oyun/geriYigini.ts';

// Tarayıcı geçmişinin küçük taklidi: ara kayıtlar sayılır; geri alınca "popstate" sonra gelir (gerçekte de öyle)
function sahte() {
  const g = { kayit: 0, geriler: 0, pushState: () => void g.kayit++, back: () => void (g.kayit--, g.geriler++) };
  return g;
}
const hemen = (f: () => void) => f();

test('geri gidilecek yer varken tek ara kayıt konur, yer kalmayınca geri alınır', () => {
  const g = sahte();
  const y = geriYigini(g, hemen);
  assert.equal(g.kayit, 0);
  const kaldir1 = y.ekle(() => {});
  const kaldir2 = y.ekle(() => {});
  assert.equal(g.kayit, 1); // iki iş, tek ara kayıt
  kaldir2();
  assert.equal(g.kayit, 1);
  kaldir1();
  assert.equal(g.kayit, 0);
  assert.equal(g.geriler, 1);
  y.geriBasildi(); // kendi geri almamızın popstate'i: hiçbir iş çalışmaz
});

test('geri tuşu en son eklenen işi çalıştırır ve ara kaydı yeniden koyar', () => {
  const g = sahte();
  const y = geriYigini(g, hemen);
  const yapilan: string[] = [];
  y.ekle(() => yapilan.push('masadan ana ekrana'));
  const kaldir = y.ekle(() => yapilan.push('pencereyi kapat'));
  g.kayit--; // kullanıcı geri tuşuna bastı: tarayıcı ara kaydı aldı
  y.geriBasildi();
  assert.deepEqual(yapilan, ['pencereyi kapat']);
  assert.equal(g.kayit, 1); // hâlâ geri gidilecek yer var: ara kayıt yeniden konur
  kaldir(); // pencere kapandı
  g.kayit--;
  y.geriBasildi();
  assert.deepEqual(yapilan, ['pencereyi kapat', 'masadan ana ekrana']);
});

test('son geri işi kendini kaldırırsa ara kayıt yeniden konmaz; sonraki geri tuşu oyundan çıkar', () => {
  const g = sahte();
  const y = geriYigini(g, hemen);
  let kaldir = () => {};
  kaldir = y.ekle(() => kaldir()); // açılışa dönüş: geri işi kalmaz
  g.kayit--;
  y.geriBasildi();
  assert.equal(g.kayit, 0);
  assert.equal(g.geriler, 0); // ara kayıt zaten tüketildi, ayrıca geri alınmaz
});
