/// <reference types="vite/client" />

// Derleme ayarları (docs/deneme-girisi.md).
interface ImportMetaEnv {
  // "kapali": mağaza derlemesi, gizli deneme girişi yok. Boş: web deneme sürümü, giriş açık.
  readonly VITE_DENEME_GIRISI?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// vite.config.ts → define
declare const __SURUM__: string;
