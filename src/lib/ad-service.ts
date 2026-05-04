"use client"

import { AD_CONFIG } from '@/config/ad-config';
import { StorageService } from './storage-service';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { Capacitor } from '@capacitor/core';

/**
 * High-Fidelity AdService for AppLovin MAX Simulation.
 * Manages ad states, cooldowns, and monetization analytics.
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
    // Set initial cooldown to prevent immediate ads on cold start
    this.lastInterstitialTime = Date.now() - (AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN / 2);
    this.isInitialized = true;
  }

  private async isAdFree(): Promise<boolean> {
    const premium = await StorageService.get('is_premium_pro');
    const expiry = await StorageService.get('rewarded_expiry');
    return premium === true || (expiry && expiry > Date.now());
  }

  public recordAction(): void {
    this.lastActionTime = Date.now();
  }

  public async shouldShowInterstitial(): Promise<boolean> {
    if (await this.isAdFree()) return false;

    const now = Date.now();
    const cooldown = AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN;

    if (now - this.lastInterstitialTime >= cooldown) {
      this.lastInterstitialTime = now;
      this.recordAction(); 
      return true;
    }
    return false;
  }

  public async triggerIdleInterstitial(): Promise<boolean> {
    if (await this.isAdFree()) return false;

    const now = Date.now();
    const cooldown = AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN;
    
    const isIdle = (now - this.lastActionTime) >= cooldown;
    const isCooldownOver = (now - this.lastInterstitialTime) >= cooldown;

    if (isIdle && isCooldownOver) {
      this.lastInterstitialTime = now;
      this.recordAction();
      return true;
    }
    return false;
  }

  public async canShowAppOpen(): Promise<boolean> {
    if (await this.isAdFree()) return false;

    const now = Date.now();
    const cooldown = AD_CONFIG.SETTINGS.APP_OPEN_COOLDOWN;
    
    if (now - this.lastAppOpenTime >= cooldown) {
      this.lastAppOpenTime = now;
      this.lastInterstitialTime = now;
      return true;
    }
    return false;
  }

  public async loadRewardedAd(): Promise<boolean> {
    if (await this.isAdFree()) return false;
    
    if (Capacitor.isNativePlatform()) {
      await FirebaseAnalytics.logEvent({
        name: 'ad_request',
        params: { ad_type: 'rewarded', provider: 'applovin_max' }
      });
    }

    // Simulate real SDK loading delay
    return new Promise((resolve) => setTimeout(() => resolve(true), 1200));
  }
}

export const adService = AdService.getInstance();
