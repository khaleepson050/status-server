
"use client"

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Logo } from '@/components/ui/Logo';
import { SplashScreen as NativeSplash } from '@capacitor/splash-screen';
import { Filesystem } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { useGallery } from '@/context/GalleryContext';
import { adService } from '@/lib/ad-service';
import { AD_CONFIG } from '@/config/ad-config';

/**
 * Coordinated App Startup Sequence.
 * Handles permissions, data scanning, and initial App Open ad.
 */
export function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const { scanForNewStatuses, isInitialScanComplete } = useGallery();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const initSequence = async () => {
      try {
        if (Capacitor.isNativePlatform()) {
          // 1. Hide native splash immediately for full JS control
          await NativeSplash.hide();
          
          // 2. Initial Setup
          await Filesystem.requestPermissions().catch(() => {});
          
          // 3. Scan Content
          const scanTask = scanForNewStatuses(true);
          setProgress(40);
          
          // 4. Initialize Ads
          await adService.init();
          adService.preloadAds();
          setProgress(70);
          
          await scanTask;
          setProgress(100);
          
          // 5. Coordinated Ad Entry
          // We wait up to 3 seconds for the ad to be ready
          const startTime = Date.now();
          let adShown = false;
          
          while (Date.now() - startTime < 3000) {
            adShown = await adService.triggerAppOpen();
            if (adShown) break;
            await new Promise(r => setTimeout(r, 300));
          }
        } else {
          await scanForNewStatuses(true);
          setProgress(100);
        }
      } catch (e) {
        console.error('Splash: Initialization failed', e);
        setProgress(100);
      }
    };

    initSequence();

    const safetyTimeout = setTimeout(() => {
      setProgress(100);
    }, AD_CONFIG.SETTINGS.SPLASH_TIMEOUT);

    return () => clearTimeout(safetyTimeout);
  }, [scanForNewStatuses]);

  useEffect(() => {
    if (progress >= 100 && isInitialScanComplete) {
      setTimeout(onFinish, 600);
    }
  }, [progress, isInitialScanComplete, onFinish]);

  return (
    <motion.div 
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-white"
    >
      <div className="relative flex flex-col items-center">
        <Logo size={80} className="mb-10 animate-pulse-glow" />
        
        <div className="w-56 h-1 bg-gray-100 rounded-full overflow-hidden mb-4">
          <motion.div 
            className="h-full bg-primary shadow-[0_0_10px_rgba(0,204,82,0.3)]"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        
        <div className="flex flex-col items-center gap-1">
          <p className="text-[8px] font-black tracking-[0.4em] text-primary uppercase">Neural Syncing...</p>
          <p className="text-[6px] text-muted-foreground font-bold tracking-widest uppercase">Archive Protocol v2.5.0</p>
        </div>
      </div>
    </motion.div>
  );
}
