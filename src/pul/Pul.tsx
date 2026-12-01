import { useId, type ReactNode } from 'react';
import type { PulDurumu } from './seri';
import { pulGorseli } from './pullar';
import { usePulAcilisi } from './acilis';

// Bir posta pulu (Kemal, 15 Kasım akşam): tırtıklı kenar, krem zemin, lacivert ince çizgi. Pul
// yazısızdır. Görseli kayıtta yoksa (pullar.ts) içi boş yer tutucu çerçeve çizilir.
// Büyük pul (çeyreğin 4. pulu) aynı çerçevenin daha büyük ve daha süslü hâli: çift çerçeve ve
// köşelerde küçük süs. Kazanılmamış pul soluk; gelecek ayın pulu çok soluk ve kilitli.
// Renkler CSS'ten (stil.css: .pul): bu dosyada oyuna özgü bir şey yok.
// Kazanılmış pulun görseli varsa (pullar.ts) görsel pulun tamamıdır: dişli kenarı, kâğıdı ve
// çerçevesi görselin içinde, dışı saydam. O zaman yer tutucu çerçeve çizilmez (çift kenar olmasın).
//
// Soluk pul (Kemal, 1 Aralık 2026: "pul deseni gidiyor"): soluklaştırma yalnız resme uygulanır; pulun
// biçimi (tırtıklı kenar, kâğıt kenarı) her durumda tam ve net. Görselli pul soluk çizilince kâğıdı
// görselin kendi kenarından kesilir (tırtıklar görselden), resmi neredeyse tek renk, çok düşük
// kontrastlı bir siluet olur: ne olduğu anlaşılmaz (sürpriz). Kâğıdın ve siluetin rengi CSS'ten
// (.pul-kagit-renk, .pul-siluet-renk). Görselsiz soluk pul: aynı kâğıt, içi siluet renginde düz.
// Açılış (acilis.ts): pul kazanılınca onu ilk gösteren ekranda soluk hâlin üstünde renkli hâl belirir,
// pul hafifçe büyüyüp yerine oturur (stil.css: .pul.pul-acilis); ses yok.

interface Ozellik {
  anahtar: string; // "2026-01" ya da "2026-Q1" (pullar.ts)
  durum: PulDurumu;
  buyuk?: boolean;
  etiket: string; // ekran okuyucu için (ör. "Ocak 2026 pulu, kazanıldı")
  // Takvimin üstündeki ayın pulu (Kemal, 1 Aralık 2026): görseli varsa ay tamamlanmadan da
  // görselle (soluk) çizilir; koleksiyon sayfasında kazanılmamış pul yine yer tutucu çerçevedir.
  onizleme?: boolean;
  // Bu ekran pulun kazanıldığı anı ilk gösterebilir: kazanılmışsa ve açılışı henüz gösterilmediyse
  // açılış bir kez oynar (acilis.ts). Küçük önizlemelerde (Ben → Ödüller kartı) verilmez.
  acilabilir?: boolean;
}

// Ölçüler pul biriminde (viewBox); ekrandaki boyutu CSS verir
const OLCU = {
  kucuk: { en: 50, boy: 60, delik: 2.1, aralik: 6.2, pay: 6.5 },
  buyuk: { en: 66, boy: 80, delik: 2.1, aralik: 6.2, pay: 7 },
};

// Kenar boyunca eşit aralıklı yarım daire oyuklar (tırtık)
function delikler(en: number, boy: number, r: number, aralik: number) {
  const d: { x: number; y: number }[] = [];
  const yatay = Math.max(2, Math.round(en / aralik));
  const dikey = Math.max(2, Math.round(boy / aralik));
  for (let i = 0; i < yatay; i++) {
    const x = ((i + 0.5) * en) / yatay;
    d.push({ x, y: 0 }, { x, y: boy });
  }
  for (let i = 0; i < dikey; i++) {
    const y = ((i + 0.5) * boy) / dikey;
    d.push({ x: 0, y }, { x: en, y });
  }
  return d.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={r} fill="#000" />);
}

// Resmin kâğıt payı (viewBox biriminde, pulun eninin oranı): soluk pulda siluet bunun içinde kalır,
// dışında görselin kendi kâğıdı ve tırtıkları tam renkte durur.
const RESIM_PAYI = 0.072;

