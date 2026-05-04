
"use client"

import { Capacitor } from '@capacitor/core';
import { logger } from '@/config/env';
import { analytics } from './analytics-service';

declare global {
  interface Window {
    store: any;
  }
}

/**
 * Robust In-App Purchase Service for Android.
 * Implements Fovea v10 lifecycle with secure verification.
 */
export class PurchaseService {
  private static isInitialized = false;

  public static async init(onPurchaseSuccess: (productId: string) => void) {
    if (!Capacitor.isNativePlatform() || typeof window === 'undefined' || !window.store || this.isInitialized) {
      return;
    }

    try {
      // Register Products
      window.store.register([
        { id: 'pro_monthly', type: window.store.PAID_SUBSCRIPTION },
        { id: 'pro_yearly', type: window.store.PAID_SUBSCRIPTION }
      ]);

      // Product State Listeners
      window.store.when('pro_monthly').approved((p: any) => p.verify());
      window.store.when('pro_yearly').approved((p: any) => p.verify());

      // Verification Logic
      window.store.when('product').verified((p: any) => {
        logger.info(`PurchaseService: Product ${p.id} verified.`);
        p.finish();
        onPurchaseSuccess(p.id);
        analytics.logPurchaseFlow('success', { id: p.id, price: p.price });
      });

      window.store.when('product').cancelled((p: any) => {
        analytics.logPurchaseFlow('failed', { id: p.id }, 'User cancelled');
      });

      window.store.error((error: any) => {
        logger.error(`PurchaseService: Global Store Error: ${error.message}`);
      });

      // Synchronize with store
      window.store.refresh();
      this.isInitialized = true;
      logger.info('PurchaseService: Initialization complete');
    } catch (e) {
      logger.error('PurchaseService: Initialization failure', e);
    }
  }

  public static order(productId: string) {
    if (!Capacitor.isNativePlatform() || !window.store) return;
    window.store.order(productId);
    analytics.logPurchaseFlow('started', { id: productId });
  }

  public static restore() {
    if (!Capacitor.isNativePlatform() || !window.store) return;
    window.store.refresh();
    analytics.logPurchaseFlow('restored', { id: 'all' });
  }
}
