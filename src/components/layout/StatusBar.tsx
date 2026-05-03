
"use client"

import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, Battery, BatteryFull, BatteryLow, BatteryMedium } from 'lucide-react';

export function StatusBar() {
  const [battery, setBattery] = useState<number | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);

    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((bat: any) => {
        setBattery(Math.round(bat.level * 100));
        bat.addEventListener('levelchange', () => {
          setBattery(Math.round(bat.level * 100));
        });
      });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(timer);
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
