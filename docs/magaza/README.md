# Mağaza hazırlığı

> **TASLAK · Kemal gönderir.** Bu klasördekiler mağazaya girilmedi; oyunun içine de girmez (yalnız belge).
> Geliştirici hesapları ve gönderim Kemal'in; ajans hesap açmaz, form doldurmaz. Hazırlayan: Kems Ajans,
> Oyun Geliştiricisi, 8 Aralık 2026.

| Dosya | Ne |
|---|---|
| **`kapali-test.md`** | **Buradan başla:** anahtardan üretim başvurusuna tek sıralı liste; kim, nereye basar, ne yazar (24 Aralık 2026) |
| `play-console-beyanlari.md` | Uygulama içeriği beyanları ve veri güvenliği: "Şimdi gir" (reklamsız) ve "Reklamlı sürüm" sütunları |
| `magaza-ayarlari.md` | Uygulama oluşturma ekranı, kategori, etiket, iletişim |
| `magaza-girisi.md` | Google Play adı, açıklamaları, görselleri (TR ve EN) |
| `android-paketi.md` | Android paketi: özellikleri, üretme, yükleme anahtarı, ne denendi (24 Aralık 2026) |
| `veri-guvenligi.md` | Google Play "Data safety", öbür Play beyanları ve App Store "App Privacy" cevap taslağı (ödüllü reklamlı mağaza sürümü, 22 Aralık 2026) |
| `yas-derecelendirmesi.md` | IARC (Google Play) ve App Store yaş anketi cevap taslağı (ödüllü reklamlı mağaza sürümü, 22 Aralık 2026) |
| `aciklama-taslak.md` | App Store açıklaması, alt başlık, anahtar kelimeler (Türkçe ve İngilizce) |
| `gorseller/` | Mağaza boyutunda ekran görüntüleri; `one-cikan/` Play öne çıkan görsel taslakları |

## Görseller: hangi boyut nereye

Hepsi oyunun gerçek ekranından, bot tarayıcıda (Chrome) telefon boyunda ve 3 kat çözünürlükte alındı; üstüne yazı,
çerçeve, telefon kasası eklenmedi. Biçim JPEG (iki mağaza da kabul eder; saydamlık yok). Her ekranın Türkçesi
(`-tr-`) ve İngilizcesi (`-en-`) var: Türkçe mağaza sayfasına `tr`, İngilizce sayfaya `en` yüklenir.

| Dosya adı başı | Boyut | Nereye |
|---|---|---|
| `play-1080x1920-` | 1080 × 1920 (9:16) | Google Play → Ana mağaza girişi → Telefon ekran görüntüleri (en az 2, en çok 8; öne çıkarılmak için en az 4) |
| `appstore-1290x2796-` | 1290 × 2796 | App Store Connect → iPhone 6,9 inç ekran görüntüleri (en çok 10) |
| `appstore-1242x2688-` | 1242 × 2688 | App Store Connect → iPhone 6,5 inç ekran görüntüleri (6,9 inç yüklenirse isteğe bağlı; Apple küçük ekranlar için büyükten küçültür) |

**Google Play görüntüleri 24 Aralık 2026'da bugünkü oyundan yeniden çekildi (yedi ekran); ayrıntısı `magaza-girisi.md`.** App Store
görüntüleri 8 Aralık'tan ve **eski**: düz yazılı ad, eski kart yüzü ve eski etkinlik kartı görünüyor. App Store'a karar verilince yenilenir.

App Store sırası (altı ekran):

1. `1-ana-ekran`: ana ekran (Günlük mücadele, Kulüp etkinliği, en iyi puan, Yeni oyun)
2. `2-oyun-secimi`: oyun seçimi (Spider ve klasik solitaire, zorluklar)
3. `3-spider`: Spider masası, 2 renk, birkaç dağıtımdan sonra
4. `4-klasik`: klasik solitaire masası, 1 kart çekme
5. `5-kulup-etkinligi`: kulüp etkinliği kartı (20 kare)
6. `6-ozellestirme`: Özelleştirme → Kartın arkası

Bilinmesi gerekenler:
- Mağaza simgesi `simge/` altında: `ios-1024.png` (App Store), `play-512.png` (Google Play), Android'in ön, arka ve tek renk katmanları.
- Mağaza sürümünde reklam ya da satın alma gelirse ekranlar değişebilir; görüntüler o zaman yeniden alınır.
- Yeniden üretmek için: `npm run build:magaza`, `npx vite preview --port 4620`, `node araclar/magaza-goruntuleri.cjs` (ekran görüntüleri) ve
  `node araclar/one-cikan-gorsel.cjs` (öne çıkan görsel). App Store boyları için betik henüz ayarlanmadı.
