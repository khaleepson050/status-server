
"use client"

import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { Capacitor } from '@capacitor/core';
import { ENV, logger } from '@/config/env';

class AnalyticsService {
  private static instance: AnalyticsService;

  public static getInstance(): AnalyticsService {
    if (!AnalyticsService.instance) AnalyticsService.instance = new AnalyticsService();
    return AnalyticsService.instance;
  }

  public async logEvent(name: string, params: any = {}) {
    if (!Capacitor.isNativePlatform() || !ENV.enableAnalytics) {
      logger.log(`[Analytics]: ${name}`, params);
      return;
    }
    await FirebaseAnalytics.logEvent({ name, params }).catch(e => logger.error(e));
  }

  public logAdEvent(format: string, action: string, data: any = {}) {
    this.logEvent('ad_tracking', {
      ad_format: format,
      ad_action: action,
      revenue: data?.revenue || 0,
      network: data?.networkName || 'unknown'
    });
  }

  public logPurchase(id: string, success: boolean) {
    this.logEvent(success ? 'purchase_success' : 'purchase_failed', { product_id: id });
  }

  public logScreen(screenName: string) {
    if (Capacitor.isNativePlatform()) {
      FirebaseAnalytics.setScreenName({ screenName }).catch(() => {});
    }
    this.logEvent('screen_view', { screen_name: screenName });
  }
}

export const analytics = AnalyticsService.getInstance();
