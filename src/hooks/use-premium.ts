
"use client"

import { useState, useEffect, useCallback } from 'react';
import { StorageService } from '@/lib/storage-service';
import { Capacitor } from '@capacitor/core';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';

/**
 * Enhanced Premium & In-App Purchase Logic.
 * Uses high-fidelity simulation for native IAP protocols.
 */
export function usePremium() {
  const [isPremium, setIsPremium] = useState(false);
  const [rewardedExpiry, setRewardedExpiry] = useState<number | null>(null);
  const [adWatchCount, setAdWatchCount] = useState<Record<string, number>>({ '7h': 0, '24h': 0 });

  useEffect(() => {
    const loadState = async () => {
      const savedPremium = await StorageService.get('premium_status_v3');
      const savedExpiry = await StorageService.get('ad_bypass_expiry_v3');
      const savedCounts = await StorageService.get('ad_stream_progress_v3');

      if (savedPremium === true) setIsPremium(true);
      if (savedExpiry) setRewardedExpiry(savedExpiry);
      if (savedCounts) setAdWatchCount(savedCounts);
    };
    
    loadState();
  }, []);

  const purchasePremium = async (productId: string) => {
    // Protocol Simulation for High-Fidelity UX
    return new Promise<boolean>((resolve) => {
      setTimeout(async () => {
        try {
          await StorageService.set('premium_status_v3', true);
          setIsPremium(true);

          if (Capacitor.isNativePlatform()) {
            await FirebaseAnalytics.logEvent({
              name: 'purchase',
              params: {
                transaction_id: `T-${Date.now()}`,
                value: productId.includes('monthly') ? 0.99 : 3.99,
                currency: 'USD',
                items: [{ item_id: productId, item_name: 'Premium Protocol License' }]
              }
            });
          }
          resolve(true);
        } catch (e) {
          resolve(false);
        }
      }, 1500);
    });
  };

  const restorePremium = async () => {
    return new Promise<boolean>((resolve) => {
      setTimeout(async () => {
        const saved = await StorageService.get('premium_status_v3');
        if (saved === true) {
          setIsPremium(true);
          if (Capacitor.isNativePlatform()) {
            await FirebaseAnalytics.logEvent({ name: 'purchase_restored' });
          }
          resolve(true);
        } else {
          resolve(false);
        }
      }, 1200);
    });
  };

  const cancelPremium = async () => {
    setIsPremium(false);
    setRewardedExpiry(null);
    await StorageService.set('premium_status_v3', false);
    await StorageService.remove('ad_bypass_expiry_v3');
    if (Capacitor.isNativePlatform()) {
      await FirebaseAnalytics.logEvent({ name: 'subscription_cancelled' });
    }
  };

  const addAdWatch = async (type: '7h' | '24h') => {
    const threshold = type === '7h' ? 1 : 3;
    const current = adWatchCount[type] || 0;
    const nextCount = current + 1;
    
    if (nextCount >= threshold) {
      const hours = type === '7h' ? 7 : 24;
      const expiry = Date.now() + hours * 60 * 60 * 1000;
      const updatedCounts = { ...adWatchCount, [type]: 0 };
      
      setRewardedExpiry(expiry);
      setAdWatchCount(updatedCounts);
      
      await StorageService.set('ad_bypass_expiry_v3', expiry);
      await StorageService.set('ad_stream_progress_v3', updatedCounts);
      
      if (Capacitor.isNativePlatform()) {
        await FirebaseAnalytics.logEvent({
          name: 'reward_granted',
          params: { bypass_type: type, duration_hours: hours }
        });
      }
      return true;
    } else {
      const updatedCounts = { ...adWatchCount, [type]: nextCount };
      setAdWatchCount(updatedCounts);
      await StorageService.set('ad_stream_progress_v3', updatedCounts);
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
    rewardedExpiry
  };
}
