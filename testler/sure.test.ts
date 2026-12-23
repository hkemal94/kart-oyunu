import test from 'node:test';
import assert from 'node:assert/strict';
import { sureBaslat, sureDurdur, sureSaniye, sureSurdur } from '../src/oyun/sure.ts';

test('arka planda geçen süre sayılmaz, dönünce kaldığı yerden sürer', () => {
  let s = sureBaslat(100_000, 65);
  assert.equal(sureSaniye(s, 105_000), 70);
  s = sureDurdur(s, 105_000);
  assert.equal(sureSaniye(s, 3_705_000), 70);
  s = sureDurdur(s, 200_000); // ikinci "gizlendi" ilkini bozmaz
  s = sureSurdur(s, 3_705_000);
  assert.equal(sureSaniye(s, 3_705_000), 70);
  assert.equal(sureSaniye(sureSurdur(s, 3_800_000), 3_708_000), 73);
});

test('telefonun saati geri alınırsa süre eksiye düşmez', () => {
  const s = sureSurdur(sureDurdur(sureBaslat(100_000), 110_000), 50_000);
  assert.equal(sureSaniye(s, 50_000), 0);
});
