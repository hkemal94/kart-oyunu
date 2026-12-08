// Telefonun geri tuşu (Kemal, 8 Aralık 2026, telefon turu: "Geri tuşu çalışmıyor"). Oyun tek sayfa olduğu için
// eskiden tarayıcının geçmişine hiç kayıt düşmüyordu: Android'in geri tuşu ya da geri kaydırma oyundan çıkıp bir
// önceki siteye dönüyordu. Şimdi geri gidilecek bir yer varken (masa, açık pencere, alt sekme) geçmişe tek bir ara
// kayıt konur; geri tuşu bu kaydı alınca oyun içindeki "geri" işi çalışır ve kayıt yeniden konur. Gidilecek yer
// kalmayınca (açılış ekranı) ara kayıt geri alınır; bir sonraki geri tuşu telefonun bildiği gibi oyundan çıkar.
//
// Geri işleri bir yığında durur: en son açılan (en üstteki) önce kapanır. Ekrandan ayrı; testleri
// testler/geriTusu.test.ts. Ekran tarafı src/ekranlar/geriTusu.ts (useGeriTusu).

export interface Gecmis {
  pushState(veri: unknown, baslik: string): void;
  back(): void;
}

export interface GeriYigini {
  // Bir geri işi ekler; dönen fonksiyon işi kaldırır
  ekle(is: () => void): () => void;
  // Tarayıcı "popstate" verdi (geri tuşu)
  geriBasildi(): void;
}

export const ARA_KAYIT = { kartOyunuGeri: true };

// zamanla: ekran güncellendikten sonra ara kaydı eşitlemek için (tarayıcıda setTimeout; testte hemen)
export function geriYigini(gecmis: Gecmis, zamanla: (f: () => void) => void = (f) => setTimeout(f, 0)): GeriYigini {
  const yigin: { no: number; is: () => void }[] = [];
  let sira = 0;
  let araKayit = false; // geçmişte bizim koyduğumuz ara kayıt duruyor mu
  let yoksay = 0; // kendi geri almamızdan gelecek "popstate" sayısı
  let bekliyor = false;

  const esitle = () => {
    bekliyor = false;
    if (yigin.length > 0 && !araKayit) {
      gecmis.pushState(ARA_KAYIT, '');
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
      if (yoksay > 0) {
        yoksay--;
        return;
      }
      araKayit = false; // geri tuşu ara kaydı tüketti
      yigin[yigin.length - 1]?.is();
      esitlemeyiZamanla();
    },
  };
}
