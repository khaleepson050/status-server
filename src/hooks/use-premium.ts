
"use client"

import { useState, useEffect } from 'react';

/**
 * Hook to manage Premium and Rewarded state for the prototype.
 */
export function usePremium() {
  const [isPremium, setIsPremium] = useState(false);
  const [rewardedExpiry, setRewardedExpiry] = useState<number | null>(null);
  const [adWatchCount, setAdWatchCount] = useState<Record<string, number>>({ '7h': 0, '24h': 0 });

  useEffect(() => {
    // Load states from localStorage
    const savedPremium = localStorage.getItem('is_premium_pro');
    const savedExpiry = localStorage.getItem('rewarded_expiry');
    const savedCounts = localStorage.getItem('ad_watch_counts');

    if (savedPremium === 'true') setIsPremium(true);
    if (savedExpiry) setRewardedExpiry(parseInt(savedExpiry));
    if (savedCounts) setAdWatchCount(JSON.parse(savedCounts));
  }, []);

  const togglePremium = (state?: boolean) => {
    const newState = state !== undefined ? state : !isPremium;
    setIsPremium(newState);
    localStorage.setItem('is_premium_pro', String(newState));
  };

  const addAdWatch = (type: '7h' | '24h') => {
    const newCount = (adWatchCount[type] || 0) + 1;
    const updatedCounts = { ...adWatchCount, [type]: newCount >= 3 ? 0 : newCount };
    
    setAdWatchCount(updatedCounts);
    localStorage.setItem('ad_watch_counts', JSON.stringify(updatedCounts));

    if (newCount >= 3) {
      const hours = type === '7h' ? 7 : 24;
      const expiry = Date.now() + hours * 60 * 60 * 1000;
      setRewardedExpiry(expiry);
      localStorage.setItem('rewarded_expiry', String(expiry));
      return true; // Reward granted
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
