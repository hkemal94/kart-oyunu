// Telefonun geri tuşu (Kemal, 8 Aralık 2026). Çalıştırma: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { derinlikOku, geriYigini, uygulamaGecmisi, type GeriYigini } from '../src/oyun/geriYigini.ts';

// Tarayıcı geçmişinin küçük taklidi: ara kayıtlar sayılır; geri alınca "popstate" sonra gelir (gerçekte de öyle)
function sahte(state: unknown = null) {
  const g = {
    kayit: 0,
    geriler: 0,
    gidilen: [] as number[],
    state,
    son: null as unknown,
    pushState: (v: unknown) => void (g.kayit++, (g.son = v)),
    back: () => void (g.kayit--, g.geriler++),
    go: (n: number) => void g.gidilen.push(n),
  };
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

test('son geri işi kendini kaldırırsa ara kayıt yeniden konmaz (yığın boşsa tarayıcının geri davranışı)', () => {
  const g = sahte();
  const y = geriYigini(g, hemen);
  let kaldir = () => {};
  kaldir = y.ekle(() => kaldir()); // açılışa dönüş: geri işi kalmaz
  g.kayit--;
  y.geriBasildi();
  assert.equal(g.kayit, 0);
  assert.equal(g.geriler, 0); // ara kayıt zaten tüketildi, ayrıca geri alınmaz
});

// Kemal, 8 Aralık 2026 (ikinci kural): geri oyunu hiçbir zaman kendiliğinden kapatmaz; açılışta soru çıkar
test('açılışta geri tuşu soruyu açar; art arda geri soruyu açıp kapatır, oyundan çıkmaz', () => {
  const g = sahte();
  const y = geriYigini(g, hemen);
  let soru: (() => void) | null = null;
  const sorular: string[] = [];
  y.ekle(() => {
    sorular.push('aç');
    soru = y.ekle(() => {
      sorular.push('kapat'); // soru kendi geri işinde kapanır
      soru?.();
      soru = null;
    });
  });
  for (let i = 0; i < 5; i++) {
    g.kayit--; // hızlı geri: tarayıcı ara kaydı aldı
    y.geriBasildi();
    assert.equal(g.kayit, 1); // ara kayıt hep yeniden konur, oyunda kalınır
  }
  assert.deepEqual(sorular, ['aç', 'kapat', 'aç', 'kapat', 'aç']);
  assert.equal(g.geriler, 0);
});

test('"Evet": oyunun bütün kayıtları tek adımda atlanır; sonra yığın geri tuşuna karışmaz', () => {
  const g = sahte();
  const y = geriYigini(g, hemen);
  const yapilan: string[] = [];
  y.ekle(() => yapilan.push('soru'));
  const kaldir = y.ekle(() => yapilan.push('soruyu kapat'));
  assert.deepEqual(g.son, { kartOyunuGeri: true, derinlik: 1 });
  y.cik();
  y.cik(); // art arda iki "Evet" bir kez sayılır
  kaldir(); // soru kapandı: ara kayıt yeniden konmaz, ayrıca geri alınmaz
  assert.deepEqual(g.gidilen, [-2]); // ara kayıt + oyunun ilk kaydı
  assert.equal(g.geriler, 0);
  y.geriBasildi(); // bundan sonra hiçbir iş çalışmaz
  assert.deepEqual(yapilan, []);
});

test('önbellekten (ileri tuşu) dönen sayfada geri tuşu yeniden oyunun olur', () => {
  const g = sahte();
  const y = geriYigini(g, hemen);
  const yapilan: string[] = [];
  y.ekle(() => yapilan.push('soru'));
  y.cik();
  y.yeniden();
  assert.equal(g.kayit, 2); // ara kayıt yeniden kondu
  y.geriBasildi();
  assert.deepEqual(yapilan, ['soru']);
});

test('etkisiz geri işi (ödül akışı) hiçbir şey yapmaz ama oyunda tutar', () => {
  const g = sahte();
  const y = geriYigini(g, hemen);
  const yapilan: string[] = [];
  y.ekle(() => yapilan.push('masadan ana ekrana'));
  y.ekle(() => {}); // el kazanıldı
  for (let i = 0; i < 3; i++) {
    g.kayit--;
    y.geriBasildi();
    assert.equal(g.kayit, 1);
  }
  assert.deepEqual(yapilan, []);
});

test('sayfa ara kaydın üstünde yenilenince yeni ara kayıt bir kat yukarı konur; "Evet" bütün katları atlar', () => {
  const g = sahte({ kartOyunuGeri: true, derinlik: 1 }); // yenilenen sayfa eski ara kaydın üstünde açıldı
  const y = geriYigini(g, hemen);
  y.ekle(() => {});
  assert.deepEqual(g.son, { kartOyunuGeri: true, derinlik: 2 });
  y.cik();
  assert.deepEqual(g.gidilen, [-3]); // yeni ara kayıt, eski ara kayıt, oyunun ilk kaydı
});

test('derinlik okuma: oyunun kaydı değilse 0, derinliksiz eski ara kayıt 1', () => {
  assert.equal(derinlikOku(null), 0);
  assert.equal(derinlikOku({ baska: 1 }), 0);
  assert.equal(derinlikOku({ kartOyunuGeri: true }), 1);
  assert.equal(derinlikOku({ kartOyunuGeri: true, derinlik: 4 }), 4);
});

// Android paketi (24 Aralık 2026): geçmiş yok, geri tuşu doğrudan yığına gelir; yalnız "Evet" uygulamayı kapatır
test('telefon uygulamasında geri tuşu yığını çalıştırır, "Evet" kapatır', () => {
  let kapandi = 0;
  const y: GeriYigini = geriYigini(uygulamaGecmisi(() => y.geriBasildi(), () => kapandi++), hemen);
  const yapilan: string[] = [];
  const kaldir = y.ekle(() => yapilan.push('ekran'));
  kaldir(); // yığın boşalıp yeniden dolarsa sıradaki geri tuşu yutulmaz
  y.ekle(() => yapilan.push('ekran'));
  y.ekle(() => yapilan.push('pencere'));
  y.geriBasildi();
  y.geriBasildi();
  assert.deepEqual(yapilan, ['pencere', 'pencere']);
  assert.equal(kapandi, 0);
  y.cik();
  assert.equal(kapandi, 1);
});
