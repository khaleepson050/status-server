
"use client"

import React, { useEffect } from 'react';
import { AppUpdate } from '@capawesome/capacitor-app-update';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { App } from '@capacitor/app';
import { Device } from '@capacitor/device';
import { Capacitor } from '@capacitor/core';

export function AppLifecycleListener() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const logMetrics = async () => {
      const device = await Device.getInfo();
      await FirebaseAnalytics.logEvent({
        name: 'app_launch',
        params: { platform: device.platform, model: device.model }
      });
    };

    const checkUpdates = async () => {
      try {
        const info = await AppUpdate.getAppUpdateInfo();
        if (info.updateAvailability === 2) {
          // You could trigger a UI alert here if needed
          console.log('Update available: ', info.availableVersionName);
        }
      } catch (e) {}
    };

    logMetrics();
    checkUpdates();

    App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        FirebaseAnalytics.logEvent({ name: 'app_resume' });
        checkUpdates();
      }
    });

    return () => { App.removeAllListeners(); };
  }, []);

  return null;
}
