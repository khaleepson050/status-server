
"use client"

import { AD_CONFIG } from '@/config/ad-config';
import { StorageService } from './storage-service';

/**
 * Centralized AdService for AppLovin MAX simulation
 * Handles initialization, loading, and strict trigger logic for full-screen ads.
 */
class AdService {
  private static instance: AdService;
  private lastInterstitialTime: number = Date.now(); // Initialize to now to prevent immediate ad on start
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
    console.log('Ad Engine: Protocols initialized. Cooldowns active.');
  }

  private async checkPremium(): Promise<boolean> {
    const premium = await StorageService.get('is_premium_pro');
    const expiry = await StorageService.get('rewarded_expiry');
    return premium === true || (expiry && expiry > Date.now());
  }

  /**
   * Resets the 5-minute idle timer. Call this on Save, Back, or Bulk actions.
   * This ensures the app knows the user is active.
   */
  public recordAction(): void {
    this.lastActionTime = Date.now();
    console.log('Ad Engine: User activity recorded. Idle timer reset.');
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
   * Returns true ONLY if enough time has passed since the last full-screen ad.
   */
  public async shouldShowInterstitial(): Promise<boolean> {
    const isPremium = await this.checkPremium();
    if (isPremium) return false;

    const now = Date.now();
    const cooldown = AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN;

    // Strict 5-minute cooldown check since LAST FULL-SCREEN AD
    if (now - this.lastInterstitialTime >= cooldown) {
      this.lastInterstitialTime = now;
      this.recordAction(); // Also reset action timer when ad shows
      return true;
    }
    
    return false;
  }

  /**
   * Specifically for the idle background listener.
   */
  public async triggerIdleInterstitial(): Promise<boolean> {
    if (this.isIntervalAdDue()) {
      const isPremium = await this.checkPremium();
      if (isPremium) return false;
      
      this.lastInterstitialTime = Date.now();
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
