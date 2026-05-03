"use client"

import React, { useState, useEffect } from 'react';
import { adService } from '@/lib/ad-service';
import { AdOverlay } from '@/components/ads/AdOverlay';
import { usePremium } from '@/hooks/use-premium';

/**
 * Global listener that handles App Open and potentially Interstitial triggers.
 */
export function PageAdListener() {
  const { isAdsRemoved } = usePremium();
  const [adState, setAdState] = useState<{ type: 'interstitial' | 'appOpen', isOpen: boolean } | null>(null);

  useEffect(() => {
    if (isAdsRemoved()) return;

    // Trigger App Open ad on mount (cold start simulation)
    if (adService.canShowAppOpen()) {
      const timer = setTimeout(() => {
        setAdState({ type: 'appOpen', isOpen: true });
      }, 500); // Small delay after splash
      return () => clearTimeout(timer);
    }
  }, [isAdsRemoved]);

  // Global listener for interstitial events could be added here
  // For now, BottomNav triggers them directly for the SPA flow.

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
