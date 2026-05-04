
"use client"

import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { Capacitor } from '@capacitor/core';
import { ENV, logger } from '@/config/env';

/**
 * Centralized Analytics Manager for Status Server.
 * Handles Ads, IAP, Reviews, and User Behavior.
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

  /**
   * Log a generic event with offline safety.
   */
  public async logEvent(name: string, params: any = {}) {
    if (!this.isNative || !ENV.enableAnalytics) {
      logger.log(`[Analytics Simulation]: ${name}`, params);
      return;
    }

    try {
      await FirebaseAnalytics.logEvent({ name, params });
    } catch (e) {
      logger.error(`Analytics failure for event ${name}:`, e);
    }
  }

  // --- AD ANALYTICS ---

  public logAdImpression(adInfo: any) {
    this.logEvent('ad_impression', {
      ad_platform: 'applovin_max',
      ad_unit_id: adInfo.adUnitId,
      ad_format: adInfo.adFormat,
      network_name: adInfo.networkName,
      revenue: adInfo.revenue,
      currency: 'USD',
      placement: adInfo.placement || 'default',
      country: adInfo.countryCode || 'unknown',
      precision: adInfo.precision || 'estimated'
    });
    
    // Track paid revenue separately for better dashboard filtering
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

  // --- IAP ANALYTICS ---

  public logPurchaseFlow(step: 'started' | 'success' | 'failed' | 'restored', product: any, error?: string) {
    const name = `purchase_${step}`;
    this.logEvent(name, {
      product_id: product?.id || 'unknown',
      price: product?.price || 0,
      currency: product?.currency || 'USD',
      error_message: error,
      store: 'google_play'
    });
  }

  // --- REVIEW & FEEDBACK ---

  public logReviewAction(step: 'prompt_shown' | 'completed' | 'failed', rating: number = 0) {
    this.logEvent(`review_${step}`, {
      star_rating: rating,
      app_version: ENV.version
    });
  }

  // --- USER BEHAVIOR ---

  public logScreenView(screenName: string) {
    if (this.isNative) {
      FirebaseAnalytics.setScreenName({ screenName }).catch(() => {});
    }
    this.logEvent('screen_view', { screen_name: screenName });
  }

  public logOnboardingComplete() {
    this.logEvent('onboarding_completed');
  }

  public logUserAction(action: string, category: string) {
    this.logEvent('button_click', { action, category });
  }
}

export const analytics = AnalyticsService.getInstance();
