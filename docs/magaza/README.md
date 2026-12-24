# Mağaza hazırlığı

> **TASLAK · Kemal gönderir.** Bu klasördekiler mağazaya girilmedi; oyunun içine de girmez (yalnız belge).
> Geliştirici hesapları ve gönderim Kemal'in; ajans hesap açmaz, form doldurmaz. Hazırlayan: Kems Ajans,
> Oyun Geliştiricisi, 8 Aralık 2026.

| Dosya | Ne |
|---|---|
| `android-paketi.md` | Android paketi: özellikleri, üretme, yükleme anahtarı, ne denendi (24 Aralık 2026) |
| `veri-guvenligi.md` | Google Play "Data safety", öbür Play beyanları ve App Store "App Privacy" cevap taslağı (ödüllü reklamlı mağaza sürümü, 22 Aralık 2026) |
| `yas-derecelendirmesi.md` | IARC (Google Play) ve App Store yaş anketi cevap taslağı (ödüllü reklamlı mağaza sürümü, 22 Aralık 2026) |
| `aciklama-taslak.md` | Kısa ve uzun açıklama, alt başlık, anahtar kelimeler (Türkçe ve İngilizce) |
| `gorseller/` | Mağaza boyutunda ekran görüntüleri |

## Görseller: hangi boyut nereye

Hepsi oyunun gerçek ekranından, bot tarayıcıda (Chrome) telefon boyunda ve 3 kat çözünürlükte alındı; üstüne yazı,
çerçeve, telefon kasası eklenmedi. Biçim JPEG (iki mağaza da kabul eder; saydamlık yok). Her ekranın Türkçesi
(`-tr-`) ve İngilizcesi (`-en-`) var: Türkçe mağaza sayfasına `tr`, İngilizce sayfaya `en` yüklenir.

| Dosya adı başı | Boyut | Nereye |
|---|---|---|
| `play-1080x1920-` | 1080 × 1920 (9:16) | Google Play → Ana mağaza girişi → Telefon ekran görüntüleri (en az 2, en çok 8; öne çıkarılmak için en az 4) |
| `appstore-1290x2796-` | 1290 × 2796 | App Store Connect → iPhone 6,9 inç ekran görüntüleri (en çok 10) |
| `appstore-1242x2688-` | 1242 × 2688 | App Store Connect → iPhone 6,5 inç ekran görüntüleri (6,9 inç yüklenirse isteğe bağlı; Apple küçük ekranlar için büyükten küçültür) |

Her boyutta altı ekran, önerilen sıra (sıra Kemal'in):

1. `1-ana-ekran`: ana ekran (Günlük mücadele, Kulüp etkinliği, en iyi puan, Yeni oyun)
2. `2-oyun-secimi`: oyun seçimi (Spider ve klasik solitaire, zorluklar)
3. `3-spider`: Spider masası, 2 renk, birkaç dağıtımdan sonra
4. `4-klasik`: klasik solitaire masası, 1 kart çekme
5. `5-kulup-etkinligi`: kulüp etkinliği kartı (20 kare)
6. `6-ozellestirme`: Özelleştirme → Kartın arkası

Bilinmesi gerekenler:
- **Yenilenecek (22 Aralık 2026):** `1-ana-ekran` görüntüleri oyunun adını düz yazıyla gösteriyor; oyunda artık yazı logosu var.
- Mağaza simgesi `simge/` altında: `ios-1024.png` (App Store), `play-512.png` (Google Play), Android'in ön, arka ve tek renk katmanları. Afiş henüz yok;
  yapılınca yeni simge ve logoyla yapılır.
- Görüntüler **ilk açılıştaki** oyundan: en iyi puan "Henüz yok", günlük mücadele "Ocak 2027 · Yakında" görünür
  (uydurma puan ya da ilerleme konmadı). Oynanmış bir telefondan alınırsa daha dolu görünür; o zaman yenilenir.
- Masadaki eller rastgele dağıtıldı; boyutlar arasında farklı eller görünür.
- Google Play ayrıca **öne çıkan görsel** (1024 × 500) ister; o bir tasarım işi, burada yok (Kemal'in kararıyla
  Canva / İllüstratör işi olur).
- Mağaza sürümünde reklam ya da satın alma gelirse ekranlar değişebilir; görüntüler o zaman yeniden alınır.
- Yeniden üretmek için: `npm run build`, `npx vite preview --port 4620`, sonra Playwright ile aynı akış
  (açılış → Başla → ana ekran → Yeni oyun → Spider 2 renk → Dağıt ×3 → ana ekran → klasik 1 kart → desteye 4
  dokunuş → Kulüp etkinliği → Ben → Özelleştirme). Betik depoya girmedi.
