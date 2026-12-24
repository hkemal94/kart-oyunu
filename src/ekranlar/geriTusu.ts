import { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { geriYigini, uygulamaGecmisi, type GeriYigini } from '../oyun/geriYigini';

// Telefonun geri tuşu (Kemal, 8 Aralık 2026; kurallar src/oyun/geriYigini.ts). Bir ekran ya da pencere açıkken
// useGeriTusu(kapat) der; geri tuşu en son açılanın işini çalıştırır.

let yigin: GeriYigini | null = null;
function ortakYigin(): GeriYigini {
  if (yigin) return yigin;
  if (Capacitor.isNativePlatform()) {
    // Telefon uygulaması: geri tuşu tarayıcı geçmişinden değil doğrudan Android'den gelir (MainActivity.java → "telefonGeri");
    // "Evet" uygulamayı kapatır
    const app = import('@capacitor/app');
    const y: GeriYigini = geriYigini(uygulamaGecmisi(() => y.geriBasildi(), () => void app.then(({ App }) => App.exitApp())));
    window.addEventListener('telefonGeri', () => y.geriBasildi());
    yigin = y;
  } else {
    const y = geriYigini(window.history);
    window.addEventListener('popstate', () => y.geriBasildi());
    // İleri tuşuyla önbellekten geri gelen sayfada geri tuşu yeniden oyunun olur
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) y.yeniden();
    });
    yigin = y;
  }
  return yigin;
}

// "Çıkmak istiyor musun?" → Evet: web'de bir önceki sayfaya dönülür, telefon uygulamasında uygulama kapanır
export function oyundanCik() {
  ortakYigin().cik();
}

// aktif false iken iş yığında durmaz
export function useGeriTusu(is: () => void, aktif = true) {
  const son = useRef(is);
  son.current = is;
  useEffect(() => {
    if (!aktif) return;
    return ortakYigin().ekle(() => son.current());
  }, [aktif]);
}

// Geri tuşu o an hiçbir şey yapmaz (ör. el kazanıldı: kazanma hareketi ve oyun sonu ödül akışı sürerken masadan
// çıkılmaz, kutudaki düğmelerle devam edilir; Kemal, 8 Aralık 2026)
export function useGeriTusuEtkisiz(aktif: boolean) {
  useGeriTusu(() => {}, aktif);
}
