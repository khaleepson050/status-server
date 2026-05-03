/**
 * AppLovin MAX Ad Unit Configuration
 * Replace these IDs with your actual IDs from the AppLovin Dashboard.
 */
export const AD_CONFIG = {
  PROVIDERS: {
    APPLOVIN_MAX: true,
  },
  UNIT_IDS: {
    APP_OPEN: "app_open_unit_123",
    INTERSTITIAL: "interstitial_unit_456",
    REWARDED: "rewarded_unit_789",
    NATIVE: "native_unit_012",
    BANNER: "banner_unit_345"
  },
  SETTINGS: {
    INTERSTITIAL_COOLDOWN: 300000, // 5 minutes in milliseconds
    APP_OPEN_COOLDOWN: 30000, // 30 seconds cooldown between app open shows
    NATIVE_DENSITY: 8, // Show 1 native ad every 8 items
    ADS_ENABLED: true
  }
};
