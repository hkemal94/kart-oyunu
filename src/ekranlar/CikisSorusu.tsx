import { m } from '../metinler';
import { BuyukDugme, Kagit } from './kaliplar';

// "Çıkmak istiyor musun?" (Kemal, 8 Aralık 2026: geri tuşu oyunu hiçbir zaman kendiliğinden kapatmaz). Açılış ekranında
// geri tuşuna basınca çıkar; 30 Aralık 2026'dan beri krem kâğıt. Evet: oyun geri tuşunu tarayıcıya bırakır (bir önceki sayfa;
// yoksa telefon ne yapıyorsa). Hayır, boşluğa dokunma ya da bir geri daha: soru kapanır, açılışta kalınır.
export function CikisSorusu({ evet, hayir }: { evet: () => void; hayir: () => void }) {
  return (
    <Kagit baslik={m('cikis.soru')} kapat={hayir} uyari sinif="soru-kagidi cikis-kagidi">
      <BuyukDugme ust={m('cikis.hayir')} onClick={hayir} sinif="cikis-hayir" />
      <button type="button" className="dugme genis cerceveli cikis-evet" onClick={evet}>
        {m('cikis.evet')}
      </button>
    </Kagit>
  );
}
