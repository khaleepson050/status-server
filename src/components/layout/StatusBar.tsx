
"use client"

import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, Battery, BatteryFull, BatteryLow, BatteryMedium } from 'lucide-react';
import { Network } from '@capacitor/network';
import { Device } from '@capacitor/device';

export function StatusBar() {
  const [battery, setBattery] = useState<number | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    // Clock update
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);

    // Capacitor Network monitoring
    const setupNetwork = async () => {
      try {
        const status = await Network.getStatus();
        setIsOnline(status.connected);
        
        await Network.addListener('networkStatusChange', status => {
          setIsOnline(status.connected);
        });
      } catch (e) {
        // Fallback to standard web API
        setIsOnline(navigator.onLine);
        window.addEventListener('online', () => setIsOnline(true));
        window.addEventListener('offline', () => setIsOnline(false));
      }
    };

    // Capacitor Battery monitoring
    const setupBattery = async () => {
      try {
        const info = await Device.getBatteryInfo();
        setBattery(Math.round(info.batteryLevel! * 100));
      } catch (e) {
        // Fallback to standard web API
        if ('getBattery' in navigator) {
          (navigator as any).getBattery().then((bat: any) => {
            setBattery(Math.round(bat.level * 100));
            bat.addEventListener('levelchange', () => {
              setBattery(Math.round(bat.level * 100));
            });
          });
        }
      }
    };

    setupNetwork();
    setupBattery();

    return () => {
      clearInterval(timer);
      Network.removeAllListeners();
    };
  }, []);

  const getBatteryIcon = () => {
    if (battery === null) return <Battery className="w-4 h-4" />;
    if (battery > 80) return <BatteryFull className="w-4 h-4 text-green-400" />;
    if (battery > 30) return <BatteryMedium className="w-4 h-4 text-yellow-400" />;
    return <BatteryLow className="w-4 h-4 text-destructive animate-pulse" />;
  };

  return (
    <div className="fixed top-0 left-0 right-0 h-8 px-6 flex items-center justify-between z-[100] text-[10px] font-bold tracking-widest text-muted-foreground bg-background/50 backdrop-blur-sm">
      <div className="flex items-center gap-1">
        <span>{currentTime}</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          {isOnline ? <Wifi className="w-3.5 h-3.5 text-accent" /> : <WifiOff className="w-3.5 h-3.5 text-destructive" />}
        </div>
        <div className="flex items-center gap-1">
          {battery !== null && <span>{battery}%</span>}
          {getBatteryIcon()}
        </div>
      </div>
    </div>
  );
}
