"use client"

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Logo } from '@/components/ui/Logo';
import { SplashScreen as NativeSplash } from '@capacitor/splash-screen';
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
          
          // 2. Initial Data Sync & Ad Preload
          setProgress(20);
          
          // Pre-initialize Ads
          await adService.init();
          setProgress(40);
          
          // 3. Scan Content (WhatsAppService handles permissions internally)
          const scanTask = scanForNewStatuses(true);
          setProgress(60);
          
          adService.preloadAds();
          setProgress(80);
          
          await scanTask;
          setProgress(100);
          
          // 4. Coordinated Ad Entry
          // Wait up to 3.5 seconds for the ad to be ready
          const startTime = Date.now();
          let adShown = false;
          
          while (Date.now() - startTime < 3500) {
            adShown = await adService.triggerAppOpen();
            if (adShown) break;
            await new Promise(r => setTimeout(r, 400));
          }
        } else {
          // Browser simulation
          await scanForNewStatuses(true);
          setProgress(100);
        }
      } catch (e) {
        console.error('Splash Protocol Failure:', e);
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
      // Small delay for smooth exit
      const timer = setTimeout(onFinish, 800);
      return () => clearTimeout(timer);
    }
  }, [progress, isInitialScanComplete, onFinish]);

  return (
    <motion.div 
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-white"
    >
      <div className="relative flex flex-col items-center">
        <Logo size={90} className="mb-12 animate-pulse-glow" />
        
        <div className="w-64 h-1.5 bg-gray-100 rounded-full overflow-hidden mb-6">
          <motion.div 
            className="h-full bg-primary shadow-[0_0_15px_rgba(0,204,82,0.4)]"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8 }}
          />
        </div>
        
        <div className="flex flex-col items-center gap-1.5">
          <p className="text-[9px] font-black tracking-[0.5em] text-primary uppercase animate-pulse">Neural Linking...</p>
          <p className="text-[7px] text-muted-foreground font-bold tracking-widest uppercase opacity-60">Archive Protocol v2.5.0-Release</p>
        </div>
      </div>
      
      {/* Footer Info */}
      <div className="absolute bottom-12 text-center">
        <p className="text-[6px] font-black text-gray-300 tracking-[0.8em] uppercase">Powered by Status Server Core</p>
      </div>
    </motion.div>
  );
}