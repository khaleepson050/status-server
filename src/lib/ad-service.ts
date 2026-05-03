
"use client"

import { AD_CONFIG } from '@/config/ad-config';
import { Capacitor } from '@capacitor/core';

/**
 * Mock Ad Service for Prototype
 * Handles timings, cooldowns, and simulates full-screen video ads.
 * Incorporates 5-minute idle logic and AppLovin MAX protocols.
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
    console.log('Neural ad service initialized for prototype with AppLovin MAX protocols.');
    this.initialized = true;
  }

  /**
   * Records a user action (Save, Back, etc.) to reset the 5-minute idle timer.
   */
  public recordAction(): void {
    this.lastActionTime = Date.now();
  }

  /**
   * Logic to check if an interstitial ad should be shown based on specific triggers.
   */
  public shouldShowInterstitial(): boolean {
    const now = Date.now();
    // Interstitial cooldown from config (e.g., 5 minutes)
    if (now - this.lastInterstitialTime > AD_CONFIG.SETTINGS.INTERSTITIAL_COOLDOWN) {
      this.lastInterstitialTime = now;
      this.recordAction(); // Reset idle timer when ad shows
      return true;
    }
    return false;
  }

  /**
   * Checks if 5 minutes have passed without any meaningful user action.
   */
  public isIntervalAdDue(): boolean {
    const now = Date.now();
    const fiveMinutes = 300000;
    // Show if 5 minutes passed since last action AND since last ad
    return (now - this.lastActionTime >= fiveMinutes) && (now - this.lastInterstitialTime >= fiveMinutes);
  }

  /**
   * Simulates loading a rewarded video ad.
   */
  public async loadRewardedAd(): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => resolve(true), 800);
    });
  }

  /**
   * Logic for App Open ads on return to app.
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
