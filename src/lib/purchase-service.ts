
"use client"

import { Capacitor } from '@capacitor/core';
import { logger } from '@/config/env';
import { analytics } from './analytics-service';

/**
 * Robust Purchase Service.
 * Integrates RevenueCat for subscription management with dynamic loading to prevent web build errors.
 */
export class PurchaseService {
  private static isInitialized = false;
  private static ENTITLEMENT_ID = 'status server Pro';

  public static async init(onPurchaseSuccess: (productId: string) => void) {
    if (!Capacitor.isNativePlatform() || typeof window === 'undefined' || this.isInitialized) {
      return;
    }

    try {
      // Using a dynamic string to prevent Next.js static analyzer from crawling react-native-purchases
      const packageName = 'react-native-purchases';
      const PurchasesModule = await import(packageName);
      const Purchases = PurchasesModule.default;
      const { LOG_LEVEL } = PurchasesModule;

      const androidApiKey = 'test_KAnDOnxQLajDswSlYImhYyBGRNw';
      
      await Purchases.setLogLevel(LOG_LEVEL.VERBOSE);
      await Purchases.configure({ apiKey: androidApiKey });

      // Setup Customer Info Listener
      Purchases.addCustomerInfoUpdateListener((customerInfo: any) => {
        if (customerInfo.entitlements.active[this.ENTITLEMENT_ID] !== undefined) {
          logger.info(`PurchaseService: ${this.ENTITLEMENT_ID} license active`);
          onPurchaseSuccess('premium_active');
        }
      });

      this.isInitialized = true;
      logger.info('PurchaseService: Initialization successful');
    } catch (e) {
      logger.error('PurchaseService: Failed to start', e);
    }
  }

  public static async order(productId: string) {
    if (!Capacitor.isNativePlatform()) return;
    
    try {
      analytics.logPurchaseFlow('started', { id: productId });
      
      const packageName = 'react-native-purchases';
      const PurchasesModule = await import(packageName);
      const Purchases = PurchasesModule.default;
      
      const offerings = await Purchases.getOfferings();
      if (offerings.current !== null && offerings.current.availablePackages.length > 0) {
        const pkg = offerings.current.availablePackages.find((p: any) => p.product.identifier === productId) 
                   || offerings.current.availablePackages[0];
        
        await Purchases.purchasePackage(pkg);
      }
    } catch (e: any) {
      if (!e.userCancelled) {
        analytics.logPurchaseFlow('failed', { id: productId }, e.message);
      }
    }
  }

  public static async restore() {
    if (!Capacitor.isNativePlatform()) return;
    try {
      const packageName = 'react-native-purchases';
      const PurchasesModule = await import(packageName);
      const Purchases = PurchasesModule.default;
      
      await Purchases.restorePurchases();
      analytics.logPurchaseFlow('restored', { id: 'all' });
    } catch (e) {}
  }

  public static async checkEntitlements(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return false;
    try {
      const packageName = 'react-native-purchases';
      const PurchasesModule = await import(packageName);
      const Purchases = PurchasesModule.default;
      
      const customerInfo = await Purchases.getCustomerInfo();
      return typeof customerInfo.entitlements.active[this.ENTITLEMENT_ID] !== "undefined";
    } catch (e) {
      logger.error('PurchaseService: Entitlement check failed', e);
      return false;
    }
  }
}
