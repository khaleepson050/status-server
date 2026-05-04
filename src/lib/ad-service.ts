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
  private lastActionTime: number = 0;
  private isAdShowing: boolean = false;
  private appOpenLoadState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';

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
      this.isInitialized = Capacitor.isNativePlatform() ? false : true; // Mark initialized for web to bypass
      return;
    }

    try {
      window.AppLovinMAX.initialize(AD_CONFIG.SDK_KEY, (configuration: any) => {
        this.isInitialized = true;
        logger.info('Ad Engine: SDK Initialized (MAX)');
        this.setupAdListeners();
        this.preloadAds();
      });
    } catch (e) {
      logger.error('Ad Engine: Initialization failed', e);
    }
  }

  private setupAdListeners() {
    if (!window.AppLovinMAX) return;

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

    window.addEventListener('OnAppOpenAdDisplayedEvent', (ad: any) => {
      this.isAdShowing = true;
      this.lastAppOpenTime = Date.now();
      this.appOpenLoadState = 'idle';
      analytics.logAdImpression({ ...ad, adFormat: 'app_open' });
    });
    window.addEventListener('OnAppOpenAdHiddenEvent', () => {
      this.isAdShowing = false;
      this.preloadAds();
    });
    window.addEventListener('OnAppOpenAdLoadedEvent', () => {
      this.appOpenLoadState = 'ready';
    });
    window.addEventListener('OnAppOpenAdLoadFailedEvent', () => {
      this.appOpenLoadState = 'failed';
    });
  }

  private retryAd(type: 'interstitial' | 'rewarded' | 'appOpen') {
    if (!Capacitor.isNativePlatform()) return;
    setTimeout(() => {
      this.preloadAds();
    }, AD_CONFIG.SETTINGS.RETRY_DELAY);
  }

  public preloadAds() {
    if (!this.isInitialized || !window.AppLovinMAX || !Capacitor.isNativePlatform()) return;
    
    window.AppLovinMAX.loadInterstitial(AD_CONFIG.UNIT_IDS.INTERSTITIAL);
    window.AppLovinMAX.loadRewardedAd(AD_CONFIG.UNIT_IDS.REWARDED);
    if (window.AppLovinMAX.loadAppOpenAd) {
      window.AppLovinMAX.loadAppOpenAd(AD_CONFIG.UNIT_IDS.APP_OPEN);
      this.appOpenLoadState = 'loading';
    }
  }

  /**
   * Records a user action to help manage ad frequency.
   */
  public recordAction() {
    this.lastActionTime = Date.now();
  }

  public async triggerInterstitial(force: boolean = false): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return false;
    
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

  public async triggerAppOpen(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return false;

    const premium = await this.isAdsRemoved();
    if (premium || this.isAdShowing || !window.AppLovinMAX) return false;

    const now = Date.now();
    if (now - this.lastAppOpenTime < AD_CONFIG.SETTINGS.APP_OPEN_COOLDOWN) return false;

    return new Promise((resolve) => {
      if (window.AppLovinMAX.showAppOpenAd) {
        window.AppLovinMAX.isAppOpenAdReady(AD_CONFIG.UNIT_IDS.APP_OPEN, (ready: boolean) => {
          if (ready) {
            window.AppLovinMAX.showAppOpenAd(AD_CONFIG.UNIT_IDS.APP_OPEN);
            resolve(true);
          } else {
            resolve(false);
          }
        });
      } else {
        resolve(false);
      }
    });
  }

  public async loadRewardedAd(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return false;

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

  public getAppOpenState() {
    return this.appOpenLoadState;
  }

  private async isAdsRemoved(): Promise<boolean> {
    const isPremium = await StorageService.get('premium_status_v3');
    const rewardedExpiry = await StorageService.get('ad_bypass_expiry_v3');
    return !!isPremium || (!!rewardedExpiry && rewardedExpiry > Date.now());
  }
}

export const adService = AdService.getInstance();
