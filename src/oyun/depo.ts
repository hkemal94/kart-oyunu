// Tarayıcı saklamaya hiç izin vermezse (ör. Chrome'da "bütün çerezleri engelle") localStorage'a dokunmak bile hata
// verir ve oyun beyaz ekranda kalırdı (23 Aralık 2026). O zaman yerine bellekte duran bir depo konur: oyun oynanır,
// yalnız sayfa kapanınca kayıtlar kaybolur. Testleri testler/depo.test.ts.

export function bellekDeposu() {
  const kayit = new Map<string, string>();
  return {
    getItem: (a: string) => kayit.get(a) ?? null,
    setItem: (a: string, d: string) => void kayit.set(a, String(d)),
    removeItem: (a: string) => void kayit.delete(a),
  };
}

export function depoyuHazirla(pencere: object): void {
  try {
    if ((pencere as { localStorage?: unknown }).localStorage) return;
  } catch {
    // erişim yasak; aşağıda bellek deposu konur
  }
  Object.defineProperty(pencere, 'localStorage', { configurable: true, value: bellekDeposu() });
}
