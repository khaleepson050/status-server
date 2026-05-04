
"use client"

import { AD_CONFIG } from '@/config/ad-config';
import { logger, ENV } from '@/config/env';
import { analytics } from './analytics-service';
import { Capacitor } from '@capacitor/core';

declare global {
  interface Window {
    AppLovinMAX: any;
  }
}

/**
 * Centralized Ad Management Service for Status Server Pro.
 * Handles App Open, Interstitial, Rewarded, and Native ads with frequency capping.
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
        this.setupAdListeners();
        this.preloadAds();
        logger.info('AdService: AppLovin MAX Initialized successfully');
      });
    } catch (e) {
      logger.error('AdService: Initialization error', e);
    }
  }

  private setupAdListeners() {
    if (!window.AppLovinMAX) return;

    const events = [
      { name: 'OnInterstitialDisplayedEvent', format: 'interstitial', action: 'displayed' },
      { name: 'OnInterstitialHiddenEvent', format: 'interstitial', action: 'hidden' },
      { name: 'OnInterstitialAdFailedToDisplayEvent', format: 'interstitial', action: 'failed' },
      { name: 'OnAppOpenAdDisplayedEvent', format: 'app_open', action: 'displayed' },
      { name: 'OnAppOpenAdHiddenEvent', format: 'app_open', action: 'hidden' },
      { name: 'OnRewardedAdDisplayedEvent', format: 'rewarded', action: 'displayed' },
      { name: 'OnRewardedAdHiddenEvent', format: 'rewarded', action: 'hidden' },
      { name: 'OnRewardedAdReceivedRewardEvent', format: 'rewarded', action: 'rewarded' }
    ];

    events.forEach(event => {
      window.addEventListener(event.name, (e: any) => {
        if (event.action === 'displayed') this.isAdShowing = true;
        if (event.action === 'hidden' || event.action === 'failed') {
          this.isAdShowing = false;
          this.preloadAds(); // Reload next ad
        }
        analytics.logAdEvent(event.format, event.action, e);
      });
    });
  }

  public preloadAds() {
    if (!this.isInitialized || !window.AppLovinMAX) return;
    window.AppLovinMAX.loadInterstitial(AD_CONFIG.UNIT_IDS.INTERSTITIAL);
    window.AppLovinMAX.loadRewardedAd(AD_CONFIG.UNIT_IDS.REWARDED);
    window.AppLovinMAX.loadAppOpenAd(AD_CONFIG.UNIT_IDS.APP_OPEN);
  }

  public async triggerAppOpen(): Promise<boolean> {
    if (!this.canShowAds()) return false;
    
    const now = Date.now();
    if (now - this.lastAppOpenTime < AD_CONFIG.SETTINGS.APP_OPEN_COOLDOWN) return false;

    return new Promise((resolve) => {
      if (!window.AppLovinMAX) return resolve(false);
      window.AppLovinMAX.isAppOpenAdReady(AD_CONFIG.UNIT_IDS.APP_OPEN, (ready: boolean) => {
        if (ready) {
          this.lastAppOpenTime = Date.now();
          window.AppLovinMAX.showAppOpenAd(AD_CONFIG.UNIT_IDS.APP_OPEN);
          resolve(true);
        } else {
          window.AppLovinMAX.loadAppOpenAd(AD_CONFIG.UNIT_IDS.APP_OPEN);
          resolve(false);
        }
      });
    });
  }

  public async triggerInterstitial(force: boolean = false): Promise<boolean> {
    if (!this.canShowAds()) return false;
    
    const now = Date.now();
    const cooldownOver = now - this.lastInterstitialTime > AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN;

    if (force || cooldownOver) {
      return new Promise((resolve) => {
        if (!window.AppLovinMAX) return resolve(false);
        window.AppLovinMAX.isInterstitialReady(AD_CONFIG.UNIT_IDS.INTERSTITIAL, (ready: boolean) => {
          if (ready) {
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

  public async loadRewardedAd(): Promise<boolean> {
    if (!Capacitor.isNativePlatform() || !window.AppLovinMAX) return true; 
    return new Promise((resolve) => {
      window.AppLovinMAX.isRewardedAdReady(AD_CONFIG.UNIT_IDS.REWARDED, (ready: boolean) => {
        if (!ready) window.AppLovinMAX.loadRewardedAd(AD_CONFIG.UNIT_IDS.REWARDED);
        resolve(ready);
      });
    });
  }

  public showRewardedAd() {
    if (window.AppLovinMAX) {
      window.AppLovinMAX.showRewardedAd(AD_CONFIG.UNIT_IDS.REWARDED);
    }
  }

  public recordAction() {
    this.actionCount++;
    // Show interstitial every X actions (policy-safe density)
    if (this.actionCount >= 3) {
      this.triggerInterstitial();
      this.actionCount = 0;
    }
  }

  private canShowAds(): boolean {
    if (this.isAdShowing || !Capacitor.isNativePlatform() || !window.AppLovinMAX) return false;
    // Note: Premium check should be handled at the calling layer for better UX
    return true;
  }
}

export const adService = AdService.getInstance();
