"use client"

import React, { useState, useEffect } from 'react';
import { AppUpdate } from '@capawesome/capacitor-app-update';
import { Device } from '@capacitor/device';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RefreshCcw, ArrowUpCircle, Sparkles } from 'lucide-react';
import { NativeMarket } from '@capacitor-community/native-market';

export function AppLifecycleListener() {
  const [updateInfo, setUpdateInfo] = useState<{ available: boolean, version?: string } | null>(null);

  useEffect(() => {
    const initializeApp = async () => {
      if (!Capacitor.isNativePlatform()) return;

      try {
        const deviceInfo = await Device.getInfo();
        
        await FirebaseAnalytics.logEvent({
          name: 'app_launch',
          params: {
            platform: deviceInfo.platform,
            os_version: deviceInfo.osVersion,
            model: deviceInfo.model,
            is_tablet: deviceInfo.isTablet ? 'yes' : 'no'
          }
        });

        await FirebaseAnalytics.setUserProperty({
          name: 'app_version',
          value: '2.5.0-beta'
        });

        App.addListener('appStateChange', async ({ isActive }) => {
          if (isActive) {
            await FirebaseAnalytics.logEvent({
              name: 'user_return',
              params: { 
                timestamp: Date.now(),
                session_id: `session_${Math.floor(Date.now() / 1000)}`
              }
            });
          }
        });

        const info = await AppUpdate.getAppUpdateInfo();
        if (info.updateAvailability === 2) {
          setUpdateInfo({ 
            available: true, 
            version: info.availableVersionName 
          });
        }
      } catch (error) {
        console.error('Initialization listener failed:', error);
      }
    };

    initializeApp();
    
    return () => {
      if (Capacitor.isNativePlatform()) {
        App.removeAllListeners();
      }
    };
  }, []);

  const handleUpdate = async () => {
    try {
      if (Capacitor.isNativePlatform()) {
        await NativeMarket.openStoreListing({
          appId: 'com.statussrv.app' 
        });
        
        await FirebaseAnalytics.logEvent({
          name: 'update_button_clicked',
          params: { target_version: updateInfo?.version }
        });
      }
    } catch (e) {
      window.open('https://play.google.com/store/apps/details?id=com.statussrv.app', '_blank');
    }
    setUpdateInfo(null);
  };

  return (
    <Dialog open={!!updateInfo?.available} onOpenChange={() => setUpdateInfo(null)}>
      <DialogContent className="sm:max-w-xs rounded-[2rem] border-none glass-card p-6">
        <div className="flex flex-col items-center text-center space-y-5">
          <div className="relative">
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center">
              <ArrowUpCircle className="w-7 h-7 text-primary animate-bounce" />
            </div>
            <div className="absolute -top-1 -right-1 p-1 bg-accent rounded-full shadow-lg">
              <Sparkles className="w-3 h-3 text-accent-foreground" />
            </div>
          </div>
          
          <div className="space-y-1">
            <DialogTitle className="text-lg font-black tracking-tight">Sabon update ya sauka!</DialogTitle>
            <DialogDescription className="text-[10px] text-muted-foreground leading-tight">
              Mun samar da sabon sigar Status Server {updateInfo?.version ? `v${updateInfo.version}` : ''} domin kara sauri da ingancin aiki.
            </DialogDescription>
          </div>

          <div className="w-full space-y-2 pt-2">
            <Button 
              onClick={handleUpdate}
              className="w-full h-11 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg flex items-center justify-center gap-1.5 text-[10px]"
            >
              <RefreshCcw className="w-3.5 h-3.5" />
              Sabunta manhajar
            </Button>
            <Button 
              variant="ghost" 
              onClick={() => setUpdateInfo(null)}
              className="w-full text-[8px] font-bold tracking-widest text-muted-foreground uppercase h-8"
            >
              Daga baya
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}