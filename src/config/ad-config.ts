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
    INTERSTITIAL_COOLDOWN: 300000, // Mintoci 5 (5 minutes in milliseconds)
    APP_OPEN_COOLDOWN: 30000, // Dakika 30 tsakanin nuna app open don kiyaye income
    NATIVE_DENSITY: 8, // Talla 1 a kowane contents 8
    ADS_ENABLED: true
  }
};
