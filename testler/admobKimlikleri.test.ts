// AdMob kimliklerinin kapısı (28 Aralık 2026): imzalanacak pakette üçü de gerçek ve doğru biçimde olmalı. Çalıştırma: npm test
// Buradaki kimlikler uydurma; depodaki kimlik denetimine takılmasın diye parça parça yazılır.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { admobKimlikleri, TEST_YAYINCI } from '../araclar/admob-kimlikleri.mjs';

const k = (son: string, yayinci = '1234567890123456') => ['ca-app', 'pub', yayinci].join('-') + son;
const TAM = { ADMOB_UYGULAMA: k('~1111111111'), ADMOB_GERI_AL: k('/2222222222'), ADMOB_IPUCU: k('/3333333333') };

test('hiçbiri yoksa Google test kimlikleri; imzalanacak pakette kabul edilmez', () => {
  const t = admobKimlikleri({});
  assert.deepEqual([t.gercek, t.sorunlar], [false, []]);
  assert.ok([t.uygulama, t.geriAl, t.ipucu].every((x) => x.includes(TEST_YAYINCI)));
  assert.equal(admobKimlikleri({ ADMOB_ZORUNLU: '1', ADMOB_UYGULAMA: '', ADMOB_GERI_AL: '', ADMOB_IPUCU: '' }).sorunlar.length, 3);
});

test('üçü de doğruysa gerçek', () => {
  for (const z of ['', '1']) assert.deepEqual(admobKimlikleri({ ...TAM, ADMOB_ZORUNLU: z }).sorunlar, []);
  assert.equal(admobKimlikleri({ ...TAM, ADMOB_IPUCU: ` ${TAM.ADMOB_IPUCU}\n` }).ipucu, TAM.ADMOB_IPUCU);
});

test('eksik, yanlış biçim, yer değiştirmiş, test, aynı birim, başka hesap: sorun; çıktı kimliği yazmaz', () => {
  const kotu: Record<string, string>[] = [
    { ADMOB_IPUCU: '' },
    { ADMOB_IPUCU: '3333333333' },
    { ADMOB_UYGULAMA: TAM.ADMOB_GERI_AL },
    { ADMOB_GERI_AL: TAM.ADMOB_UYGULAMA },
    { ADMOB_GERI_AL: k('/5224354917', TEST_YAYINCI) },
    { ADMOB_GERI_AL: TAM.ADMOB_IPUCU },
    { ADMOB_IPUCU: k('/3333333333', '6543210987654321') },
  ];
  for (const x of kotu) {
    const { sorunlar } = admobKimlikleri({ ...TAM, ...x });
    assert.ok(sorunlar.length, JSON.stringify(x));
    assert.doesNotMatch(sorunlar.join(), /\d{10}/);
  }
});
