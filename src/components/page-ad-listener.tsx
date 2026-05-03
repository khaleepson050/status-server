"use client"

import React, { useState, useEffect } from 'react';
import { adService } from '@/lib/ad-service';
import { AdOverlay } from '@/components/ads/AdOverlay';
import { usePremium } from '@/hooks/use-premium';

/**
 * Global listener that handles App Open triggers on mount and visibility changes.
 */
export function PageAdListener() {
  const { isAdsRemoved } = usePremium();
  const [adState, setAdState] = useState<{ type: 'appOpen', isOpen: boolean } | null>(null);

  useEffect(() => {
    if (isAdsRemoved()) return;

    const triggerAd = () => {
      if (adService.canShowAppOpen()) {
        setAdState({ type: 'appOpen', isOpen: true });
      }
    };

    // Trigger on cold start
    const timer = setTimeout(triggerAd, 800); 

    // Trigger when returning to app (visibility change)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        triggerAd();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearTimeout(timer);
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
