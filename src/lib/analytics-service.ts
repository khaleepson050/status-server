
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

  public async logAdClick(format: string, id: string) {
    this.logEvent('ad_click', { ad_format: format, ad_unit_id: id });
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

  // Alias for backward compatibility and missing method fix
  public logScreenView(screenName: string) {
    this.logScreen(screenName);
  }

  public logUserAction(action: string, value: any) {
    this.logEvent('user_action', { action, value });
  }

  public logReviewAction(status: string, rating?: number) {
    this.logEvent('review_action', { status, rating });
  }
}

export const analytics = AnalyticsService.getInstance();
