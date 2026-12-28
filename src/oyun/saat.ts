// DK Lite'taki src/saat.ts'in aynısı.
// Telefonun saati geri alınınca (oyuncu düzeltti, saat dilimi değil) saklanan "başlangıç anı" gelecekte kalır; sayaç o ana
// kadar takılırdı. Kural:
// - an gelecekteyse bekleme şimdiden baştan başlar, eski an `ileri` olarak hatırlanır;
// - saat yeniden o anı geçince bekleme yine eski andan sayılır: saati geri alıp yerine getirmek süre kazandırmaz.
// Saati ileri almak eskiden olduğu gibi geçen süre sayılır (oyunda sunucu yok, telefonun saatine güvenilir).
export function saatGeriAlindiysa(an: number, ileri: number | undefined, simdi: number): { an: number; ileri?: number } {
  if (an > simdi) return { an: simdi, ileri: Math.max(an, ileri ?? 0) };
  if (ileri !== undefined && simdi >= ileri) return { an: Math.max(an, ileri) };
  return { an, ileri };
}
