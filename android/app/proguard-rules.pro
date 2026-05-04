# Capacitor ProGuard Rules
-keep class com.getcapacitor.** { *; }
-keep  class **.R$* {
    <fields>;
}
-keepnames class com.getcapacitor.android.R

# AppLovin MAX ProGuard Rules
-keep class com.applovin.** { *; }
-keep class com.applovin.mediation.** { *; }
-keep class com.applovin.sdk.** { *; }

# RevenueCat / Purchases ProGuard Rules
-keep class com.revenuecat.purchases.** { *; }

# Firebase / GMS Rules
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }

# General optimizations
-dontwarn okio.**
-dontwarn javax.annotation.**
-dontwarn org.checkerframework.**
-ignorewarnings
-keepattributes Signature, *Annotation*, InnerClasses, EnclosingMethod
