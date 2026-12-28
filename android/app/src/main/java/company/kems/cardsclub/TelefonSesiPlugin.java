package company.kems.cardsclub;

import android.content.Context;
import android.media.AudioManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Telefon sessizde ya da titreşimde mi (src/ses/sessizMod.ts). Yalnız sorar: izin istemez, telefonun sesini değiştirmez.
@CapacitorPlugin(name = "TelefonSesi")
public class TelefonSesiPlugin extends Plugin {

    @PluginMethod
    public void sessizMi(PluginCall call) {
        AudioManager ses = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        JSObject sonuc = new JSObject();
        sonuc.put("sessiz", ses != null && ses.getRingerMode() != AudioManager.RINGER_MODE_NORMAL);
        call.resolve(sonuc);
    }
}
