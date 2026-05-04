# Capacitor ProGuard Rules
-keep class com.getcapacitor.** { *; }
-keep  class **.R$* {
    <fields>;
}
-keep public class * extends com.getcapacitor.BridgeActivity
-keep public class * extends com.getcapacitor.Plugin

# AppLovin MAX ProGuard Rules
-keep class com.applovin.** { *; }
-keep class com.google.android.gms.ads.** { *; }
-dontwarn com.applovin.**
-dontwarn com.google.android.gms.ads.**

# Firebase Analytics ProGuard Rules
-keep class com.google.firebase.** { *; }
-dontwarn com.google.firebase.**

# Cordova Purchase Plugin Rules
-keep class cc.fovea.** { *; }
-keep class com.android.billingclient.** { *; }
-dontwarn cc.fovea.**

# General Android Shrinkage Rules
-keepattributes Signature, InnerClasses, AnnotationDefault, EnclosingMethod
-keep class * extends java.lang.annotation.Annotation { *; }
-dontnote com.google.vending.billing.IInAppBillingService
-dontnote com.android.vending.billing.IInAppBillingService
