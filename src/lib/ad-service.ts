"use client"

import { AD_CONFIG } from '@/config/ad-config';
import { ENV, logger } from '@/config/env';
import { StorageService } from './storage-service';
import { Capacitor } from '@capacitor/core';

declare global {
  interface Window {
    AppLovinMAX: any;
  }
}

class AdService {
  private static instance: AdService;
  private lastInterstitialTime: number = 0;
  private lastAppOpenTime: number = 0;
  private isInitialized: boolean = false;
  private retryCounts: Record<string, number> = {};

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
        logger.info('AppLovin MAX SDK Initialized', configuration);
        this.preloadAds();
      });
    } catch (e) {
      logger.error('Failed to initialize AppLovin MAX', e);
    }
  }

  private preloadAds() {
    this.loadInterstitial();
    this.loadRewarded();
  }

  public loadInterstitial() {
    if (!this.isInitialized) return;
    window.AppLovinMAX.loadInterstitial(AD_CONFIG.UNIT_IDS.INTERSTITIAL);
  }

  public loadRewarded() {
    if (!this.isInitialized) return;
    window.AppLovinMAX.loadRewardedAd(AD_CONFIG.UNIT_IDS.REWARDED);
  }

  public async showInterstitial(): Promise<boolean> {
    const isPremium = await this.isAdFree();
    if (isPremium || !this.isInitialized) return false;

    const now = Date.now();
    if (now - this.lastInterstitialTime < AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN) return false;

    return new Promise((resolve) => {
      window.AppLovinMAX.isInterstitialReady(AD_CONFIG.UNIT_IDS.INTERSTITIAL, (ready: boolean) => {
        if (ready) {
          window.AppLovinMAX.showInterstitial(AD_CONFIG.UNIT_IDS.INTERSTITIAL);
          this.lastInterstitialTime = Date.now();
          resolve(true);
        } else {
          this.loadInterstitial();
          resolve(false);
        }
      });
    });
  }

  public async showRewarded(onReward: () => void): Promise<boolean> {
    if (!this.isInitialized) return false;

    return new Promise((resolve) => {
      window.AppLovinMAX.isRewardedAdReady(AD_CONFIG.UNIT_IDS.REWARDED, (ready: boolean) => {
        if (ready) {
          // Set listener for reward
          window.addEventListener('OnRewardedAdReceivedRewardEvent', () => {
             onReward();
          }, { once: true });

          window.AppLovinMAX.showRewardedAd(AD_CONFIG.UNIT_IDS.REWARDED);
          resolve(true);
        } else {
          this.loadRewarded();
          resolve(false);
        }
      });
    });
  }

  private async isAdFree(): Promise<boolean> {
    const premium = await StorageService.get('premium_status_v3');
    const expiry = await StorageService.get('ad_bypass_expiry_v3');
    return premium === true || (expiry && expiry > Date.now());
  }
}

export const adService = AdService.getInstance();
