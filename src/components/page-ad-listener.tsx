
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

    const checkAppOpen = async () => {
      const canShow = await adService.canShowAppOpen();
      if (canShow) {
        setAdState({ type: 'appOpen', isOpen: true });
      }
    };

    // Initial check for App Open with delay
    const startTimer = setTimeout(checkAppOpen, 3000);

    // Periodic check for the 5-minute idle timer
    const interval = setInterval(async () => {
      const shouldShowIdle = await adService.triggerIdleInterstitial();
      if (shouldShowIdle) {
        console.log('Ad Engine: Interval ad triggered due to 5-minute inactivity.');
        setAdState({ type: 'interstitial', isOpen: true });
      }
    }, 15000); 

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkAppOpen();
        adService.recordAction(); 
      }
    };

    const handleUserInteraction = () => {
      adService.recordAction(); // Reset idle timer on any interaction
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('click', handleUserInteraction);
    document.addEventListener('scroll', handleUserInteraction);

    return () => {
      clearTimeout(startTimer);
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('scroll', handleUserInteraction);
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
