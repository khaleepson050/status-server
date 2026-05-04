# Capacitor Proguard Rules
-keep class com.getcapacitor.** { *; }
-keep @interface com.getcapacitor.** { *; }

# AppLovin MAX
-keep class com.applovin.** { *; }
-dontwarn com.applovin.**

# Firebase
-keep class com.google.firebase.** { *; }

# Fovea Purchase
-keep class cc.fovea.** { *; }
-keep class com.android.billingclient.** { *; }

# General Proguard Optimization
-optimizationpasses 5
-allowaccessmodification
-dontpreverify
