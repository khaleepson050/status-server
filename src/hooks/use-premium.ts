
"use client"

import { useState, useEffect, useCallback } from 'react';
import { StorageService } from '@/lib/storage-service';
import { Capacitor } from '@capacitor/core';
import { PurchaseService } from '@/lib/purchase-service';
import { analytics } from '@/lib/analytics-service';

/**
 * Premium hook to manage subscription state and rewarded ad bypass.
 */
export function usePremium() {
  const [isPremium, setIsPremium] = useState(false);
  const [rewardedExpiry, setRewardedExpiry] = useState<number | null>(null);
  const [adWatchCount, setAdWatchCount] = useState<Record<string, number>>({ '7h': 0, '24h': 0 });
  const [isEntitlementLoaded, setIsEntitlementLoaded] = useState(false);

  const setPremiumActive = useCallback(async (productId: string) => {
    setIsPremium(true);
    await StorageService.set('premium_status_v3', true);
    analytics.logPurchaseFlow('success', { id: productId });
  }, []);

  useEffect(() => {
    const loadState = async () => {
      try {
        const savedPremium = await StorageService.get('premium_status_v3');
        const savedExpiry = await StorageService.get('ad_bypass_expiry_v3');
        const savedCounts = await StorageService.get('ad_stream_progress_v3');

        if (savedPremium === true) setIsPremium(true);
        if (savedExpiry) setRewardedExpiry(savedExpiry);
        if (savedCounts) setAdWatchCount(savedCounts);

        if (Capacitor.isNativePlatform()) {
          const active = await PurchaseService.checkEntitlements();
          if (active) {
            setIsPremium(true);
            await StorageService.set('premium_status_v3', true);
          } else if (savedPremium === true) {
            setIsPremium(false);
            await StorageService.set('premium_status_v3', false);
          }
        }
      } catch (e) {
        console.error('Premium check failed', e);
      } finally {
        setIsEntitlementLoaded(true);
      }
    };
    
    loadState();
  }, []);

  const purchasePremium = async (productId: string) => {
    if (Capacitor.isNativePlatform()) {
      await PurchaseService.order(productId);
      return true;
    }
    // Simulation for browser
    setTimeout(() => setPremiumActive(productId), 1000);
    return true;
  };

  const restorePremium = async () => {
    if (Capacitor.isNativePlatform()) {
      await PurchaseService.restore();
      const active = await PurchaseService.checkEntitlements();
      if (active) {
        setIsPremium(true);
        await StorageService.set('premium_status_v3', true);
        return true;
      }
    }
    return false;
  };

  const cancelPremium = async () => {
    setIsPremium(false);
    setRewardedExpiry(null);
    await StorageService.set('premium_status_v3', false);
    await StorageService.remove('ad_bypass_expiry_v3');
    analytics.logEvent('subscription_cancelled');
  };

  const addAdWatch = async (type: '7h' | '24h') => {
    const threshold = type === '7h' ? 1 : 3;
    const current = adWatchCount[type] || 0;
    const nextCount = current + 1;
    
    if (nextCount >= threshold) {
      const hours = type === '7h' ? 7 : 24;
      const expiry = Date.now() + hours * 60 * 60 * 1000;
      setRewardedExpiry(expiry);
      setAdWatchCount(prev => ({ ...prev, [type]: 0 }));
      
      await StorageService.set('ad_bypass_expiry_v3', expiry);
      await StorageService.set('ad_stream_progress_v3', { ...adWatchCount, [type]: 0 });
      
      analytics.logEvent('rewarded_ad_free_activated', { duration: type });
      return true;
    } else {
      const updatedCounts = { ...adWatchCount, [type]: nextCount };
      setAdWatchCount(updatedCounts);
      await StorageService.set('ad_stream_progress_v3', updatedCounts);
      
      analytics.logEvent('rewarded_progress', { type, current: nextCount, target: threshold });
      return false;
    }
  };

  const isAdsRemoved = useCallback(() => {
    if (isPremium) return true;
    if (rewardedExpiry && rewardedExpiry > Date.now()) return true;
    return false;
  }, [isPremium, rewardedExpiry]);

  const getRemainingRewardedTime = useCallback(() => {
    if (!rewardedExpiry || rewardedExpiry <= Date.now()) return null;
    const diff = rewardedExpiry - Date.now();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}m left`;
  }, [rewardedExpiry]);

  return { 
    isPremium, 
    purchasePremium,
    restorePremium,
    cancelPremium,
    addAdWatch, 
    adWatchCount, 
    isAdsRemoved, 
    getRemainingRewardedTime,
    rewardedExpiry,
    isEntitlementLoaded,
    setPremiumActive
  };
}
