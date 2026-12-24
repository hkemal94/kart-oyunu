// Telefonun geri tuşu (Kemal, 8 Aralık 2026, telefon turu: "Geri tuşu çalışmıyor"). Oyun tek sayfa olduğu için
// eskiden tarayıcının geçmişine hiç kayıt düşmüyordu: Android'in geri tuşu ya da geri kaydırma oyundan çıkıp bir
// önceki siteye dönüyordu. Şimdi geri gidilecek bir yer varken (masa, açık pencere, alt sekme) geçmişe tek bir ara
// kayıt konur; geri tuşu bu kaydı alınca oyun içindeki "geri" işi çalışır ve kayıt yeniden konur.
// Kemal, 8 Aralık 2026 (ikinci kural): geri tuşu oyunu hiçbir zaman kendiliğinden kapatmaz. Açılış ekranında da
// bir geri işi durur ("Çıkmak istiyor musun?" sorusu); oyundan yalnız sorudaki "Evet" çıkar (cik): oyunun geçmişteki
// bütün kayıtları tek seferde atlanır, oyundan önceki sayfaya dönülür; önceki sayfa yoksa telefon ne yapıyorsa o.
//
// Sayfa yenilenirse (ya da telefon arka plandaki sekmeyi yeniden yüklerse) eski ara kayıt geçmişte kalır ve altındaki
// kayıtlar eski sayfanındır: oraya geri dönmek oyunu baştan yükler. Bu yüzden her ara kayıt kaç kat derinde olduğunu
// taşır (derinlik); yenilenen sayfa bulunduğu kaydı taban sayar, üstüne yeni ara kayıt koyar, "Evet"te bütün katları atlar.
//
// Geri işleri bir yığında durur: en son açılan (en üstteki) önce kapanır. Ekrandan ayrı; testleri
// testler/geriTusu.test.ts. Ekran tarafı src/ekranlar/geriTusu.ts (useGeriTusu).

export interface Gecmis {
  pushState(veri: unknown, baslik: string): void;
  back(): void;
  go(adim: number): void;
  readonly state?: unknown;
}

export interface GeriYigini {
  // Bir geri işi ekler; dönen fonksiyon işi kaldırır
  ekle(is: () => void): () => void;
  // Tarayıcı "popstate" verdi (geri tuşu)
  geriBasildi(): void;
  // "Çıkmak istiyor musun?" → Evet: oyun geri tuşunu bırakır, tarayıcı oyundan önceki sayfaya döner
  cik(): void;
  // Sayfa tarayıcının önbelleğinden geri geldi (ileri tuşu): geri tuşu yeniden oyunun olur
  yeniden(): void;
}

// Telefon uygulamasında (Android paketi) geçmiş kullanılmaz: ara kayıt boş yere konur, geri alınınca yığın hemen haber alır,
// "Evet" uygulamayı kapatır.
export const uygulamaGecmisi = (geriAlindi: () => void, kapat: () => void): Gecmis => ({ pushState() {}, back: geriAlindi, go: kapat });

export interface AraKayit {
  kartOyunuGeri: true;
  derinlik: number; // oyunun ilk kaydından bu kayda kaç adım
}

// Bulunulan kaydın derinliği: oyunun ilk kaydı 0, her ara kayıt bir fazlası
export function derinlikOku(v: unknown): number {
  if (typeof v !== 'object' || v === null || (v as { kartOyunuGeri?: unknown }).kartOyunuGeri !== true) return 0;
  const d = (v as { derinlik?: unknown }).derinlik;
  return typeof d === 'number' && Number.isInteger(d) && d > 0 ? d : 1; // derinliksiz eski ara kayıt: 1
}

// zamanla: ekran güncellendikten sonra ara kaydı eşitlemek için (tarayıcıda setTimeout; testte hemen)
export function geriYigini(gecmis: Gecmis, zamanla: (f: () => void) => void = (f) => setTimeout(f, 0)): GeriYigini {
  const yigin: { no: number; is: () => void }[] = [];
  let sira = 0;
  let taban = derinlikOku(gecmis.state); // bu sayfanın üstüne ara kayıt koyduğu kaydın derinliği
  let araKayit = false; // tabanın üstünde bizim koyduğumuz ara kayıt duruyor mu
  let yoksay = 0; // kendi geri almamızdan gelecek "popstate" sayısı
  let bekliyor = false;
  let cikildi = false; // "Evet" dendi: geri tuşu artık tarayıcının

  const esitle = () => {
    bekliyor = false;
    if (cikildi) return;
    if (yigin.length > 0 && !araKayit) {
      const kayit: AraKayit = { kartOyunuGeri: true, derinlik: taban + 1 };
      gecmis.pushState(kayit, '');
      araKayit = true;
    } else if (yigin.length === 0 && araKayit) {
      araKayit = false;
      yoksay++;
      gecmis.back();
    }
  };
  const esitlemeyiZamanla = () => {
    if (bekliyor) return;
    bekliyor = true;
    zamanla(esitle);
  };

  return {
    ekle(is) {
      const no = ++sira;
      yigin.push({ no, is });
      esitlemeyiZamanla();
      return () => {
        const i = yigin.findIndex((x) => x.no === no);
        if (i >= 0) yigin.splice(i, 1);
        esitlemeyiZamanla();
      };
    },
    geriBasildi() {
      if (cikildi) return;
      if (yoksay > 0) {
        yoksay--;
        return;
      }
      araKayit = false; // geri tuşu ara kaydı tüketti
      yigin[yigin.length - 1]?.is();
      esitlemeyiZamanla();
    },
    cik() {
      if (cikildi) return; // art arda iki "Evet" iki kez geri gitmez
      cikildi = true;
      // Ara kayıt + tabana kadarki katlar + oyunun ilk kaydı: tek adımda oyundan önceki sayfa
      gecmis.go(-(taban + (araKayit ? 1 : 0) + 1));
    },
    yeniden() {
      if (!cikildi) return;
      cikildi = false;
      taban = derinlikOku(gecmis.state);
      araKayit = false;
      esitlemeyiZamanla();
    },
  };
}
