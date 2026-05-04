
"use client"

import { Capacitor } from '@capacitor/core';
import { logger, ENV } from '@/config/env';
import { analytics } from './analytics-service';

/**
 * Robust Purchase Service for Status Server Pro.
 * Optimized for production with environment detection.
 */
export class PurchaseService {
  private static isInitialized = false;
  private static ENTITLEMENT_ID = 'status server Pro';

  public static async init(onPurchaseSuccess: (productId: string) => void) {
    if (!Capacitor.isNativePlatform() || typeof window === 'undefined' || this.isInitialized) {
      return;
    }

    try {
      // Use dynamic strings to hide imports from Next.js bundler
      const libName = "react-native-purchases";
      const PurchasesModule = await import(/* webpackIgnore: true */ libName);
      const Purchases = PurchasesModule.default;
      const { LOG_LEVEL } = PurchasesModule;

      // Production API key vs Test
      const apiKey = "test_KAnDOnxQLajDswSlYImhYyBGRNw"; 
      
      await Purchases.setLogLevel(ENV.isProduction ? LOG_LEVEL.INFO : LOG_LEVEL.VERBOSE);
      await Purchases.configure({ apiKey });

      Purchases.addCustomerInfoUpdateListener((customerInfo: any) => {
        if (customerInfo.entitlements.active[this.ENTITLEMENT_ID] !== undefined) {
          logger.info(`PurchaseService: Entitlement ${this.ENTITLEMENT_ID} active`);
          onPurchaseSuccess('premium_active');
        }
      });

      this.isInitialized = true;
      logger.info('PurchaseService: Initialized successfully');
    } catch (e) {
      logger.error('PurchaseService: Initialization failed', e);
    }
  }

  public static async presentPaywall(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return false;
    try {
      const uiLib = "react-native-purchases-ui";
      const uiModule = await import(/* webpackIgnore: true */ uiLib);
      const RevenueCatUI = uiModule.default;
      const { PAYWALL_RESULT } = uiModule;

      const result = await RevenueCatUI.presentPaywall();
      return result === PAYWALL_RESULT.PURCHASED || result === PAYWALL_RESULT.RESTORED;
    } catch (e) {
      logger.error('PurchaseService: Paywall error', e);
      return false;
    }
  }

  public static async checkEntitlements(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return false;
    try {
      const libName = "react-native-purchases";
      const PurchasesModule = await import(/* webpackIgnore: true */ libName);
      const Purchases = PurchasesModule.default;
      
      const customerInfo = await Purchases.getCustomerInfo();
      return !!customerInfo.entitlements.active[this.ENTITLEMENT_ID];
    } catch (e) {
      return false;
    }
  }

  public static async restore() {
    if (!Capacitor.isNativePlatform()) return;
    try {
      const libName = "react-native-purchases";
      const PurchasesModule = await import(/* webpackIgnore: true */ libName);
      const Purchases = PurchasesModule.default;
      await Purchases.restorePurchases();
    } catch (e) {}
  }
}
