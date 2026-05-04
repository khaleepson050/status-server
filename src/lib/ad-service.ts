"use client"

import { AD_CONFIG } from '@/config/ad-config';
import { ENV, logger } from '@/config/env';
import { StorageService } from './storage-service';
import { analytics } from './analytics-service';
import { Capacitor } from '@capacitor/core';

declare global {
  interface Window {
    AppLovinMAX: any;
  }
}

class AdService {
  private static instance: AdService;
  private isInitialized: boolean = false;
  private lastActionTime: number = Date.now();
  private lastInterstitialTime: number = 0;
  private lastAppOpenTime: number = 0;
  private isAdShowing: boolean = false;

  private constructor() {
    if (typeof window !== 'undefined' && Capacitor.isNativePlatform()) {
      this.init();
    }
  }

  public static getInstance(): AdService {
    if (!AdService.instance) {
      AdService.instance = new AdService();
    }
    return AdService.instance;
  }

  public async init() {
    if (this.isInitialized || !window.AppLovinMAX) return;

    try {
      window.AppLovinMAX.initialize(AD_CONFIG.SDK_KEY, (configuration: any) => {
        this.isInitialized = true;
        logger.info('Ad Engine: SDK Initialized and Ready.');
        
        this.setupAdListeners();
        this.preloadAds();
      });
    } catch (e) {
      logger.error('Ad Engine: Initialization failed', e);
    }
  }

  private setupAdListeners() {
    if (!window.AppLovinMAX) return;

    // Interstitial Listeners
    window.addEventListener('OnInterstitialLoadedEvent', () => {
      analytics.logAdLoadStatus('interstitial', 'success');
    });
    window.addEventListener('OnInterstitialLoadFailedEvent', (error: any) => {
      analytics.logAdLoadStatus('interstitial', 'failed', error.message);
      this.retryAd('interstitial');
    });
    window.addEventListener('OnInterstitialDisplayedEvent', (ad: any) => {
      this.isAdShowing = true;
      this.lastInterstitialTime = Date.now();
      analytics.logAdImpression({ ...ad, adFormat: 'interstitial' });
    });
    window.addEventListener('OnInterstitialHiddenEvent', () => {
      this.isAdShowing = false;
      this.preloadAds();
    });

    // Rewarded Listeners
    window.addEventListener('OnRewardedAdLoadedEvent', () => {
      analytics.logAdLoadStatus('rewarded', 'success');
    });
    window.addEventListener('OnRewardedAdReceivedRewardEvent', (ad: any) => {
      analytics.logEvent('rewarded_completed', { ad_unit_id: ad.adUnitId });
    });
    window.addEventListener('OnRewardedAdHiddenEvent', () => {
      this.isAdShowing = false;
      this.preloadAds();
    });

    // App Open Listeners
    window.addEventListener('OnAppOpenAdDisplayedEvent', (ad: any) => {
      this.isAdShowing = true;
      this.lastAppOpenTime = Date.now();
      analytics.logAdImpression({ ...ad, adFormat: 'app_open' });
    });
    window.addEventListener('OnAppOpenAdHiddenEvent', () => {
      this.isAdShowing = false;
      this.preloadAds();
    });
  }

  private retryAd(type: 'interstitial' | 'rewarded' | 'appOpen') {
    setTimeout(() => {
      this.preloadAds();
    }, AD_CONFIG.SETTINGS.RETRY_DELAY);
  }

  public preloadAds() {
    if (!this.isInitialized || !window.AppLovinMAX) return;
    
    window.AppLovinMAX.loadInterstitial(AD_CONFIG.UNIT_IDS.INTERSTITIAL);
    window.AppLovinMAX.loadRewardedAd(AD_CONFIG.UNIT_IDS.REWARDED);
  }

  public recordAction() {
    this.lastActionTime = Date.now();
  }

  /**
   * Policy compliant Interstitial trigger.
   * Checks for premium status and 5-minute cooldown.
   * @param force - If true, bypasses the 5-minute cooldown (used for bulk actions).
   */
  public async triggerInterstitial(force: boolean = false): Promise<boolean> {
    const premium = await this.isAdsRemoved();
    if (premium || this.isAdShowing || !window.AppLovinMAX) return false;

    const now = Date.now();
    const isCooldownOver = now - this.lastInterstitialTime > AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN;

    if (force || isCooldownOver) {
      return new Promise((resolve) => {
        window.AppLovinMAX.isInterstitialReady(AD_CONFIG.UNIT_IDS.INTERSTITIAL, (ready: boolean) => {
          if (ready) {
            window.AppLovinMAX.showInterstitial(AD_CONFIG.UNIT_IDS.INTERSTITIAL);
            resolve(true);
          } else {
            this.preloadAds();
            resolve(false);
          }
        });
      });
    }
    return false;
  }

  /**
   * Safe App Open Ad trigger for Splash and App Resume.
   */
  public async triggerAppOpen(): Promise<boolean> {
    const premium = await this.isAdsRemoved();
    if (premium || this.isAdShowing || !window.AppLovinMAX) return false;

    const now = Date.now();
    if (now - this.lastAppOpenTime < AD_CONFIG.SETTINGS.APP_OPEN_COOLDOWN) return false;

    return new Promise((resolve) => {
      // In Capacitor MAX plugin, App Open is often handled via Interstitial ID or specific App Open ID
      window.AppLovinMAX.isInterstitialReady(AD_CONFIG.UNIT_IDS.APP_OPEN, (ready: boolean) => {
        if (ready) {
          window.AppLovinMAX.showInterstitial(AD_CONFIG.UNIT_IDS.APP_OPEN);
          resolve(true);
        } else {
          resolve(false);
        }
      });
    });
  }

  public async loadRewardedAd(): Promise<boolean> {
    return new Promise((resolve) => {
      if (!window.AppLovinMAX) return resolve(false);
      window.AppLovinMAX.isRewardedAdReady(AD_CONFIG.UNIT_IDS.REWARDED, (ready: boolean) => {
        if (ready) resolve(true);
        else {
          window.AppLovinMAX.loadRewardedAd(AD_CONFIG.UNIT_IDS.REWARDED);
          resolve(false);
        }
      });
    });
  }

  private async isAdsRemoved(): Promise<boolean> {
    const isPremium = await StorageService.get('premium_status_v3');
    const rewardedExpiry = await StorageService.get('ad_bypass_expiry_v3');
    return !!isPremium || (!!rewardedExpiry && rewardedExpiry > Date.now());
  }
}

export const adService = AdService.getInstance();
