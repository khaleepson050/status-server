
# Standard Capacitor rules
-keep class com.getcapacitor.** { *; }
-keep  class **.R$* {
    <fields>;
}
-keep public class * extends com.getcapacitor.CapacitorPlugin

# AppLovin MAX ProGuard Rules
-keep class com.applovin.** { *; }
-keep class com.applovin.mediation.** { *; }
-keepnames class com.applovin.mediation.MaxAdFormat
-keepnames class com.applovin.sdk.AppLovinSdk

# RevenueCat / Google Play Billing
-keep class com.revenuecat.purchases.** { *; }
-keep class com.android.billingclient.** { *; }

# Firebase
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }

# Apache Cordova
-keep class org.apache.cordova.** { *; }

# Prevent shrinking of important metadata
-keepattributes Signature, InnerClasses, AnnotationDefault, EnclosingMethod
