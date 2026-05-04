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
        
        // Scan media
        const scanPromise = scanForNewStatuses(true);
        
        // Wait for scan AND a safe buffer for App Open Ad
        // We give App Open ad 4 seconds to try and load/show
        await scanPromise;
        
        setStatus('Optimizing Experience');
        
        // Final attempt to trigger App Open Ad during splash transition
        const adShown = await adService.triggerAppOpen();
        
        // If ad shown, the ad lifecycle will handle UI overlay. 
        // We can safely finish splash after a tiny delay or wait for ad hidden.
        // For simplicity, we complete the progress bar.
        setProgress(100);
      } else {
        // Simulation for web preview
        setStatus('Browser Simulator Active');
        setTimeout(() => setProgress(100), 1000);
      }
    };

    initSequence();
  }, [scanForNewStatuses]);

  useEffect(() => {
    if (progress >= 100) {
      const timer = setTimeout(onFinish, 600);
      return () => clearTimeout(timer);
    }
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) return prev;
        return prev + 2;
      });
    }, 50);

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
          animate={{ scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Logo size={90} />
        </motion.div>
        <div className="absolute -inset-8 border border-primary/5 rounded-full animate-pulse" />
      </div>

      <div className="w-64 space-y-5">
        <div className="flex justify-between items-end px-1">
          <span className="text-[8px] font-black tracking-[0.3em] text-primary/70 uppercase">{status}</span>
          <span className="text-[10px] font-mono text-primary">{Math.round(progress)}%</span>
        </div>
        <div className="h-0.5 w-full bg-primary/5 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary shadow-[0_0_15px_rgba(0,204,82,0.5)]"
            animate={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="absolute bottom-12 text-center opacity-30">
        <p className="text-[7px] font-bold tracking-[0.8em] uppercase">v{process.env.NEXT_PUBLIC_APP_VERSION || '2.5.0'} Release</p>
      </div>
    </motion.div>
  );
}