export function Pul({ anahtar, durum, buyuk = false, etiket, onizleme = false, acilabilir = false }: Ozellik) {
  const id = useId().replace(/:/g, '');
  const acilis = usePulAcilisi(anahtar, acilabilir && durum === 'kazanildi');
  const o = buyuk ? OLCU.buyuk : OLCU.kucuk;
  const resim = pulGorseli(anahtar);
  // Görsel yalnız kazanılmış pulda ya da takvimin önizlemesinde kullanılır (koleksiyonda kazanılmamış
  // pul yine yer tutucu)
  const gorsel = durum === 'kazanildi' || onizleme ? resim : null;
  const href = gorsel ? `${import.meta.env.BASE_URL}${gorsel}` : '';
  const ic = { x: o.pay, y: o.pay, w: o.en - 2 * o.pay, h: o.boy - 2 * o.pay };
  const sus = 3.2; // büyük pulun ikinci çerçevesinin içe payı
  const pay = o.en * RESIM_PAYI;

  // Yer tutucu çerçeve: tırtıklı kâğıt, ince çizgi, büyük pulda çift çerçeve ve köşe süsü
  const cerceve = (dolu: boolean) => (
    <>
      <rect className="pul-zemin" width={o.en} height={o.boy} mask={`url(#tirtik-${id})`} />
      {!dolu && <rect className="pul-bos-ic" x={ic.x} y={ic.y} width={ic.w} height={ic.h} />}
      <rect className="pul-cizgi" x={ic.x} y={ic.y} width={ic.w} height={ic.h} />
      {buyuk && (
        <>
          <rect className="pul-cizgi" x={ic.x + sus} y={ic.y + sus} width={ic.w - 2 * sus} height={ic.h - 2 * sus} />
          {[
            [ic.x, ic.y],
            [ic.x + ic.w, ic.y],
            [ic.x, ic.y + ic.h],
            [ic.x + ic.w, ic.y + ic.h],
          ].map(([x, y], i) => (
            <path key={i} className="pul-sus" d={`M${x} ${y - 2.2} L${x + 2.2} ${y} L${x} ${y + 2.2} L${x - 2.2} ${y} Z`} />
          ))}
        </>
      )}
    </>
  );

  // Soluk hâl: kâğıt ve kenar tam, resim siluet
  const soluk: ReactNode = gorsel ? (
    <>
      <image className="pul-kagit" href={href} width={o.en} height={o.boy} preserveAspectRatio="xMidYMid meet" filter={`url(#kagit-${id})`} />
      <image
        href={href}
        width={o.en}
        height={o.boy}
        preserveAspectRatio="xMidYMid meet"
        filter={`url(#siluet-${id})`}
        clipPath={`url(#resim-${id})`}
      />
    </>
  ) : (
    cerceve(false)
  );
  // Renkli hâl: görsel pulun tamamı; görseli yoksa dolu yer tutucu
  const renkli: ReactNode = gorsel ? <image href={href} width={o.en} height={o.boy} preserveAspectRatio="xMidYMid meet" /> : cerceve(true);

  const kazanildi = durum === 'kazanildi';
  return (
    <svg
      className={`pul ${buyuk ? 'buyuk' : ''} ${durum} ${gorsel ? 'gorselli' : ''} ${acilis ? 'pul-acilis' : ''}`}
      viewBox={`0 0 ${o.en} ${o.boy}`}
      role="img"
      aria-label={etiket}
    >
      <defs>
        <mask id={`tirtik-${id}`}>
          <rect width={o.en} height={o.boy} fill="#fff" />
          {delikler(o.en, o.boy, o.delik, o.aralik)}
        </mask>
        {(gorsel && (!kazanildi || acilis)) && (
          <>
            {/* Kâğıt: görselin biçimi (tırtıklar dahil) tek renk */}
            <filter id={`kagit-${id}`} x="0" y="0" width="1" height="1">
              <feFlood className="pul-kagit-renk" />
              <feComposite in2="SourceAlpha" operator="in" />
            </filter>
            {/* Siluet: resim gri tona çevrilir, hafif bulanır, kontrastı çok düşürülür, siluet rengiyle boyanır */}
            <filter id={`siluet-${id}`} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0" result="gri" />
              <feGaussianBlur in="gri" stdDeviation={o.en * 0.02} result="bulanik" />
              <feComponentTransfer in="bulanik" result="donuk">
                <feFuncR type="linear" slope="0.08" intercept="0.92" />
                <feFuncG type="linear" slope="0.08" intercept="0.92" />
                <feFuncB type="linear" slope="0.08" intercept="0.92" />
              </feComponentTransfer>
              <feFlood className="pul-siluet-renk" result="renk" />
              <feBlend in="donuk" in2="renk" mode="multiply" result="boyali" />
              <feComposite in="boyali" in2="SourceAlpha" operator="in" />
            </filter>
            <clipPath id={`resim-${id}`}>
              <rect x={pay} y={pay} width={o.en - 2 * pay} height={o.boy - 2 * pay} />
            </clipPath>
          </>
        )}
      </defs>
      {!kazanildi ? soluk : acilis ? (
        <>
          <g className="pul-soluk">{soluk}</g>
          <g className="pul-renk">{renkli}</g>
        </>
      ) : (
        renkli
      )}
      {durum === 'gelecek' && (
        // Kilit: gelecek ayın pulu henüz açılmadı
        <g className="pul-kilit" transform={`translate(${o.en / 2} ${o.boy / 2})`}>
          <path d="M-3.2 -1 V-3.4 A3.2 3.2 0 0 1 3.2 -3.4 V-1" />
          <rect x={-4.6} y={-1} width={9.2} height={7} rx={1.2} />
        </g>
      )}
    </svg>
  );
}
