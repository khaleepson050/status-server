
"use client"

import React, { useEffect } from 'react';
import { AppUpdate } from '@capawesome/capacitor-app-update';
import { App } from '@capacitor/app';
import { Device } from '@capacitor/device';
import { ENV, logger } from '@/config/env';
import { adService } from '@/lib/ad-service';
import { analytics } from '@/lib/analytics-service';
import { PurchaseService } from '@/lib/purchase-service';
import { usePremium } from '@/hooks/use-premium';

/**
 * Handles Global App Lifecycle Events.
 * Coordinates updates, analytics, ads, and billing.
 */
export function AppLifecycleListener() {
  const { setPremiumActive } = usePremium();

  useEffect(() => {
    if (!ENV.isNative) return;

    const initSystems = async () => {
      try {
        // 1. Initial Metrics
        const device = await Device.getInfo();
        analytics.logEvent('app_launch_v3', { platform: device.platform });

        // 2. Initialize Billing
        await PurchaseService.init((productId) => {
          setPremiumActive(productId);
        });

        // 3. Initialize Ads
        await adService.init();

        // 4. Check Updates
        const info = await AppUpdate.getAppUpdateInfo();
        if (info.updateAvailability === 2) { 
          logger.info('AppUpdate: Update available');
        }
      } catch (e) {
        logger.error('Lifecycle: Initialization failed', e);
      }
    };

    initSystems();

    // Listen for resume
    const stateListener = App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        logger.info('Lifecycle: App Resumed.');
        analytics.logEvent('app_resume');
        
        // Safety delay to ensure ad is ready
        setTimeout(() => {
          adService.triggerAppOpen();
        }, 800);
      }
    });

    return () => {
      stateListener.then(l => l.remove());
    };
  }, [setPremiumActive]);

  return null;
}
