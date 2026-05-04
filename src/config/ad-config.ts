import { ENV } from './env';

/**
 * AppLovin MAX Ad Unit Configuration.
 * Automatically switches between Test IDs and Production IDs based on build type.
 */
export const AD_CONFIG = {
  // Replace with your real AppLovin SDK Key from dashboard
  SDK_KEY: "YOUR_REAL_APPLOVIN_SDK_KEY_HERE",
  
  UNIT_IDS: {
    // These will use test IDs in debug mode and real IDs in production mode
    APP_OPEN: ENV.isProduction ? "PROD_APP_OPEN_ID" : "test_app_open",
    INTERSTITIAL: ENV.isProduction ? "PROD_INTERSTITIAL_ID" : "test_interstitial",
    REWARDED: ENV.isProduction ? "PROD_REWARDED_ID" : "test_rewarded",
    NATIVE: ENV.isProduction ? "PROD_NATIVE_ID" : "test_native",
    BANNER: ENV.isProduction ? "PROD_BANNER_ID" : "test_banner"
  },
  
  SETTINGS: {
    // Frequency capping and policy safety
    INTERSTITIAL_COOLDOWN: 5 * 60 * 1000, // 5 minutes (Google Policy safe)
    APP_OPEN_COOLDOWN: 1 * 60 * 1000,    // 1 minute
    RETRY_DELAY: 5000,
    MAX_RETRIES: 5,
    NATIVE_DENSITY: 8,                  // 1 ad every 8 items
    SPLASH_TIMEOUT: 6000                // Max wait for app open ad load
  }
};
