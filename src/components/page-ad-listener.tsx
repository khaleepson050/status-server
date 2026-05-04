"use client"

import React, { useEffect } from 'react';
import { adService } from '@/lib/ad-service';
import { usePremium } from '@/hooks/use-premium';

/**
 * Global listener that handles App Open ads on resume/foreground.
 */
export function PageAdListener() {
  const { isAdsRemoved } = usePremium();

  useEffect(() => {
    if (isAdsRemoved()) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Safe App Open trigger when user returns to app
        adService.triggerAppOpen();
        adService.recordAction(); 
      }
    };

    const handleUserInteraction = () => {
      adService.recordAction(); 
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('click', handleUserInteraction);
    document.addEventListener('scroll', handleUserInteraction);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('scroll', handleUserInteraction);
    };
  }, [isAdsRemoved]);

  return null;
}
