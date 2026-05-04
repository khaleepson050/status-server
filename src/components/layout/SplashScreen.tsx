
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

export function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const { scanForNewStatuses, isInitialScanComplete } = useGallery();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const init = async () => {
      if (Capacitor.isNativePlatform()) {
        await NativeSplash.hide();
        await Filesystem.requestPermissions().catch(() => {});
        await scanForNewStatuses(true);
        
        // Coordination with App Open Ad
        const adShown = await adService.triggerAppOpen();
        if (!adShown) {
          // If no ad, wait a bit for smoother transition
          await new Promise(r => setTimeout(r, 800));
        }
      } else {
        await scanForNewStatuses(true);
      }
      setProgress(100);
    };

    init();

    const safety = setTimeout(() => {
      setProgress(100);
    }, AD_CONFIG.SETTINGS.SPLASH_TIMEOUT);

    return () => clearTimeout(safety);
  }, [scanForNewStatuses]);

  useEffect(() => {
    if (progress >= 100 && isInitialScanComplete) {
      setTimeout(onFinish, 500);
    }
  }, [progress, isInitialScanComplete, onFinish]);

  return (
    <motion.div 
      exit={{ opacity: 0, scale: 1.1 }}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-white"
    >
      <Logo size={80} className="mb-8 animate-pulse" />
      <div className="w-48 h-1 bg-gray-100 rounded-full overflow-hidden">
        <motion.div 
          className="h-full bg-primary"
          animate={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-4 text-[10px] font-bold tracking-widest text-primary/40 uppercase">Archiving Memories...</p>
    </motion.div>
  );
}
