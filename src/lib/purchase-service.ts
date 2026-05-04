"use client"

import { Capacitor } from '@capacitor/core';
import { logger } from '@/config/env';

declare global {
  interface Window {
    store: any;
  }
}

/**
 * Wrapper for cc.fovea.cordova.purchase plugin.
 * Handles product registration and transaction lifecycle.
 */
export class PurchaseService {
  private static isInitialized = false;

  public static async init(onPurchaseSuccess: (productId: string) => void) {
    if (!Capacitor.isNativePlatform() || !window.store || this.isInitialized) return;

    logger.info('Initializing Purchase Service...');

    // Register products
    window.store.register({
      id: 'pro_monthly',
      type: window.store.PAID_SUBSCRIPTION,
    });

    window.store.register({
      id: 'pro_yearly',
      type: window.store.PAID_SUBSCRIPTION,
    });

    // Handle updates
    window.store.when('product').updated((p: any) => {
      logger.info('Product updated:', p.id, p.state);
    });

    // Handle approved purchases
    window.store.when('pro_monthly').approved((p: any) => {
      p.verify();
    });

    window.store.when('pro_yearly').approved((p: any) => {
      p.verify();
    });

    // Handle verified purchases
    window.store.when('pro_monthly').verified((p: any) => {
      p.finish();
      onPurchaseSuccess('pro_monthly');
    });

    window.store.when('pro_yearly').verified((p: any) => {
      p.finish();
      onPurchaseSuccess('pro_yearly');
    });

    window.store.refresh();
    this.isInitialized = true;
  }

  public static order(productId: string) {
    if (!window.store) return;
    window.store.order(productId);
  }

  public static restore() {
    if (!window.store) return;
    window.store.refresh();
  }
}
