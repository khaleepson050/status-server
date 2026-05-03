"use client"

import { AD_CONFIG } from '@/config/ad-config';

/**
 * Professional Ad Service for Prototype
 * Manages timings, cooldowns, and simulation of high-value video ads.
 */
class AdService {
  private static instance: AdService;
  private lastInterstitialTime: number = 0;
  private lastAppOpenTime: number = 0;

  private constructor() {}

  public static getInstance(): AdService {
    if (!AdService.instance) {
      AdService.instance = new AdService();
    }
    return AdService.instance;
  }

  /**
   * Logic to determine if a full-screen interstitial should show.
   * Triggered on actions like Download or Back navigation.
   * Implements a 5-minute cooldown.
   */
  public shouldShowInterstitial(): boolean {
    const now = Date.now();
    if (now - this.lastInterstitialTime > AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN) {
      this.lastInterstitialTime = now;
      return true;
    }
    return false;
  }

  /**
   * Simplified mock call for rewarded ads.
   */
  public async loadRewardedAd(): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => resolve(true), 800);
    });
  }

  /**
   * Cooldown logic for App Open Ads.
   */
  public canShowAppOpen(): boolean {
    const now = Date.now();
    if (now - this.lastAppOpenTime > AD_CONFIG.SETTINGS.APP_OPEN_COOLDOWN) {
      this.lastAppOpenTime = now;
      return true;
    }
    return false;
  }
}

export const adService = AdService.getInstance();
