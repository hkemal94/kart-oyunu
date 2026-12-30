// Emülatör denemelerinin ortak parçaları: adb, günlük, ekran görüntüsü, oyunun sayfasına bağlanma (24 Aralık 2026).
// Oyuna özel bir şey yok; başka oyun deposuna olduğu gibi kopyalanır (oyunun ayarı: deneme-ayari.mjs).
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BILEREK = 'deneme: bilerek çıkarılan hata';
export const bekle = (sn) => new Promise((r) => setTimeout(r, sn * 1000));
export const adb = (...a) => execFileSync('adb', a, { maxBuffer: 1 << 28, timeout: 90000 }).toString().replaceAll('\r', '');
export const kabuk = (komut) => {
  try {
    return adb('shell', komut).trim();
  } catch (e) {
    return (e.stdout ?? '').toString().trim();
  }
};

// Google'ın Avrupa izni penceresi (reklam kütüphanesinin kendi penceresi; deneme makinesi Avrupa'dan bağlanırsa ilk açılışta
// oyunun girişini örter; 30 Aralık 2026). Ekran ağacında pencerenin başlığı ("… asks for your consent …") ile "Consent" düğmesi
// BİRLİKTE varsa düğmenin ortasını döner; biri eksikse null (başka pencereye basılmaz).
export function izinPenceresi(agac) {
  const dugumler = agac.match(/<node [^>]*>/g) ?? [];
  const oz = (n, ad) => new RegExp(` ${ad}="([^"]*)"`).exec(n)?.[1] ?? '';
  const baslik = dugumler.some((n) => /asks for your consent/.test(oz(n, 'text')));
  const dugme = dugumler.find((n) => oz(n, 'text') === 'Consent' && oz(n, 'class') === 'android.widget.Button' && oz(n, 'clickable') === 'true');
  const k = dugme && /\[(\d+),(\d+)\]\[(\d+),(\d+)\]/.exec(oz(dugme, 'bounds'))?.slice(1).map(Number);
  if (!baslik || !k) return null;
  return { x: Math.round((k[0] + k[2]) / 2), y: Math.round((k[1] + k[3]) / 2) };
}

