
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
 * Advanced Ad Service for Status Server.
 * Manages preloading, cooldowns, and high-fidelity ad delivery.
 */
class AdService {
  private static instance: AdService;
  private isInitialized: boolean = false;
  private lastInterstitialTime: number = 0;
  private lastAppOpenTime: number = 0;
  private isAdShowing: boolean = false;
  private actionCount: number = 0;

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
      window.AppLovinMAX.initialize(AD_CONFIG.SDK_KEY, (configuration: any) => {
        this.isInitialized = true;
        logger.info('AdService: SDK Initialized', configuration);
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
    window.addEventListener('OnInterstitialHiddenEvent', () => {
      this.isAdShowing = false;
      this.preloadAds();
      analytics.logEvent('ad_closed', { format: 'interstitial' });
    });

    window.addEventListener('OnInterstitialLoadFailedEvent', (e: any) => {
      logger.error('AdService: Interstitial load failed', e);
      setTimeout(() => this.preloadAds(), AD_CONFIG.SETTINGS.RETRY_DELAY);
    });

    // Rewarded Listeners
    window.addEventListener('OnRewardedAdHiddenEvent', () => {
      this.isAdShowing = false;
      this.preloadAds();
    });

    window.addEventListener('OnRewardedAdReceivedRewardEvent', (e: any) => {
      analytics.logEvent('ad_reward_granted', { amount: e.rewardAmount });
    });

    // App Open Listeners
    window.addEventListener('OnAppOpenAdHiddenEvent', () => {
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
   * Records a user action to track when to show an interstitial.
   */
  public recordAction() {
    this.actionCount++;
    logger.info('AdService: Action recorded. Count:', this.actionCount);
    
    // Auto-trigger if threshold met
    if (this.actionCount >= AD_CONFIG.SETTINGS.INTERSTITIAL_ACTION_THRESHOLD) {
      this.triggerInterstitial();
      this.actionCount = 0;
    }
  }

  /**
   * Checks if rewarded ad is ready for the premium bypass.
   */
  public async loadRewardedAd(): Promise<boolean> {
    if (!Capacitor.isNativePlatform() || !window.AppLovinMAX) return false;
    
    return new Promise((resolve) => {
      window.AppLovinMAX.isRewardedAdReady(AD_CONFIG.UNIT_IDS.REWARDED, (ready: boolean) => {
        if (!ready) {
          window.AppLovinMAX.loadRewardedAd(AD_CONFIG.UNIT_IDS.REWARDED);
        }
        resolve(ready);
      });
    });
  }

  /**
   * Triggers an App Open ad on resume/launch.
   */
  public async triggerAppOpen(): Promise<boolean> {
    if (!Capacitor.isNativePlatform() || !window.AppLovinMAX) return false;
    
    const adsRemoved = await this.isAdsRemoved();
    if (adsRemoved || this.isAdShowing) return false;

    const now = Date.now();
    if (now - this.lastAppOpenTime < AD_CONFIG.SETTINGS.APP_OPEN_COOLDOWN) return false;

    return new Promise((resolve) => {
      window.AppLovinMAX.isAppOpenAdReady(AD_CONFIG.UNIT_IDS.APP_OPEN, (ready: boolean) => {
        if (ready) {
          this.isAdShowing = true;
          this.lastAppOpenTime = Date.now();
          window.AppLovinMAX.showAppOpenAd(AD_CONFIG.UNIT_IDS.APP_OPEN);
          analytics.logEvent('ad_shown', { format: 'app_open' });
          resolve(true);
        } else {
          window.AppLovinMAX.loadAppOpenAd(AD_CONFIG.UNIT_IDS.APP_OPEN);
          resolve(false);
        }
      });
    });
  }

  /**
   * Triggers an Interstitial ad based on cooldown or force flag.
   */
  public async triggerInterstitial(force: boolean = false): Promise<boolean> {
    if (!Capacitor.isNativePlatform() || !window.AppLovinMAX) return false;
    
    const adsRemoved = await this.isAdsRemoved();
    if (adsRemoved || this.isAdShowing) return false;

    const now = Date.now();
    const cooldownOver = now - this.lastInterstitialTime > AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN;

    if (force || cooldownOver) {
      return new Promise((resolve) => {
        window.AppLovinMAX.isInterstitialReady(AD_CONFIG.UNIT_IDS.INTERSTITIAL, (ready: boolean) => {
          if (ready) {
            this.isAdShowing = true;
            this.lastInterstitialTime = Date.now();
            window.AppLovinMAX.showInterstitial(AD_CONFIG.UNIT_IDS.INTERSTITIAL);
            analytics.logEvent('ad_shown', { format: 'interstitial' });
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
   * Utility to check if user has bypassed ads (Premium or Reward).
   */
  public async isAdsRemoved(): Promise<boolean> {
    const isPremium = await StorageService.get('premium_status_v3');
    const rewardedExpiry = await StorageService.get('ad_bypass_expiry_v3');
    return !!isPremium || (!!rewardedExpiry && rewardedExpiry > Date.now());
  }
}

export const adService = AdService.getInstance();
