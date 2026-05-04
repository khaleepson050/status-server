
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
        logger.info('Ad Engine: SDK Initialized');
        
        this.setupAdListeners();
        this.preloadAds();
      });
    } catch (e) {
      logger.error('Ad Engine: Init failed', e);
    }
  }

  private setupAdListeners() {
    if (!window.AppLovinMAX) return;

    // Interstitial Listeners
    window.addEventListener('OnInterstitialLoadedEvent', (ad: any) => {
      analytics.logAdLoadStatus('interstitial', 'success');
    });
    window.addEventListener('OnInterstitialLoadFailedEvent', (error: any) => {
      analytics.logAdLoadStatus('interstitial', 'failed', error.message);
    });
    window.addEventListener('OnInterstitialClickedEvent', (ad: any) => {
      analytics.logAdClick('interstitial', ad.adUnitId);
    });
    window.addEventListener('OnInterstitialDisplayedEvent', (ad: any) => {
      analytics.logAdImpression({ ...ad, adFormat: 'interstitial' });
      this.lastInterstitialTime = Date.now();
    });

    // Rewarded Listeners
    window.addEventListener('OnRewardedAdLoadedEvent', () => {
      analytics.logAdLoadStatus('rewarded', 'success');
    });
    window.addEventListener('OnRewardedAdReceivedRewardEvent', (ad: any) => {
      analytics.logEvent('rewarded_completed', { ad_unit_id: ad.adUnitId });
    });
    window.addEventListener('OnRewardedAdDisplayedEvent', (ad: any) => {
      analytics.logAdImpression({ ...ad, adFormat: 'rewarded' });
    });

    // App Open Listeners
    window.addEventListener('OnAppOpenAdDisplayedEvent', (ad: any) => {
      analytics.logAdImpression({ ...ad, adFormat: 'app_open' });
      this.lastAppOpenTime = Date.now();
      analytics.logEvent('app_open_ad_shown');
    });
  }

  private preloadAds() {
    if (!this.isInitialized) return;
    window.AppLovinMAX.loadInterstitial(AD_CONFIG.UNIT_IDS.INTERSTITIAL);
    window.AppLovinMAX.loadRewardedAd(AD_CONFIG.UNIT_IDS.REWARDED);
    // window.AppLovinMAX.loadAppOpenAd(AD_CONFIG.UNIT_IDS.APP_OPEN); // If supported in your plugin version
  }

  public recordAction() {
    this.lastActionTime = Date.now();
  }

  public async canShowAppOpen(): Promise<boolean> {
    const premium = await StorageService.get('premium_status_v3');
    if (premium) return false;
    
    const now = Date.now();
    return (now - this.lastAppOpenTime > AD_CONFIG.SETTINGS.APP_OPEN_COOLDOWN);
  }

  public async shouldShowInterstitial(): Promise<boolean> {
    const premium = await StorageService.get('premium_status_v3');
    if (premium) return false;

    const now = Date.now();
    return (now - this.lastInterstitialTime > AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN);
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
}

export const adService = AdService.getInstance();
