"use client"

import { Capacitor } from '@capacitor/core';
import { logger } from '@/config/env';
import { analytics } from './analytics-service';

declare global {
  interface Window {
    store: any;
  }
}

export class PurchaseService {
  private static isInitialized = false;

  public static async init(onPurchaseSuccess: (productId: string) => void) {
    if (!Capacitor.isNativePlatform() || typeof window === 'undefined' || !window.store || this.isInitialized) {
      return;
    }

    logger.info('IAP Engine: Initializing Purchase protocols...');

    try {
      window.store.register({ id: 'pro_monthly', type: window.store.PAID_SUBSCRIPTION });
      window.store.register({ id: 'pro_yearly', type: window.store.PAID_SUBSCRIPTION });

      window.store.when('pro_monthly').approved((p: any) => {
        analytics.logPurchaseFlow('started', { id: p.id, price: p.price });
        p.verify();
      });

      window.store.when('pro_yearly').approved((p: any) => {
        analytics.logPurchaseFlow('started', { id: p.id, price: p.price });
        p.verify();
      });

      window.store.when('product').verified((p: any) => {
        logger.info('IAP: License verified!');
        analytics.logPurchaseFlow('success', { id: p.id, price: p.price });
        p.finish();
        onPurchaseSuccess(p.id);
      });

      window.store.error((error: any) => {
        logger.error(`IAP Engine Error: ${error.message}`);
        analytics.logPurchaseFlow('failed', null, error.message);
      });

      window.store.refresh();
      this.isInitialized = true;
    } catch (e) {
      logger.error('IAP Engine: Failed to init store', e);
    }
  }

  public static order(productId: string) {
    if (!Capacitor.isNativePlatform() || !window.store) return;
    analytics.logEvent('purchase_initiate', { product_id: productId });
    window.store.order(productId);
  }

  public static restore() {
    if (!Capacitor.isNativePlatform() || !window.store) return;
    analytics.logPurchaseFlow('restored', { id: 'all' });
    window.store.refresh();
  }
}
