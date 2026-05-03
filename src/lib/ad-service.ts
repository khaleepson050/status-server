
"use client"

import { AD_CONFIG } from '@/config/ad-config';
import { StorageService } from './storage-service';

/**
 * Centralized AdService for AppLovin MAX simulation
 * Handles initialization, loading, and strict trigger logic for full-screen ads.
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

  public async init() {
    if (this.isInitialized) return;
    const isPremium = await this.checkPremium();
    if (isPremium) return;
    this.isInitialized = true;
    console.log('Ad Engine: Protocols initialized.');
  }

  private async checkPremium(): Promise<boolean> {
    const premium = await StorageService.get('is_premium_pro');
    const expiry = await StorageService.get('rewarded_expiry');
    return premium === true || (expiry && expiry > Date.now());
  }

  /**
   * Resets the 5-minute idle timer. Call this on Save, Back, or Bulk actions.
   */
  public recordAction(): void {
    this.lastActionTime = Date.now();
    console.log('Ad Engine: User action recorded. Timer reset.');
  }

  /**
   * Checks if an Interstitial is due based on the 5-minute idle rule.
   */
  public isIntervalAdDue(): boolean {
    const now = Date.now();
    return (now - this.lastActionTime) >= AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN;
  }

  /**
   * Logic for manual triggers (Save or Back).
   * Returns true if enough time has passed since the last ad.
   */
  public async shouldShowInterstitial(): Promise<boolean> {
    const isPremium = await this.checkPremium();
    if (isPremium) return false;

    const now = Date.now();
    const cooldown = AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN;

    // Show if cooldown passed since LAST AD
    if (now - this.lastInterstitialTime > cooldown) {
      this.lastInterstitialTime = now;
      this.recordAction(); // Also reset action timer when ad shows
      return true;
    }
    
    // Also show if user was IDLE for 5 minutes
    if (this.isIntervalAdDue()) {
      this.lastInterstitialTime = now;
      this.recordAction();
      return true;
    }

    return false;
  }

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

  public async loadRewardedAd(): Promise<boolean> {
    const isPremium = await this.checkPremium();
    if (isPremium) return false;
    return new Promise((resolve) => setTimeout(() => resolve(true), 800));
  }
}

export const adService = AdService.getInstance();
