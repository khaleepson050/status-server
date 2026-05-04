import { ENV } from './env';

/**
 * Production-ready AppLovin MAX Ad Unit Configuration.
 * These IDs should be replaced with your actual AppLovin MAX Unit IDs from the dashboard.
 */
export const AD_CONFIG = {
  SDK_KEY: "YOUR_APPLOVIN_SDK_KEY_HERE",
  UNIT_IDS: {
    APP_OPEN: ENV.isProduction ? "PROD_APP_OPEN_ID" : "test_app_open",
    INTERSTITIAL: ENV.isProduction ? "PROD_INTERSTITIAL_ID" : "test_interstitial",
    REWARDED: ENV.isProduction ? "PROD_REWARDED_ID" : "test_rewarded",
    NATIVE: ENV.isProduction ? "PROD_NATIVE_ID" : "test_native",
    BANNER: ENV.isProduction ? "PROD_BANNER_ID" : "test_banner"
  },
  SETTINGS: {
    INTERSTITIAL_COOLDOWN: 180000, // 3 minutes for better UX
    APP_OPEN_COOLDOWN: 30000,
    RETRY_DELAY: 5000,
    MAX_RETRIES: 3,
    ADS_ENABLED: true
  }
};
