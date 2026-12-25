// Yer tutucu denetimi (Kemal, 1 Aralık 2026: ekranda "[YER TUTUCU: …]" yazıları çıkıyordu).
// Derleme sırasında tr.json, en.json ve pt.json'daki görünür yazılarda yer tutucu kalmış mı diye bakar;
// kalmışsa uyarı verir, derlemeyi durdurmaz. Oyunun kendisi bu dosyayı kullanmaz.

const IZLER = ['[YER TUTUCU', '[PLACEHOLDER'];

// Yer tutucu taşıyan yazıların anahtarlarını verir.
export function yerTutucuAnahtarlari(sozluk: Record<string, string>): string[] {
  return Object.keys(sozluk).filter((k) => IZLER.some((iz) => sozluk[k].toUpperCase().includes(iz)));
}
