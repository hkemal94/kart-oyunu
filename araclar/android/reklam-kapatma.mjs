// Reklam ekranının kumandaları (28 Aralık 2026). Google bazen iki parçalı test reklamı verir: "Ad 1 of 2 · Next Ad »"; geri tuşu o
// ekranda hiçbir şey yapmaz, "»" düğmesine basılmadan ikinci parçaya ve ödüle geçilmez. Düğmelerin yazısı yoktur: "Next Ad" ya da
// "Reward granted" yazısının sağında, aynı satırda küçük bir resimdir. Burada yalnız ekran ağacı okunur; dokunmayı reklam-akisi.mjs
// yapar. Reklamın içeriğine dokunulmaz: yalnız ekranın üst beşte birindeki kumanda satırına bakılır ve "Test Ad" yazısı görünmüyorsa
// düğme verilmez. Denemesi: testler/reklamKapatma.test.ts (gerçek reklam ekranlarından alınmış ağaçlar).
const coz = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

export function reklamEkraniOku(agac) {
  const ogeler = [...agac.matchAll(/<node\b[^>]*>/g)].map(([n]) => {
    const al = (ad) => coz(new RegExp(` ${ad}="([^"]*)"`).exec(n)?.[1] ?? '').trim();
    const [x1, y1, x2, y2] = (al('bounds').match(/\d+/g) ?? [0, 0, 0, 0]).map(Number);
    return { yazi: al('text'), tarif: al('content-desc'), resim: /Image/.test(al('class')), x1, y1, x2, y2, y: (y1 + y2) / 2 };
  });
  const en = Math.max(0, ...ogeler.map((o) => o.x2));
  const boy = Math.max(0, ...ogeler.map((o) => o.y2));
  const ust = ogeler.filter((o) => o.x2 > o.x1 && o.y2 > o.y1 && o.y2 <= boy / 5);
  const test = ust.some((o) => /^Test (Ad|mode)$/i.test(o.yazi));
  const bul = (desen) => ust.find((o) => desen.test(o.yazi) || desen.test(o.tarif));
  const odul = bul(/^Reward (granted|earned)$/i);
  const sonraki = bul(/^Next Ad$/i);
  const kapat = bul(/^(Close|Close ad|Close button|Dismiss)$/i);
  const orta = (o) => [Math.round((o.x1 + o.x2) / 2), Math.round(o.y)];
  // Yazının sağında, aynı satırdaki küçük resim.
  const yanindaki = (yazi) => yazi && ust.find((o) => o.resim && o.x1 >= yazi.x2 && o.x2 - o.x1 < en / 8 && Math.abs(o.y - yazi.y) < 40);
  const dugme = test ? (kapat ?? yanindaki(odul) ?? yanindaki(sonraki)) : undefined;
  return { test, odul: !!odul, parca: bul(/^Ad \d+ of \d+$/i)?.yazi ?? '', sonraki: !!sonraki && !odul && !kapat, dugme: dugme ? orta(dugme) : null };
}
