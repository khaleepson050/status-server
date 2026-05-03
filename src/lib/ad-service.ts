
"use client"

import { AD_CONFIG } from '@/config/ad-config';
import { Capacitor } from '@capacitor/core';

/**
 * Mock Ad Service for Prototype
 * Handles timings, cooldowns, and simulates full-screen video ads.
 */
class AdService {
  private static instance: AdService;
  private lastInterstitialTime: number = 0;
  private lastAppOpenTime: number = 0;
  private lastActionTime: number = Date.now();
  private initialized: boolean = false;

  private constructor() {
    this.init();
  }

  public static getInstance(): AdService {
    if (!AdService.instance) {
      AdService.instance = new AdService();
    }
    return AdService.instance;
  }

  private async init() {
    if (this.initialized) return;
    console.log('Neural ad service initialized for prototype.');
    this.initialized = true;
  }

  public recordAction(): void {
    this.lastActionTime = Date.now();
  }

  public shouldShowInterstitial(): boolean {
    const now = Date.now();
    if (now - this.lastInterstitialTime > AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN) {
      this.lastInterstitialTime = now;
      this.recordAction();
      return true;
    }
    return false;
  }

  public isIntervalAdDue(): boolean {
    const now = Date.now();
    const fiveMinutes = 300000;
    // Show if 5 minutes passed since last meaningful action AND since last ad
    return (now - this.lastActionTime >= fiveMinutes) && (now - this.lastInterstitialTime >= fiveMinutes);
  }

  public async loadRewardedAd(): Promise<boolean> {
    // Simulated load time for rewarded videos
    return new Promise((resolve) => {
      setTimeout(() => resolve(true), 800);
    });
  }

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
