"use client"

import { AD_CONFIG } from '@/config/ad-config';
import { StorageService } from './storage-service';

/**
 * Centralized AdService for AppLovin MAX
 * Handles initialization, loading, and showing ads with premium bypass logic.
 */
class AdService {
  private static instance: AdService;
  private lastInterstitialTime: number = 0;
  private lastAppOpenTime: number = 0;
  private lastActionTime: number = Date.now();
  private isInitialized: boolean = false;

  private constructor() {
    this.init();
  }

  public static getInstance(): AdService {
    if (!AdService.instance) {
      AdService.instance = new AdService();
    }
    return AdService.instance;
  }

  /**
   * Initializes the Ad SDK.
   */
  public async init() {
    if (this.isInitialized) return;
    
    const isPremium = await this.checkPremium();
    if (isPremium) {
      console.log('Premium user detected. Ads disabled.');
      return;
    }

    console.log('AppLovin MAX SDK initializing...');
    // Simulated SDK Initialization
    this.isInitialized = true;
  }

  private async checkPremium(): Promise<boolean> {
    const premium = await StorageService.get('is_premium_pro');
    const expiry = await StorageService.get('rewarded_expiry');
    const isAdsRemoved = premium === true || (expiry && expiry > Date.now());
    return !!isAdsRemoved;
  }

  /**
   * Records user activity to reset the 5-minute idle timer.
   */
  public recordAction(): void {
    this.lastActionTime = Date.now();
  }

  /**
   * Logic to determine if an interstitial should be shown.
   */
  public async shouldShowInterstitial(): Promise<boolean> {
    const isPremium = await this.checkPremium();
    if (isPremium) return false;

    const now = Date.now();
    const cooldown = AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN;

    // Trigger if cooldown passed OR if idle for 5 minutes
    if (now - this.lastInterstitialTime > cooldown || now - this.lastActionTime > cooldown) {
      this.lastInterstitialTime = now;
      this.recordAction();
      return true;
    }
    return false;
  }

  /**
   * Checks if an App Open ad can be shown.
   */
  public async canShowAppOpen(): Promise<boolean> {
    const isPremium = await this.checkPremium();
    if (isPremium) return false;

    const now = Date.now();
    if (now - this.lastAppOpenTime > AD_CONFIG.SETTINGS.APP_OPEN_COOLDOWN) {
      this.lastAppOpenTime = now;
      return true;
    }
    return false;
  }

  /**
   * Simulates loading a rewarded video.
   */
  public async loadRewardedAd(): Promise<boolean> {
    const isPremium = await this.checkPremium();
    if (isPremium) return false;
    
    return new Promise((resolve) => {
      setTimeout(() => resolve(true), 1000);
    });
  }
}

export const adService = AdService.getInstance();
