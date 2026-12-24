package company.kems.cardsclub;

import android.os.Bundle;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

// Oyun tam ekran açılır: üstteki durum çubuğu ve alttaki gezinme çubuğu gizlenir (DK Lite'taki gibi).
// Oyuncu kenardan kaydırınca çubuklar kısa süre görünür, sonra yine gizlenir.
public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Telefonun kendi "yazı boyutu" ayarı oyunun yazılarını büyütmesin: tarayıcı bu ayarı bütün yazılara uygular, düzen taşar.
        // Büyük yazı isteyen için Ayarlar → Görünüm → Yazı boyu var.
        getBridge().getWebView().getSettings().setTextZoom(100);
        cubuklariGizle();
    }

    @Override
    public void onWindowFocusChanged(boolean odakta) {
        super.onWindowFocusChanged(odakta);
        if (odakta) cubuklariGizle();
    }

    private void cubuklariGizle() {
        WindowInsetsControllerCompat denetleyici = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        denetleyici.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        denetleyici.hide(WindowInsetsCompat.Type.systemBars());
    }
}
