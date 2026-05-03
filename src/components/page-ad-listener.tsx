
"use client"

import React, { useState, useEffect } from 'react';
import { adService } from '@/lib/ad-service';
import { AdOverlay } from '@/components/ads/AdOverlay';
import { usePremium } from '@/hooks/use-premium';

/**
 * Global listener that handles:
 * 1. App Open ads on start/return.
 * 2. 5-minute idle Interstitial ads.
 */
export function PageAdListener() {
  const { isAdsRemoved } = usePremium();
  const [adState, setAdState] = useState<{ type: 'appOpen' | 'interstitial', isOpen: boolean } | null>(null);

  useEffect(() => {
    if (isAdsRemoved()) return;

    const checkAppOpen = () => {
      if (adService.canShowAppOpen()) {
        setAdState({ type: 'appOpen', isOpen: true });
      }
    };

    // Initial check
    const startTimer = setTimeout(checkAppOpen, 1000);

    // Periodic 5-minute idle check
    const interval = setInterval(() => {
      if (adService.isIntervalAdDue()) {
        console.log('Ad Engine: Interval ad triggered due to 5-minute inactivity.');
        setAdState({ type: 'interstitial', isOpen: true });
      }
    }, 10000); // Check every 10 seconds

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkAppOpen();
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
          type={adState.type} 
          isOpen={adState.isOpen} 
          onClose={() => setAdState(null)} 
        />
      )}
    </>
  );
}
