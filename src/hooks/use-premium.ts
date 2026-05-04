
"use client"

import { useState, useEffect, useCallback } from 'react';
import { StorageService } from '@/lib/storage-service';
import { Capacitor } from '@capacitor/core';
import { PurchaseService } from '@/lib/purchase-service';
import { analytics } from '@/lib/analytics-service';

export function usePremium() {
  const [isPremium, setIsPremium] = useState(false);
  const [rewardedExpiry, setRewardedExpiry] = useState<number | null>(null);
  const [rewardProgress, setRewardProgress] = useState(0);

  const loadState = useCallback(async () => {
    const savedPremium = await StorageService.get('premium_status_v4');
    const savedExpiry = await StorageService.get('ad_free_expiry_v4');
    const savedProgress = await StorageService.get('reward_progress_v4');

    if (savedPremium) setIsPremium(true);
    if (savedExpiry) setRewardedExpiry(savedExpiry);
    if (savedProgress) setRewardProgress(savedProgress || 0);

    if (Capacitor.isNativePlatform()) {
      const active = await PurchaseService.checkEntitlements();
      if (active !== isPremium) {
        setIsPremium(active);
        await StorageService.set('premium_status_v4', active);
      }
    }
  }, [isPremium]);

  useEffect(() => { loadState(); }, [loadState]);

  const isAdsRemoved = useCallback(() => {
    if (isPremium) return true;
    if (rewardedExpiry && rewardedExpiry > Date.now()) return true;
    return false;
  }, [isPremium, rewardedExpiry]);

  const addReward = async (type: '7h' | '24h') => {
    if (type === '7h') {
      const expiry = Date.now() + 7 * 60 * 60 * 1000;
      setRewardedExpiry(expiry);
      await StorageService.set('ad_free_expiry_v4', expiry);
      analytics.logEvent('reward_activated', { type: '7h' });
      return true;
    } else {
      const nextProgress = (rewardProgress || 0) + 1;
      if (nextProgress >= 3) {
        const expiry = Date.now() + 24 * 60 * 60 * 1000;
        setRewardedExpiry(expiry);
        setRewardProgress(0);
        await StorageService.set('ad_free_expiry_v4', expiry);
        await StorageService.set('reward_progress_v4', 0);
        analytics.logEvent('reward_activated', { type: '24h' });
        return true;
      } else {
        setRewardProgress(nextProgress);
        await StorageService.set('reward_progress_v4', nextProgress);
        analytics.logEvent('reward_progress', { count: nextProgress });
        return false;
      }
    }
  };

  const getRemainingTime = () => {
    if (!rewardedExpiry || rewardedExpiry < Date.now()) return null;
    const diff = rewardedExpiry - Date.now();
    const h = Math.floor(diff / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${h}h ${m}m left`;
  };

  return {
    isPremium,
    isAdsRemoved,
    addReward,
    rewardProgress,
    getRemainingTime,
    restore: PurchaseService.restore,
    loadState
  };
}
