import { ENV } from './env';

/**
 * AppLovin MAX Ad Unit Configuration
 * Automatically switches between Test IDs and Real IDs based on environment.
 */
export const AD_CONFIG = {
  PROVIDERS: {
    APPLOVIN_MAX: true,
  },
  UNIT_IDS: {
    // These are placeholders. Replace with real AppLovin IDs for Production.
    APP_OPEN: ENV.useTestAds ? "test_app_open_unit" : "app_open_unit_real_123",
    INTERSTITIAL: ENV.useTestAds ? "test_interstitial_unit" : "interstitial_unit_real_456",
    REWARDED: ENV.useTestAds ? "test_rewarded_unit" : "rewarded_unit_real_789",
    NATIVE: ENV.useTestAds ? "test_native_unit" : "native_unit_real_012",
    BANNER: ENV.useTestAds ? "test_banner_unit" : "banner_unit_real_345"
  },
  SETTINGS: {
    INTERSTITIAL_COOLDOWN: 300000, // 5 minutes
    APP_OPEN_COOLDOWN: 30000, 
    NATIVE_DENSITY: 8,
    ADS_ENABLED: true
  }
};
