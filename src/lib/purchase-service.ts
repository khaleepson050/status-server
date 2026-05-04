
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

  public static async init(onPurchaseSuccess: (productId: string) => void) {
    if (!Capacitor.isNativePlatform() || typeof window === 'undefined' || this.isInitialized) {
      return;
    }

    try {
      // Use dynamic import to prevent Next.js from parsing react-native-purchases on the web
      const PurchasesModule = await import('react-native-purchases');
      const Purchases = PurchasesModule.default;
      const { LOG_LEVEL } = PurchasesModule;

      const androidApiKey = 'test_KAnDOnxQLajDswSlYImhYyBGRNw';
      
      Purchases.setLogLevel(LOG_LEVEL.VERBOSE);
      await Purchases.configure({ apiKey: androidApiKey });

      // Setup Customer Info Listener
      Purchases.addCustomerInfoUpdateListener((customerInfo) => {
        if (customerInfo.entitlements.active['pro'] !== undefined) {
          logger.info('PurchaseService: Pro license active');
          onPurchaseSuccess('premium');
        }
      });

      // Optional: Legacy Store Support
      if (window.store) {
        window.store.register([
          { id: 'pro_monthly', type: window.store.PAID_SUBSCRIPTION },
          { id: 'pro_yearly', type: window.store.PAID_SUBSCRIPTION }
        ]);

        window.store.when('product').verified((p: any) => {
          p.finish();
          onPurchaseSuccess(p.id);
        });

        window.store.refresh();
      }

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
      
      const PurchasesModule = await import('react-native-purchases');
      const Purchases = PurchasesModule.default;
      
      const offerings = await Purchases.getOfferings();
      if (offerings.current !== null && offerings.current.availablePackages.length > 0) {
        const pkg = offerings.current.availablePackages[0];
        await Purchases.purchasePackage(pkg);
      } else if (window.store) {
        window.store.order(productId);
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
      const PurchasesModule = await import('react-native-purchases');
      const Purchases = PurchasesModule.default;
      
      await Purchases.restorePurchases();
      if (window.store) window.store.refresh();
      analytics.logPurchaseFlow('restored', { id: 'all' });
    } catch (e) {}
  }

  public static async checkEntitlements(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return false;
    try {
      const PurchasesModule = await import('react-native-purchases');
      const Purchases = PurchasesModule.default;
      
      const customerInfo = await Purchases.getCustomerInfo();
      return customerInfo.entitlements.active['pro'] !== undefined;
    } catch (e) {
      return false;
    }
  }
}
