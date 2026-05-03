"use client"

import { AD_CONFIG } from '@/config/ad-config';

type AdType = 'interstitial' | 'rewarded' | 'appOpen';

/**
 * Professional Ad Service for Prototype
 * Manages timings, cooldowns, and simulation of high-value video ads.
 */
class AdService {
  private static instance: AdService;
  private actionCount: number = 0;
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
   * Typically triggered on navigation or significant user actions.
   */
  public shouldShowInterstitial(force: boolean = false): boolean {
    this.actionCount++;
    if (force) return true;
    return this.actionCount % AD_CONFIG.SETTINGS.INTERSTITIAL_INTERVAL === 0;
  }

  /**
   * Simplified mock call for rewarded ads.
   * Real implementation would check if ad is loaded first.
   */
  public async loadRewardedAd(): Promise<boolean> {
    // Simulate network delay for loading high-res video ad
    return new Promise((resolve) => {
      setTimeout(() => resolve(true), 800);
    });
  }

  /**
   * Cooldown logic for App Open Ads to avoid annoying users.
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
