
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

/**
 * High-performance Ad Management Service.
 * Implements strict cooldowns, background/resume handling, and App Open synchronization.
 */
class AdService {
  private static instance: AdService;
  private isInitialized: boolean = false;
  private lastInterstitialTime: number = 0;
  private lastAppOpenTime: number = 0;
  private isAdShowing: boolean = false;
  private appOpenReady: boolean = false;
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

    // Interstitial Listeners
    window.addEventListener('OnInterstitialLoadedEvent', () => analytics.logAdLoadStatus('interstitial', 'success'));
    window.addEventListener('OnInterstitialLoadFailedEvent', (e: any) => {
      analytics.logAdLoadStatus('interstitial', 'failed', e.message);
      this.retry('interstitial');
    });
    window.addEventListener('OnInterstitialHiddenEvent', () => {
      this.isAdShowing = false;
      this.preloadAds();
    });

    // App Open Listeners
    window.addEventListener('OnAppOpenAdLoadedEvent', () => {
      this.appOpenReady = true;
      analytics.logAdLoadStatus('app_open', 'success');
    });
    window.addEventListener('OnAppOpenAdLoadFailedEvent', () => {
      this.appOpenReady = false;
      this.retry('app_open');
    });
    window.addEventListener('OnAppOpenAdHiddenEvent', () => {
      this.isAdShowing = false;
      this.preloadAds();
    });

    // Rewarded Listeners
    window.addEventListener('OnRewardedAdHiddenEvent', () => {
      this.isAdShowing = false;
      this.preloadAds();
    });
    window.addEventListener('OnRewardedAdLoadedEvent', () => analytics.logAdLoadStatus('rewarded', 'success'));
    window.addEventListener('OnRewardedAdLoadFailedEvent', () => this.retry('rewarded'));
  }

  private retry(type: string) {
    setTimeout(() => this.preloadAds(), AD_CONFIG.SETTINGS.RETRY_DELAY);
  }

  public preloadAds() {
    if (!this.isInitialized || !window.AppLovinMAX || !Capacitor.isNativePlatform()) return;
    
    window.AppLovinMAX.loadInterstitial(AD_CONFIG.UNIT_IDS.INTERSTITIAL);
    window.AppLovinMAX.loadRewardedAd(AD_CONFIG.UNIT_IDS.REWARDED);
    if (window.AppLovinMAX.loadAppOpenAd) {
      window.AppLovinMAX.loadAppOpenAd(AD_CONFIG.UNIT_IDS.APP_OPEN);
    }
  }

  /**
   * Records a user action to track activity.
   */
  public recordAction() {
    this.userActionCount++;
    logger.info('AdService: Action recorded. Count:', this.userActionCount);
  }

  /**
   * Checks if a rewarded ad is available and ready to show.
   */
  public async loadRewardedAd(): Promise<boolean> {
    if (!Capacitor.isNativePlatform() || !window.AppLovinMAX) return true; // Simulator fallback

    return new Promise((resolve) => {
      window.AppLovinMAX.isRewardedAdReady(AD_CONFIG.UNIT_IDS.REWARDED, (ready: boolean) => {
        if (!ready) {
          window.AppLovinMAX.loadRewardedAd(AD_CONFIG.UNIT_IDS.REWARDED);
        }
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

    return new Promise((resolve) => {
      window.AppLovinMAX.isAppOpenAdReady(AD_CONFIG.UNIT_IDS.APP_OPEN, (ready: boolean) => {
        if (ready) {
          this.isAdShowing = true;
          this.lastAppOpenTime = Date.now();
          window.AppLovinMAX.showAppOpenAd(AD_CONFIG.UNIT_IDS.APP_OPEN);
          resolve(true);
        } else {
          resolve(false);
        }
      });
    });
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

  public async isAppOpenAvailable(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return false;
    return new Promise((resolve) => {
      window.AppLovinMAX.isAppOpenAdReady(AD_CONFIG.UNIT_IDS.APP_OPEN, (ready: boolean) => resolve(ready));
    });
  }
}

export const adService = AdService.getInstance();
