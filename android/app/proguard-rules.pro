# Capacitor ProGuard Rules
-keep class com.getcapacitor.** { *; }
-keep  class **.R$* {
    <fields>;
}
-keep public class * extends com.getcapacitor.Plugin

# AppLovin MAX
-keep class com.applovin.** { *; }
-keep class com.google.android.gms.ads.** { *; }

# Firebase
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.measurement.** { *; }

# Google Play Billing / Fovea Purchase
-keep class com.android.billingclient.** { *; }
-keep class cc.fovea.** { *; }

# RevenueCat
-keep class com.revenuecat.** { *; }

# General optimizations
-dontwarn com.applovin.**
-dontwarn com.google.android.gms.ads.**
-dontwarn com.android.billingclient.**
-dontwarn okhttp3.**
-dontwarn retrofit2.**
