# Gizli deneme girişi: iki aşama, mağaza paketinde yok

Kemal, 13 Aralık 2026: "Oyunlardaki deneme kodları için 7 kere falan basmak istemiyorum. Bulması 2 aşamalı
olsun: ayarlardan bir yere girelim, onun içinde bir butona basınca şifre alanı gelsin, orada da basit bir
şifre olsun." Yöntem DK Lite'takiyle aynı (DK Lite `docs/deneme-girisi.md`, #108 ve #110; Minigolf'te de aynı).
Tasarım belgesi: Kararların geçmişi, 13 ve 14 Aralık.

## Oyunda nasıl açılır (web deneme sürümü)

1. Ben → Ayarlar → **Hakkında** → **Sürüm 1.0** satırı (yanında küçük ok). Satır aynı sayfada açılır.
2. İçinde **Deneme kodu** düğmesi.
3. Düğmeye basınca kod alanı ve **Aç** düğmesi gelir. Kod: `komuta` (büyük-küçük harf önemsiz).
4. Doğru kodda "Deneme modu açık · Kapat" satırı görünür; bu telefonda hatırlanır.
5. Yanlış kodda alan sessizce kapanır, düğme geri gelir (hata yazısı yok).

**Gerçek bir kilit değil.** Kod oyunun kaynağında (`src/oyun/deneme.ts` → `DENEME_KODU`) düz yazıyla durur ve web
sürümünün dosyalarında da okunabilir. Amacı yalnız sıradan oyuncunun yanlışlıkla açmaması.

## Hangi derlemede var

| Derleme | Komut | Giriş |
|---|---|---|
| Web deneme sürümü (GitHub Pages, `.github/workflows/yayinla.yml`) | `npm run build` | **Var** |
| Mağaza paketi (Android paketi, `docs/magaza/android-paketi.md`; ileride App Store) | `npm run build:magaza` | **Yok** |

Ayar tek bir derleme değişkeni: `VITE_DENEME_GIRISI` (`src/oyun/deneme.ts` → `DENEME_GIRISI`). Değeri `kapali` ise
giriş yok; başka her değerde ya da hiç yazılmamışsa var. `npm run build:magaza` değişkeni depodaki `.env.magaza`
dosyasından okur (`vite build --mode magaza`). Testler (`npm test`) Vite'sız çalışır, orada giriş açık sayılır.

Mağaza paketinde:

- Hakkında'daki Sürüm satırı düz yazıdır, açılmaz.
- Telefonda eskiden kalmış "deneme modu açık" kaydı olsa bile deneme modu açılmaz.
- Kod ve girişin parçaları (Deneme kodu düğmesi, kod alanı, Aç) pakete hiç girmez.
- Derlemenin sonunda `araclar/deneme-denetimi.mjs` paketi tarar: kod ya da girişin parçaları kalmışsa derleme
  hata verir.

24 Aralık 2026'dan beri girişin yazıları da mağaza paketine girmez (`vite.config.ts` → `pakettenCikar`). Eskiden: girişin yazıları ("Deneme kodu", "Deneme modu açık" gibi) bütün yazıların durduğu `src/metinler/tr.json` ve
`en.json` ile pakete girer ama ekranda hiçbir yerde gösterilmez; kod ve giriş yoktur.
