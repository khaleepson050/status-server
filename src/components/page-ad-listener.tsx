"use client"

import React, { useState, useEffect } from 'react';
import { adService } from '@/lib/ad-service';
import { AdOverlay } from '@/components/ads/AdOverlay';
import { usePremium } from '@/hooks/use-premium';

export function PageAdListener() {
  const { isAdsRemoved } = usePremium();
  const [adState, setAdState] = useState<{ type: 'interstitial' | 'appOpen', isOpen: boolean } | null>(null);

  useEffect(() => {
    if (isAdsRemoved()) return;

    // Show app open ad on cold start
    adService.showAppOpen(() => {
      setAdState({ type: 'appOpen', isOpen: true });
    });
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
