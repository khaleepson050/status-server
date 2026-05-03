/**
 * Applovin MAX Ad Unit Configuration
 * Replace these IDs with your actual IDs from the Applovin Dashboard.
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
    INTERSTITIAL_INTERVAL: 2, // An rage shi zuwa 2 domin tallan ya rika fitowa sosai (High revenue)
    APP_OPEN_COOLDOWN: 120000, // Mintoci 2 tsakanin app open ads don kiyaye income
    ADS_ENABLED: true
  }
};
