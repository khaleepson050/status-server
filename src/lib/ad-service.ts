
"use client"

import { AD_CONFIG } from '@/config/ad-config';
import { StorageService } from './storage-service';

/**
 * Centralized AdService for AppLovin MAX simulation
 * Handles initialization, loading, and strict trigger logic for full-screen ads.
 */
class AdService {
  private static instance: AdService;
  // Initialize to now to prevent any interstitial for the first 5 minutes of app use
  private lastInterstitialTime: number = Date.now(); 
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
    console.log('Ad Engine: Protocols initialized. 5-minute cooldown active from start.');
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
    console.log('Ad Engine: User activity recorded. Idle timer reset.');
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
      // IMPORTANT: Update timestamp immediately to prevent rapid firing
      this.lastInterstitialTime = now;
      this.recordAction(); 
      return true;
    }
    
    return false;
  }

  /**
   * Specifically for the idle background listener.
   * Checks if user has been inactive for 5 minutes AND if no ad has shown recently.
   */
  public async triggerIdleInterstitial(): Promise<boolean> {
    const now = Date.now();
    const cooldown = AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN;
    
    const isIdle = (now - this.lastActionTime) >= cooldown;
    const isCooldownOver = (now - this.lastInterstitialTime) >= cooldown;

    if (isIdle && isCooldownOver) {
      const isPremium = await this.checkPremium();
      if (isPremium) return false;
      
      this.lastInterstitialTime = now;
      this.recordAction();
      return true;
    }
    return false;
  }

  /**
   * Logic for App Open ads with its own cooldown to prevent showing every second.
   */
  public async canShowAppOpen(): Promise<boolean> {
    const isPremium = await this.checkPremium();
    if (isPremium) return false;

    const now = Date.now();
    // Use 60 second cooldown for App Open to be less intrusive
    const appOpenCooldown = 60000; 
    
    if (now - this.lastAppOpenTime >= appOpenCooldown) {
      this.lastAppOpenTime = now;
      // Also mark as a full-screen ad to respect interstitial cooldown
      this.lastInterstitialTime = now;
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
