import { m } from '../metinler';
import { useGeriTusu } from './geriTusu';

// "Çıkmak istiyor musun?" (Kemal, 8 Aralık 2026: geri tuşu oyunu hiçbir zaman kendiliğinden kapatmaz). Açılış ekranında
// geri tuşuna basınca çıkar. Evet: oyun geri tuşunu tarayıcıya bırakır (bir önceki sayfa; yoksa telefon ne yapıyorsa).
// Hayır, boşluğa dokunma ya da bir geri daha: soru kapanır, açılışta kalınır.
export function CikisSorusu({ evet, hayir }: { evet: () => void; hayir: () => void }) {
  useGeriTusu(hayir);
  return (
    <div className="oyun-sonu hizli" onClick={hayir}>
      <section className="oyun-sonu-kutu" role="alertdialog" aria-label={m('cikis.soru')} onClick={(e) => e.stopPropagation()}>
        <p className="birak-soru">{m('cikis.soru')}</p>
        <div className="birak-dugmeler">
          <button className="dugme ikincil" onClick={hayir}>
            {m('cikis.hayir')}
          </button>
          <button className="dugme ana" onClick={evet}>
            {m('cikis.evet')}
          </button>
        </div>
      </section>
    </div>
  );
}
