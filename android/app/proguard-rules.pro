# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

# Uncomment this to preserve the line number information for
# debugging stack traces.
#-keepattributes SourceFile,LineNumberTable

# If you keep the line number information, uncomment this to
# hide the original source file name.
#-renamesourcefileattribute SourceFile

# Acilis cokmesi (DK Lite 1.0.1, 1.0.2; 24 Aralik 2026): bu siniflar adiyla bulunup parametresiz kurucusuyla
# kurulur. Kutuphanelerin kendi kurallari kurucuyu yazmiyor, kucultme (R8) siliyordu; WorkManager uygulama acilirken cokuyordu.
# gradle.properties'teki ayar kalksa da bu kurallar korur. Denetim: araclar/android/aab-denetimi.mjs.
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class * extends androidx.work.InputMerger { <init>(); }
