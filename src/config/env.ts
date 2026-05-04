import { Capacitor } from '@capacitor/core';

/**
 * Environment Configuration Engine
 * Manages Debug vs Release behavior for high-fidelity production.
 */
export const IS_PRODUCTION = process.env.NODE_ENV === 'production';
export const IS_NATIVE = Capacitor.isNativePlatform();

export const ENV = {
  isProduction: IS_PRODUCTION,
  isNative: IS_NATIVE,
  
  // Debug settings
  debugLogging: !IS_PRODUCTION,
  useTestAds: !IS_PRODUCTION,
  bypassUpdateCheck: !IS_PRODUCTION,
  
  // Release settings
  enableAnalytics: IS_PRODUCTION,
  mandatoryUpdates: IS_PRODUCTION,
  
  // Build Metadata
  version: '2.5.0-beta',
  appId: 'com.qhaleelahmad.statusserver'
};

export const logger = {
  log: (...args: any[]) => {
    if (ENV.debugLogging) console.log('[DEBUG LOG]:', ...args);
  },
  error: (...args: any[]) => {
    if (ENV.debugLogging) console.error('[DEBUG ERROR]:', ...args);
  },
  info: (...args: any[]) => {
    if (ENV.debugLogging) console.info('[DEBUG INFO]:', ...args);
  }
};
