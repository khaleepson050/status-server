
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
  private lastInterstitialTime: number = 0;
  private lastAppOpenTime: number = 0;
  private isAdShowing: boolean = false;
  private userActionCount: number = 0;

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
    if (!Capacitor.isNativePlatform() || this.isInitialized || !window.AppLovinMAX) {
      this.isInitialized = !Capacitor.isNativePlatform();
      return;
    }

    try {
      window.AppLovinMAX.initialize(AD_CONFIG.SDK_KEY, () => {
        this.isInitialized = true;
        logger.info('AdService: SDK Initialized');
        this.setupAdListeners();
        this.preloadAds();
      });
    } catch (e) {
      logger.error('AdService: Initialization error', e);
    }
  }

  private setupAdListeners() {
    if (!window.AppLovinMAX) return;

    window.addEventListener('OnInterstitialHiddenEvent', () => {
      this.isAdShowing = false;
      this.preloadAds();
    });
    window.addEventListener('OnAppOpenAdHiddenEvent', () => {
      this.isAdShowing = false;
      this.preloadAds();
    });
    window.addEventListener('OnRewardedAdHiddenEvent', () => {
      this.isAdShowing = false;
      this.preloadAds();
    });
  }

  public preloadAds() {
    if (!this.isInitialized || !window.AppLovinMAX || !Capacitor.isNativePlatform()) return;
    window.AppLovinMAX.loadInterstitial(AD_CONFIG.UNIT_IDS.INTERSTITIAL);
    window.AppLovinMAX.loadRewardedAd(AD_CONFIG.UNIT_IDS.REWARDED);
  }

  /**
   * Records a user action for ad targeting and cooldown logic.
   */
  public recordAction() {
    this.userActionCount++;
    logger.info('AdService: Action recorded. Total:', this.userActionCount);
  }

  /**
   * Checks if a rewarded ad is ready to be shown.
   */
  public async loadRewardedAd(): Promise<boolean> {
    if (!Capacitor.isNativePlatform() || !window.AppLovinMAX) return false;
    return new Promise((resolve) => {
      window.AppLovinMAX.isRewardedAdReady(AD_CONFIG.UNIT_IDS.REWARDED, (ready: boolean) => {
        if (!ready) this.preloadAds();
        resolve(ready);
      });
    });
  }

  public async triggerAppOpen(): Promise<boolean> {
    if (!Capacitor.isNativePlatform() || !window.AppLovinMAX) return false;
    const adsOff = await this.isAdsRemoved();
    if (adsOff || this.isAdShowing) return false;

    const now = Date.now();
    if (now - this.lastAppOpenTime < AD_CONFIG.SETTINGS.APP_OPEN_COOLDOWN) return false;

    // Implementation would show app open ad if ready
    return false; 
  }

  public async triggerInterstitial(force: boolean = false): Promise<boolean> {
    if (!Capacitor.isNativePlatform() || !window.AppLovinMAX) return false;
    const adsOff = await this.isAdsRemoved();
    if (adsOff || this.isAdShowing) return false;

    const now = Date.now();
    const cooldownOver = now - this.lastInterstitialTime > AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN;

    if (force || cooldownOver) {
      return new Promise((resolve) => {
        window.AppLovinMAX.isInterstitialReady(AD_CONFIG.UNIT_IDS.INTERSTITIAL, (ready: boolean) => {
          if (ready) {
            this.isAdShowing = true;
            this.lastInterstitialTime = Date.now();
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

  public async isAdsRemoved(): Promise<boolean> {
    const isPremium = await StorageService.get('premium_status_v3');
    const rewardedExpiry = await StorageService.get('ad_bypass_expiry_v3');
    return !!isPremium || (!!rewardedExpiry && rewardedExpiry > Date.now());
  }
}

export const adService = AdService.getInstance();
