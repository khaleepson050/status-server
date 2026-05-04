"use client"

import React, { useEffect } from 'react';
import { AppUpdate } from '@capawesome/capacitor-app-update';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { App } from '@capacitor/app';
import { Device } from '@capacitor/device';
import { ENV, logger } from '@/config/env';

export function AppLifecycleListener() {
  useEffect(() => {
    if (!ENV.isNative) return;

    const logLaunchMetrics = async () => {
      if (!ENV.enableAnalytics) {
        logger.info('Analytics disabled in debug mode.');
        return;
      }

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
      } catch (e) {
        logger.error('Failed to log launch metrics:', e);
      }
    };

    const checkUpdates = async () => {
      if (ENV.bypassUpdateCheck) {
        logger.info('Update check bypassed in debug mode.');
        return;
      }

      try {
        const info = await AppUpdate.getAppUpdateInfo();
        if (info.updateAvailability === 2) { 
          logger.info('Update available: ' + info.availableVersionName);
          // Only perform mandatory updates logic in production
          if (ENV.mandatoryUpdates) {
            // Future logic for mandatory update dialog
          }
        }
      } catch (e) {
        logger.error('AppUpdate sync error:', e);
      }
    };

    logLaunchMetrics();
    checkUpdates();

    const stateListener = App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        logger.info('App resumed. Syncing protocols.');
        if (ENV.enableAnalytics) FirebaseAnalytics.logEvent({ name: 'app_resume' });
        checkUpdates();
      }
    });

    return () => {
      stateListener.then(l => l.remove());
    };
  }, []);

  return null;
}
