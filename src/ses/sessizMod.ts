// Telefon sessizde ya da titreşimde mi (25 Aralık 2026): öyleyse oyun da ses çıkarmaz. Yalnız Android paketinde bilinir
// (TelefonSesiPlugin.java); web'de tarayıcı söylemez, false döner (iPhone'da "ambient" oturum aynı işi görür: efekt.ts).
import { Capacitor, registerPlugin } from '@capacitor/core';

const eklenti = registerPlugin<{ sessizMi(): Promise<{ sessiz: boolean }> }>('TelefonSesi');

export async function telefonSessizMi(): Promise<boolean> {
  if (Capacitor.getPlatform() !== 'android') return false;
  try {
    return (await eklenti.sessizMi()).sessiz;
  } catch {
    return false;
  }
}
