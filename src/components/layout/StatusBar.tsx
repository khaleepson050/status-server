
"use client"

import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, Battery, BatteryFull, BatteryLow, BatteryMedium } from 'lucide-react';
import { Network } from '@capacitor/network';
import { Device } from '@capacitor/device';
import { StatusBar as CapacitorStatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';

export function StatusBar() {
  const [battery, setBattery] = useState<number | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);

    const setupStatusBar = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          // Make status bar transparent and overlay web view
          await CapacitorStatusBar.setOverlaysWebView({ overlay: true });
          
          // Set initial style based on theme
          const isDark = document.documentElement.classList.contains('dark');
          await CapacitorStatusBar.setStyle({
            style: isDark ? Style.Dark : Style.Light
          });
        } catch (e) {
          console.warn('Status bar configuration failed:', e);
        }
      }
    };

    const setupNetwork = async () => {
      try {
        const status = await Network.getStatus();
        setIsOnline(status.connected);
        
        await Network.addListener('networkStatusChange', status => {
          setIsOnline(status.connected);
        });
      } catch (e) {
        setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
      }
    };

    const setupBattery = async () => {
      try {
        const info = await Device.getBatteryInfo();
        setBattery(Math.round(info.batteryLevel! * 100));
      } catch (e) {}
    };

    setupStatusBar();
    setupNetwork();
    setupBattery();

    return () => {
      clearInterval(timer);
      Network.removeAllListeners();
    };
  }, []);

  const getBatteryIcon = () => {
    if (battery === null) return <Battery className="w-4 h-4" />;
    if (battery > 80) return <BatteryFull className="w-4 h-4 text-green-600" />;
    if (battery > 30) return <BatteryMedium className="w-4 h-4 text-yellow-600" />;
    return <BatteryLow className="w-4 h-4 text-destructive animate-pulse" />;
  };

  return (
    <div className="fixed top-0 left-0 right-0 h-8 px-6 flex items-center justify-between z-[100] text-[10px] font-bold tracking-widest text-muted-foreground bg-transparent pointer-events-none">
      <div className="flex items-center gap-1">
        <span>{currentTime}</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          {isOnline ? <Wifi className="w-3.5 h-3.5 text-primary" /> : <WifiOff className="w-3.5 h-3.5 text-destructive" />}
        </div>
        <div className="flex items-center gap-1">
          {battery !== null && <span>{battery}%</span>}
          {getBatteryIcon()}
        </div>
      </div>
    </div>
  );
}
