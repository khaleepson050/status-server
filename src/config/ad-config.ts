
import { ENV } from './env';

/**
 * AppLovin MAX Ad Unit Configuration.
 * Separate Test vs Production IDs for safety.
 */
export const AD_CONFIG = {
  // REPLACE with your real AppLovin SDK Key from Dashboard
  SDK_KEY: "YOUR_REAL_APPLOVIN_SDK_KEY_HERE",
  
  UNIT_IDS: {
    // These IDs automatically switch based on environment
    APP_OPEN: ENV.isProduction ? "PROD_APP_OPEN_ID" : "test_app_open",
    INTERSTITIAL: ENV.isProduction ? "PROD_INTERSTITIAL_ID" : "test_interstitial",
    REWARDED: ENV.isProduction ? "PROD_REWARDED_ID" : "test_rewarded",
    NATIVE: ENV.isProduction ? "PROD_NATIVE_ID" : "test_native",
    BANNER: ENV.isProduction ? "PROD_BANNER_ID" : "test_banner"
  },
  
  SETTINGS: {
    INTERSTITIAL_COOLDOWN: 5 * 60 * 1000, 
    APP_OPEN_COOLDOWN: 30 * 1000,
    RETRY_DELAY: 5000,
    MAX_RETRIES: 5,
    ADS_ENABLED: true,
    NATIVE_DENSITY: 8 
  }
};
