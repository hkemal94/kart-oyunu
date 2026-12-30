import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css'; // başlıklar ve büyük düğme (yeni ekran düzeni, 30 Aralık 2026)
import './stil.css';
import { Uygulama } from './Uygulama';
import { depoyuHazirla } from './oyun/depo';
import { reklamBaslat } from './reklam/reklam';

depoyuHazirla(window);

createRoot(document.getElementById('kok')!).render(
  <StrictMode>
    <Uygulama />
  </StrictMode>,
);

void reklamBaslat(); // yalnız telefon uygulamasında: Google'ın onayı, sonra ödüllü reklam önceden yüklenir
