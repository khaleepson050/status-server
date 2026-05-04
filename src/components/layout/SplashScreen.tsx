"use client"

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Logo } from '@/components/ui/Logo';
import { SplashScreen as NativeSplashScreen } from '@capacitor/splash-screen';
import { Filesystem } from '@capacitor/filesystem';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';
import { useGallery } from '@/context/GalleryContext';

export function SplashScreen({ onFinish, isDark }: { onFinish: () => void, isDark?: boolean }) {
  const { scanForNewStatuses, isInitialScanComplete } = useGallery();
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('Initializing...');

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      NativeSplashScreen.hide().catch(() => {});
    }

    const initSequence = async () => {
      if (Capacitor.isNativePlatform()) {
        setStatus('Syncing Protocols');
        await Filesystem.requestPermissions().catch(() => {});
        await LocalNotifications.requestPermissions().catch(() => {});
        // Trigger initial scan and wait for it
        await scanForNewStatuses(true);
      } else {
        // Fallback for browser
        setTimeout(() => setProgress(100), 1000);
      }
    };

    initSequence();
  }, [scanForNewStatuses]);

  useEffect(() => {
    if (isInitialScanComplete || progress >= 100) {
      const timer = setTimeout(onFinish, 500);
      return () => clearTimeout(timer);
    }
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) return prev;
        return prev + 2;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isInitialScanComplete, progress, onFinish]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-background"
    >
      <div className="relative mb-12">
        <motion.div
          animate={{ scale: [1, 1.05, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Logo size={90} />
        </motion.div>
        <div className="absolute -inset-4 border border-primary/20 rounded-full animate-ping opacity-20" />
      </div>

      <div className="w-48 space-y-3">
        <div className="flex justify-between items-end px-1">
          <span className="text-[7px] font-black tracking-widest text-primary/60 uppercase">{status}</span>
          <span className="text-[10px] font-mono text-primary">{Math.round(isInitialScanComplete ? 100 : progress)}%</span>
        </div>
        <div className="h-0.5 w-full bg-primary/10 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary shadow-[0_0_8px_rgba(0,204,82,0.5)]"
            animate={{ width: isInitialScanComplete ? "100%" : `${progress}%` }}
          />
        </div>
      </div>

      <div className="absolute bottom-12 text-center opacity-30">
        <p className="text-[6px] font-bold tracking-[0.5em] uppercase">Powered by Status Server Core</p>
      </div>
    </motion.div>
  );
}