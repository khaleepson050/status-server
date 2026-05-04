
"use client"

import React, { useState, useEffect } from 'react';
import { AppUpdate } from '@capawesome/capacitor-app-update';
import { Device } from '@capacitor/device';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { NativeMarket } from '@capacitor-community/native-market';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle, 
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RefreshCcw, ArrowUpCircle } from 'lucide-react';

export function AppLifecycleListener() {
  const [updateInfo, setUpdateInfo] = useState<{ available: boolean, version?: string } | null>(null);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const init = async () => {
      const device = await Device.getInfo();
      const battery = await Device.getBatteryInfo();
      
      await FirebaseAnalytics.logEvent({
        name: 'app_launch',
        params: { 
          platform: device.platform, 
          version: device.osVersion,
          model: device.model,
          battery_level: battery.batteryLevel
        }
      });

      App.addListener('appStateChange', ({ isActive }) => {
        if (isActive) {
          FirebaseAnalytics.logEvent({ name: 'user_return' });
          checkForUpdates();
        }
      });

      checkForUpdates();
    };

    const checkForUpdates = async () => {
      try {
        const info = await AppUpdate.getAppUpdateInfo();
        if (info.updateAvailability === 2) { // 2 = UPDATE_AVAILABLE
          setUpdateInfo({ available: true, version: info.availableVersionName });
        }
      } catch (e) {}
    };

    init();
    return () => { App.removeAllListeners(); };
  }, []);

  const handleUpdate = async () => {
    if (Capacitor.isNativePlatform()) {
      await FirebaseAnalytics.logEvent({ name: 'update_flow_initiated' });
      await NativeMarket.openStoreListing({ appId: 'com.qhaleelahmad.statusserver' });
    }
    setUpdateInfo(null);
  };

  return (
    <Dialog open={!!updateInfo?.available} onOpenChange={() => setUpdateInfo(null)}>
      <DialogContent className="sm:max-w-xs rounded-[1.5rem] border-none glass-card p-5 text-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            <ArrowUpCircle className="w-6 h-6 text-primary animate-bounce" />
          </div>
          <div className="space-y-1">
            <DialogTitle className="text-sm font-black tracking-tight">Update Available</DialogTitle>
            <DialogDescription className="text-[9px] text-muted-foreground leading-tight px-4">
              A new firmware version (v{updateInfo?.version}) is ready. Upgrade for peak performance.
            </DialogDescription>
          </div>
          <div className="w-full space-y-1.5 pt-2">
            <Button onClick={handleUpdate} className="w-full h-10 rounded-xl font-bold bg-primary text-primary-foreground text-[9px] gap-1.5">
              <RefreshCcw className="w-3 h-3" /> Update Now
            </Button>
            <Button variant="ghost" onClick={() => setUpdateInfo(null)} className="w-full text-[7px] font-bold tracking-widest text-muted-foreground uppercase h-7">
              Later
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
