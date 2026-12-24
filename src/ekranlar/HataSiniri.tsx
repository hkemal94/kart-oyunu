import { Component, type ReactNode } from 'react';
import { m } from '../metinler';

// Emniyet (24 Aralık 2026): masa çizilirken beklenmeyen bir hata olursa oyuncu boş ekranda kalmaz. Yarım el her hamlede
// saklandığı için (masaOrtak.useElKaydi) kayıtlı elden devam edilir; kayıt yoksa yalnız "Ana ekran" görünür.
interface Ozellik {
  children: ReactNode;
  devam: () => (() => void) | null; // kayıtlı el varsa onu açan iş; hata olunca sorulur
  anaEkran: () => void;
}

export class HataSiniri extends Component<Ozellik, { hata: boolean }> {
  state = { hata: false };

  static getDerivedStateFromError() {
    return { hata: true };
  }

  render() {
    if (!this.state.hata) return this.props.children;
    const devam = this.props.devam();
    return (
      <main className="masa hata-ekrani">
        <section className="oyun-sonu-kutu" role="alert">
          <h2 className="kucuk">{m('hata.baslik')}</h2>
          <p className="reklam-yeri">{m(devam ? 'hata.kayitli' : 'hata.kayitsiz')}</p>
          {devam && (
            <button className="dugme ana genis" onClick={devam}>
              {m('ana.devam')}
            </button>
          )}
          <button className={`dugme genis ${devam ? 'ikincil' : 'ana'}`} onClick={this.props.anaEkran}>
            {m('masa.anaEkran')}
          </button>
        </section>
      </main>
    );
  }
}
