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
  private isInitialized: boolean = false;
  private lastActionTime: number = Date.now();
  private lastInterstitialTime: number = 0;
  private lastAppOpenTime: number = 0;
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
        logger.info('Ad Engine: SDK Initialized', configuration);
        
        if (ENV.useTestAds) {
          window.AppLovinMAX.setVerboseLogging(true);
        }
        
        this.preloadAds();
      });
    } catch (e) {
      logger.error('Ad Engine: Init failed', e);
    }
  }

  private preloadAds() {
    if (!this.isInitialized) return;
    this.loadInterstitial();
    this.loadRewarded();
    this.loadAppOpen();
  }

  public loadInterstitial() {
    window.AppLovinMAX.loadInterstitial(AD_CONFIG.UNIT_IDS.INTERSTITIAL);
  }

  public loadRewarded() {
    window.AppLovinMAX.loadRewardedAd(AD_CONFIG.UNIT_IDS.REWARDED);
  }

  public loadAppOpen() {
    window.AppLovinMAX.loadAppOpenAd(AD_CONFIG.UNIT_IDS.APP_OPEN);
  }

  public async isAdFree(): Promise<boolean> {
    const premium = await StorageService.get('premium_status_v3');
    const expiry = await StorageService.get('ad_bypass_expiry_v3');
    return premium === true || (expiry && expiry > Date.now());
  }

  public recordAction() {
    this.lastActionTime = Date.now();
  }

  public async canShowAppOpen(): Promise<boolean> {
    const isFree = await this.isAdFree();
    if (isFree) return false;
    
    const now = Date.now();
    if (now - this.lastAppOpenTime < AD_CONFIG.SETTINGS.APP_OPEN_COOLDOWN) return false;
    return true;
  }

  public async triggerIdleInterstitial(): Promise<boolean> {
    const isFree = await this.isAdFree();
    if (isFree) return false;

    const idleTime = Date.now() - this.lastActionTime;
    const cooldownTime = Date.now() - this.lastInterstitialTime;

    // Trigger if user has been idle for 5 minutes and cooldown passed
    if (idleTime > 300000 && cooldownTime > AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN) {
      return this.shouldShowInterstitial();
    }
    return false;
  }

  public async shouldShowInterstitial(): Promise<boolean> {
    const isFree = await this.isAdFree();
    if (isFree) return false;

    const now = Date.now();
    if (now - this.lastInterstitialTime < AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN) return false;

    return true;
  }

  public async loadRewardedAd(): Promise<boolean> {
    return new Promise((resolve) => {
      window.AppLovinMAX.isRewardedAdReady(AD_CONFIG.UNIT_IDS.REWARDED, (ready: boolean) => {
        if (ready) resolve(true);
        else {
          this.loadRewarded();
          resolve(false);
        }
      });
    });
  }
}

export const adService = AdService.getInstance();
