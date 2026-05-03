"use client"

import { AD_CONFIG } from '@/config/ad-config';

type AdType = 'interstitial' | 'rewarded' | 'appOpen';

/**
 * Simulated Ad Service for Prototype
 * Handles the logic of when to show ads and managing their states.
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
   * Triggers an interstitial ad based on frequency logic
   */
  public async showInterstitial(onDismiss: () => void, force: boolean = false) {
    this.actionCount++;
    
    const shouldShow = force || (this.actionCount % AD_CONFIG.SETTINGS.INTERSTITIAL_INTERVAL === 0);
    
    if (shouldShow) {
      // In a real app, this calls SDK: AppLovinMAX.showInterstitial(ID)
      console.log(`[AdService] Showing Interstitial: ${AD_CONFIG.UNIT_IDS.INTERSTITIAL}`);
      // Simulate ad loading and showing
      setTimeout(onDismiss, 2000); 
      return true;
    }
    
    onDismiss();
    return false;
  }

  /**
   * Triggers a rewarded ad
   */
  public async showRewarded(onReward: () => void, onFail: () => void) {
    console.log(`[AdService] Loading Rewarded Ad: ${AD_CONFIG.UNIT_IDS.REWARDED}`);
    
    // Simulate ad process
    setTimeout(() => {
      const success = Math.random() > 0.1; // 90% success rate for simulation
      if (success) {
        onReward();
      } else {
        onFail();
      }
    }, 3000);
  }

  /**
   * Triggers App Open ad
   */
  public async showAppOpen(onDismiss: () => void) {
    const now = Date.now();
    if (now - this.lastAppOpenTime > AD_CONFIG.SETTINGS.APP_OPEN_COOLDOWN) {
      this.lastAppOpenTime = now;
      console.log(`[AdService] Showing App Open Ad: ${AD_CONFIG.UNIT_IDS.APP_OPEN}`);
      setTimeout(onDismiss, 2500);
      return true;
    }
    onDismiss();
    return false;
  }
}

export const adService = AdService.getInstance();
