"use client"

import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { Capacitor } from '@capacitor/core';
import { ENV, logger } from '@/config/env';

/**
 * Centralized Analytics Manager for Status Server.
 * handles comprehensive event logging for monetization and performance.
 */
class AnalyticsService {
  private static instance: AnalyticsService;
  private isNative: boolean = Capacitor.isNativePlatform();

  private constructor() {}

  public static getInstance(): AnalyticsService {
    if (!AnalyticsService.instance) {
      AnalyticsService.instance = new AnalyticsService();
    }
    return AnalyticsService.instance;
  }

  public async logEvent(name: string, params: any = {}) {
    if (!this.isNative || !ENV.enableAnalytics) {
      logger.log(`[Analytics Simulation]: ${name}`, params);
      return;
    }

    try {
      await FirebaseAnalytics.logEvent({ name, params });
    } catch (e) {
      logger.error(`Analytics failure: ${name}`, e);
    }
  }

  // AD METRICS
  public logAdImpression(adInfo: any) {
    this.logEvent('ad_impression', {
      ad_platform: 'applovin_max',
      ad_unit_id: adInfo.adUnitId,
      ad_format: adInfo.adFormat,
      network_name: adInfo.networkName,
      revenue: adInfo.revenue || 0,
      currency: 'USD',
      placement: adInfo.placement || 'default'
    });
    
    if (adInfo.revenue > 0) {
      this.logEvent('ad_revenue_paid', {
        value: adInfo.revenue,
        currency: 'USD',
        ad_unit_id: adInfo.adUnitId
      });
    }
  }

  public logAdClick(type: string, unitId: string) {
    this.logEvent('ad_clicked', { ad_format: type, ad_unit_id: unitId });
  }

  public logAdLoadStatus(type: string, status: 'success' | 'failed', error?: string) {
    const eventName = status === 'success' ? 'ad_loaded' : 'ad_load_failed';
    this.logEvent(eventName, { ad_format: type, error_message: error });
  }

  // IAP METRICS
  public logPurchaseFlow(step: 'started' | 'success' | 'failed' | 'restored', product: any, error?: string) {
    this.logEvent(`purchase_${step}`, {
      product_id: product?.id || 'unknown',
      price: product?.price || 0,
      error_message: error,
      store: 'google_play'
    });
  }

  // USER ENGAGEMENT
  public logScreenView(screenName: string) {
    if (this.isNative) {
      FirebaseAnalytics.setScreenName({ screenName }).catch(() => {});
    }
    this.logEvent('screen_view', { screen_name: screenName });
  }

  public logUserAction(action: string, category: string) {
    this.logEvent('user_interaction', { action, category });
  }
}

export const analytics = AnalyticsService.getInstance();
