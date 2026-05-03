
"use client"

import { useState, useEffect } from 'react';
import { StorageService } from '@/lib/storage-service';

/**
 * Hook to manage Premium and Rewarded state using StorageService.
 */
export function usePremium() {
  const [isPremium, setIsPremium] = useState(false);
  const [rewardedExpiry, setRewardedExpiry] = useState<number | null>(null);
  const [adWatchCount, setAdWatchCount] = useState<Record<string, number>>({ '7h': 0, '24h': 0 });

  useEffect(() => {
    const loadState = async () => {
      const savedPremium = await StorageService.get('is_premium_pro');
      const savedExpiry = await StorageService.get('rewarded_expiry');
      const savedCounts = await StorageService.get('ad_watch_counts');

      if (savedPremium === true) setIsPremium(true);
      if (savedExpiry) setRewardedExpiry(savedExpiry);
      if (savedCounts) setAdWatchCount(savedCounts);
    };
    
    loadState();
  }, []);

  const togglePremium = async (state?: boolean) => {
    const newState = state !== undefined ? state : !isPremium;
    setIsPremium(newState);
    await StorageService.set('is_premium_pro', newState);
  };

  const addAdWatch = async (type: '7h' | '24h') => {
    const newCount = (adWatchCount[type] || 0) + 1;
    const updatedCounts = { ...adWatchCount, [type]: newCount >= 3 ? 0 : newCount };
    
    setAdWatchCount(updatedCounts);
    await StorageService.set('ad_watch_counts', updatedCounts);

    if (newCount >= 3) {
      const hours = type === '7h' ? 7 : 24;
      const expiry = Date.now() + hours * 60 * 60 * 1000;
      setRewardedExpiry(expiry);
      await StorageService.set('rewarded_expiry', expiry);
      return true;
    }
    return false;
  };

  const isAdsRemoved = () => {
    if (isPremium) return true;
    if (rewardedExpiry && rewardedExpiry > Date.now()) return true;
    return false;
  };

  const getRemainingRewardedTime = () => {
    if (!rewardedExpiry || rewardedExpiry <= Date.now()) return null;
    const diff = rewardedExpiry - Date.now();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m remaining`;
  };

  return { 
    isPremium, 
    togglePremium, 
    addAdWatch, 
    adWatchCount, 
    isAdsRemoved, 
    getRemainingRewardedTime 
  };
}
