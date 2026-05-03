
"use client"

import React, { useState, useEffect } from 'react';
import { adService } from '@/lib/ad-service';
import { AdOverlay } from '@/components/ads/AdOverlay';
import { usePremium } from '@/hooks/use-premium';

/**
 * Global listener that handles App Open triggers on mount and visibility changes,
 * plus periodic Interstitial checks for 5-minute inactivity.
 */
export function PageAdListener() {
  const { isAdsRemoved } = usePremium();
  const [adState, setAdState] = useState<{ type: 'appOpen' | 'interstitial', isOpen: boolean } | null>(null);

  useEffect(() => {
    if (isAdsRemoved()) return;

    const triggerAppOpen = () => {
      if (adService.canShowAppOpen()) {
        setAdState({ type: 'appOpen', isOpen: true });
      }
    };

    // Trigger on cold start
    const startTimer = setTimeout(triggerAppOpen, 800); 

    // Periodic check for inactivity-based Interstitial (5 minutes without action)
    const interval = setInterval(() => {
      if (adService.isIntervalAdDue()) {
        setAdState({ type: 'interstitial', isOpen: true });
        adService.shouldShowInterstitial(); // Updates the ad cooldown timestamp
      }
    }, 15000); // Check every 15 seconds

    // Trigger when returning to app (visibility change)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        triggerAppOpen();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearTimeout(startTimer);
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isAdsRemoved]);

  return (
    <>
      {adState && (
        <AdOverlay 
          type={adState.type === 'appOpen' ? 'appOpen' : 'interstitial'} 
          isOpen={adState.isOpen} 
          onClose={() => setAdState(null)} 
        />
      )}
    </>
  );
}
