
"use client"

import React, { useEffect } from 'react';
import { AppUpdate } from '@capawesome/capacitor-app-update';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { App } from '@capacitor/app';
import { Device } from '@capacitor/device';
import { ENV, logger } from '@/config/env';
import { adService } from '@/lib/ad-service';

/**
 * Handles Global App Lifecycle Events.
 * Coordinates updates, analytics, and resume-based ads.
 */
export function AppLifecycleListener() {
  useEffect(() => {
    if (!ENV.isNative) return;

    const logLaunchMetrics = async () => {
      try {
        const device = await Device.getInfo();
        const battery = await Device.getBatteryInfo();
        
        await FirebaseAnalytics.logEvent({
          name: 'app_launch_v2',
          params: { 
            platform: device.platform, 
            model: device.model,
            os_version: device.osVersion,
            battery_level: battery.batteryLevel
          }
        });
      } catch (e) {}
    };

    const checkUpdates = async () => {
      try {
        const info = await AppUpdate.getAppUpdateInfo();
        if (info.updateAvailability === 2) { 
          logger.info('AppUpdate: New version detected: ' + info.availableVersionName);
          // Potential logic to show an update dialog
        }
      } catch (e) {
        logger.error('AppUpdate: Sync failed', e);
      }
    };

    logLaunchMetrics();
    checkUpdates();

    // Listen for resume
    const stateListener = App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        logger.info('Lifecycle: App Resumed.');
        FirebaseAnalytics.logEvent({ name: 'app_resume' }).catch(() => {});
        checkUpdates();
        
        // Safety delay to ensure ad is ready
        setTimeout(() => {
          adService.triggerAppOpen();
        }, 800);
      }
    });

    return () => {
      stateListener.then(l => l.remove());
    };
  }, []);

  return null;
}
