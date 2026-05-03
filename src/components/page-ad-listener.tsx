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
    // If ads are removed (Premium or Reward active), don't trigger anything.
    if (isAdsRemoved()) return;

    // Trigger App Open ad on mount (cold start simulation)
    if (adService.canShowAppOpen()) {
      // Small delay after splash to ensure smooth transition
      const timer = setTimeout(() => {
        setAdState({ type: 'appOpen', isOpen: true });
      }, 300); 
      return () => clearTimeout(timer);
    }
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