export function denemeKur({ uygulama, etkinlik }, cikti) {
  mkdirSync(cikti, { recursive: true });
  const hatalar = [];
  let adim = 'hazirlik';
  const yaz = (ad, veri) => writeFileSync(join(cikti, ad), veri);
  const sorun = (m) => {
    hatalar.push(`${adim}: ${m}`);
    console.log(`::error::${adim}: ${m}`);
  };
  // Sayfadaki yakalanmamış betik hataları (yakalanmamış söz reddi de). Tarayıcı, bağlanmadan önce çıkanları da saklar ve
  // bağlanınca verir. Toplayıcının çalıştığı bilerek çıkarılan bir hatayla sınanır (betikDenetimi); o hata sayılmaz.
  let bilerek = 0;
  const betikHatasi = (e) => {
    const yazi = e.exception?.description ?? `${e.text} ${e.exception?.value ?? ''}`;
    if (yazi.includes(BILEREK)) bilerek++;
    else sorun(`sayfada yakalanmamış betik hatası: ${yazi.split('\n').slice(0, 4).join(' | ')} (${e.url ?? ''}:${e.lineNumber + 1}:${e.columnNumber + 1})`);
  };
  const surec = () => kabuk(`pidof ${uygulama}`).split(' ')[0];
  const goruntu = (ad) => yaz(`${ad}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28, timeout: 90000 }));

  // Günlükte bu uygulamanın çökmesi ya da yanıt vermemesi. Yanıt vermemede ana iş parçacığının yığını da yazılır.
  const gunlukBak = () => {
    const g = adb('logcat', '-b', 'main,system,crash', '-d');
    yaz(`${adim}.log`, g);
    const kacik = uygulama.replaceAll('.', '\\.');
    if (new RegExp(`Process: ${kacik}|Process ${kacik} .*has died|>>> ${kacik} <<<`).test(g)) {
      sorun('uygulama çöktü');
      console.log(g.split('\n').filter((s) => /AndroidRuntime|DEBUG  /.test(s)).slice(0, 40).join('\n'));
    }
    if (new RegExp(`ANR in (Window\\{\\S+ u0 )?${kacik}`).test(g)) {
      sorun('uygulama yanıt vermedi (ANR)');
      const kayit = kabuk('cat "$(ls -t /data/anr/* | head -1)"');
      yaz(`${adim}.anr.txt`, kayit);
      console.log((g.match(/Input dispatching timed out.*|Load: .*/g) ?? []).slice(0, 2).join('\n'));
      console.log(/^"main"[\s\S]*?\n\n/m.exec(kayit)?.[0].split('\n').slice(0, 45).join('\n') ?? 'yığın okunamadı');
    }
    // Ana iş parçacığının uzun bekleyişleri (60 karede 1 sn): hata değil, izlenen sayı.
    const p = surec();
    const atlanan = g.split('\n').filter((s) => s.split(/\s+/)[2] === p).join('\n').match(/Skipped \d+ frames/g) ?? [];
    if (atlanan.length) console.log(`${adim}: ${atlanan.join(', ')}`);
    return g;
  };

  // Uygulamayı kapatıp yeniden açar. Dönen: süreç numarası.
  const ac = async (ad, sn) => {
    adim = ad;
    console.log(`== ${ad}`);
    kabuk(`am force-stop ${uygulama}`);
    await bekle(2);
    kabuk('logcat -b all -c');
    console.log(kabuk(`am start -W -n ${uygulama}/${etkinlik}`).match(/(LaunchState|TotalTime).*/g)?.join(' · ') ?? 'açılış bilgisi yok');
    await bekle(5);
    const ilk = surec();
    await bekle(sn);
    const son = surec();
    if (!ilk || ilk !== son) sorun(`uygulama yaşamıyor (5. saniyede "${ilk}", sonra "${son}")`);
    return son;
  };

  // Oyunun sayfasına bağlanır. Emülatörün Android'i "userdebug" olduğu için tarayıcı geliştirici kapısı mağaza paketinde de
  // açıktır; gerçek telefonda kapalıdır. Yalnız okumak, kayıt kurmak ve düğmenin yerini bulmak için; dokunuşlar parmak gibi.
  const sayfa = async (adresParcasi = 'localhost') => {
    const p = surec();
    adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${p}`);
    let liste = [];
    for (let i = 0; i < 10 && !liste.length; i++) {
      liste = await fetch('http://127.0.0.1:9333/json').then((r) => r.json()).then((l) => l.filter((s) => s.type === 'page' && s.url.includes(adresParcasi)), () => []);
      if (!liste.length) await bekle(1);
    }
    if (!liste.length) throw new Error('oyunun sayfasına bağlanılamadı');
    const ws = new WebSocket(liste[0].webSocketDebuggerUrl);
    await new Promise((r, h) => ((ws.onopen = r), (ws.onerror = () => h(new Error('bağlantı açılmadı')))));
    let no = 0;
    const bekleyen = new Map();
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.method === 'Runtime.exceptionThrown') betikHatasi(m.params.exceptionDetails);
      bekleyen.get(m.id)?.(m);
      bekleyen.delete(m.id);
    };
    const oku = (kod) =>
      new Promise((r, h) => {
        const id = ++no;
        const sure = setTimeout(() => h(new Error('sayfa 15 saniyede cevap vermedi')), 15000);
        bekleyen.set(id, (m) => {
          clearTimeout(sure);
          m.result?.exceptionDetails ? h(new Error(m.result.exceptionDetails.exception?.description ?? 'sayfa hatası')) : r(m.result?.result?.value);
        });
        ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: kod, returnByValue: true, awaitPromise: true } }));
      });
    await new Promise((r, h) => {
      const id = ++no;
      const sure = setTimeout(() => h(new Error('sayfanın betik hataları okunamadı')), 15000);
      bekleyen.set(id, (m) => (clearTimeout(sure), m.error ? h(new Error(m.error.message)) : r()));
      ws.send(JSON.stringify({ id, method: 'Runtime.enable' })); // saklanan hatalar cevaptan önce gelir
    });
    // Sayfadaki noktayı (css birimi) ekrandaki noktaya çevirir.
    const noktalar = async (...n) => {
      const k = await oku('devicePixelRatio');
      const ust = await sayfaUstu();
      return n.map(([x, y]) => `${Math.round(x * k)} ${Math.round(y * k + ust)}`).join(' ');
    };
    const surukle = async (nereden, nereye, ms = 700) => kabuk(`input swipe ${await noktalar(nereden, nereye)} ${ms}`);
    // Düğmeye dokunur, hemen ardından (yeni bir şey okumadan) bir kartı sürükler.
    const dokunVeSurukle = async (secici, nereden, nereye) => {
      const d = await oku(`(() => { const r = document.querySelector(${JSON.stringify(secici)}).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
      const [a, b] = [await noktalar(d), await noktalar(nereden, nereye)];
      kabuk(`input tap ${a}; input swipe ${b} 250`);
    };
    // Parmak: düğmenin ortası. Üstünde başka şey varsa dokunmaz, hata verir.
    const dokun = async (secici) => {
      const y = await oku(`(() => { const d = document.querySelector(${JSON.stringify(secici)}); if (!d) return null; const r = d.getBoundingClientRect();
        const x = r.x + r.width / 2, y = r.y + r.height / 2; const u = document.elementFromPoint(x, y); return { x, y, acik: !!u && (d.contains(u) || u.contains(d)) }; })()`);
      if (!y) throw new Error(`düğme yok: ${secici}`);
      if (!y.acik) throw new Error(`düğmenin üstü kapalı: ${secici}`);
      kabuk(`input tap ${await noktalar([y.x, y.y])}`);
    };
    // Dokunur, `kosul` gerçekleşene kadar bekler. Simülatör çok yavaşsa parmağın basması ile kalkması arasına yarım saniye
    // girer; tarayıcı bunu "uzun basma" sayar, düğmeye tıklanmamış olur (24 Aralık 2026). Yalnız uzun basma
    // olduysa yeniden dokunulur. Kısa dokunuştan sonra koşul gerçekleşmezse oyunun hatasıdır.
    // Uzun basmayı tarayıcının kendi işareti (contextmenu) gösterir. Olayların saatinden okunmaz: "input tap" basmaya ve kalkmaya
    // aynı saati yazar, fark hep 0 çıkar (25 Aralık 2026, Android 16; DK Lite #175). Yazılan süre sayfanın iki olayı gördüğü anların arasıdır.
    const dokunOlana = async (secici, kosul, sn) => {
      for (let i = 0; i < 3; i++) {
        await oku(`(() => { const b = (window.denemeBasma ??= {}); b.sure = -1; b.uzun = false; if (b.kurulu) return; b.kurulu = true;
          addEventListener('pointerdown', () => (b.an = performance.now()), true);
          addEventListener('contextmenu', () => (b.uzun = true), true);
          for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => (b.sure = Math.round(performance.now() - b.an)), true); })()`);
        await dokun(secici);
        if (await olana(kosul, sn)) return true;
        const { sure, uzun } = await oku('({ sure: denemeBasma.sure, uzun: denemeBasma.uzun })');
        console.log(`${secici}: sonuç gelmedi; ${sure < 0 ? 'dokunuş sayfaya ulaşmadı' : `basma ${sure} ms, ${uzun ? 'uzun basma sayıldı' : 'kısa dokunuş'}`}`);
        if (!uzun) return false;
      }
      return false;
    };
    // Yavaş simülatörde ekran, sayfanın birkaç saniye gerisinde kalır: görüntüden önce yeni kareler beklenir.
    const cizildi = async () => {
      await oku('new Promise((r) => { let n = 4; const k = () => (n-- ? requestAnimationFrame(k) : r(1)); k(); })');
      await bekle(3);
    };
    const olana = async (kosul, sn) => {
      for (let i = 0; i < sn * 2; i++) {
        if (await oku(kosul)) return true;
        await bekle(0.5);
      }
      return false;
    };
    return { oku, dokun, dokunOlana, dokunVeSurukle, surukle, olana, cizildi, kapat: () => ws.close() };
  };
  // Açılıştaki betik hatalarını okur. `sina`: toplayıcı, bağlı değilken çıkan bir hatayı gerçekten görüyor mu.
  const betikDenetimi = async (sina) => {
    let s = await sayfa();
    if (sina) {
      await s.oku(`setTimeout(() => { throw new Error('${BILEREK}'); }, 1000); 1`);
      s.kapat();
      await bekle(3);
      s = await sayfa();
      await bekle(1);
      if (!bilerek) sorun('betik hatası toplayıcısı çalışmıyor: bilerek çıkarılan hata görülmedi');
    }
    s.kapat();
  };
  // Ekranda sürekli bir şey oynuyorsa (ör. reklam videosu) uiautomator ağacı okuyamaz. Eski dosya önce silinir: yoksa bir önceki
  // ekranın ağacı okunur, reklam ekranındayken oyunun ağacına bakılırdı (28 Aralık 2026). Okunamazsa boş döner.
  const ekranAgaci = () => {
    kabuk('rm -f /sdcard/ekran.xml; uiautomator dump /sdcard/ekran.xml');
    return kabuk('cat /sdcard/ekran.xml 2>/dev/null');
  };
  // Oyunun sayfası ekranın kaçıncı noktasından başlıyor. Uygulama boyunca değişmez; ağaç o an okunamazsa son okunan geçerlidir.
  let sonUst = null;
  const sayfaUstu = async () => {
    for (let i = 0; i < 4; i++) {
      const y = /class="android\.webkit\.WebView"[^>]*bounds="\[\d+,(\d+)\]/.exec(ekranAgaci())?.[1];
      if (y !== undefined) return (sonUst = Number(y));
      if (sonUst !== null) return sonUst;
      await bekle(2);
    }
    throw new Error('oyunun ekrandaki yeri okunamadı (uiautomator)');
  };
  return { hatalar, sorun, goruntu, gunlukBak, ac, sayfa, betikDenetimi, ekranAgaci, surec, yaz, adimAdi: (a) => (adim = a) };
}

// Emülatör açılınca bir süre kendi işlerini yapar (yük 20'nin üstünde). O sırada ölçülen, uygulama değil emülatördür.
export async function emulatorDursun() {
  for (let i = 0; i < 40; i++) {
    const yuk = Number(kabuk('cat /proc/loadavg').split(' ')[0]);
    if (i % 4 === 0 || yuk < 2) console.log(`emülatör yükü ${yuk}`);
    if (yuk < 2) return;
    await bekle(10);
  }
  throw new Error('emülatör durulmadı; deneme yapılmadı');
}
