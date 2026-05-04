"use client"

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Logo } from '@/components/ui/Logo';
import { SplashScreen as NativeSplashScreen } from '@capacitor/splash-screen';
import { Filesystem } from '@capacitor/filesystem';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';
import { useGallery } from '@/context/GalleryContext';
import { adService } from '@/lib/ad-service';

export function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const { scanForNewStatuses } = useGallery();
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('Initializing Matrix...');

  useEffect(() => {
    const initSequence = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          await NativeSplashScreen.hide();
        } catch (e) {}
        
        setStatus('Syncing Neural Protocols');
        await Filesystem.requestPermissions().catch(() => {});
        await LocalNotifications.requestPermissions().catch(() => {});
        
        // Parallel: Scan media and attempt App Open load
        const scanPromise = scanForNewStatuses(true);
        const adPromise = adService.triggerAppOpen();
        
        // Set a safety timeout for the splash screen (max 4 seconds on native)
        const timeout = new Promise(resolve => setTimeout(resolve, 4000));
        
        await Promise.race([
          Promise.all([scanPromise, adPromise]),
          timeout
        ]);
        
        setProgress(100);
      } else {
        // Simulation for web preview
        setStatus('Browser Simulator Active');
        setTimeout(() => setProgress(50), 500);
        setTimeout(() => setProgress(100), 1200);
      }
    };

    initSequence();
  }, [scanForNewStatuses]);

  useEffect(() => {
    if (progress >= 100) {
      const timer = setTimeout(onFinish, 500);
      return () => clearTimeout(timer);
    }
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 98) return prev;
        return prev + 1;
      });
    }, 30);

    return () => clearInterval(interval);
  }, [progress, onFinish]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-background"
    >
      <div className="relative mb-12">
        <motion.div
          animate={{ scale: [1, 1.05, 1], opacity: [0.9, 1, 0.9] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <Logo size={80} />
        </motion.div>
        <div className="absolute -inset-6 border border-primary/10 rounded-full animate-pulse" />
      </div>

      <div className="w-56 space-y-4">
        <div className="flex justify-between items-end px-1">
          <span className="text-[8px] font-black tracking-[0.2em] text-primary/60 uppercase">{status}</span>
          <span className="text-[10px] font-mono text-primary">{Math.round(progress)}%</span>
        </div>
        <div className="h-0.5 w-full bg-primary/5 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary shadow-[0_0_10px_rgba(0,204,82,0.4)]"
            animate={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="absolute bottom-12 text-center opacity-40">
        <p className="text-[7px] font-bold tracking-[0.6em] uppercase">Status Server Release v2.5</p>
      </div>
    </motion.div>
  );
}
