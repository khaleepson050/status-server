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
  const { scanForNewStatuses, isInitialScanComplete } = useGallery();
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('Starting up...');

  useEffect(() => {
    const initSequence = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          await NativeSplashScreen.hide();
        } catch (e) {}
        
        setStatus('Checking Files...');
        await Filesystem.requestPermissions().catch(() => {});
        await LocalNotifications.requestPermissions().catch(() => {});
        
        await scanForNewStatuses(true);
        setStatus('Ready!');
        
        await adService.triggerAppOpen();
      } else {
        setStatus('Web View Active');
        await scanForNewStatuses(true);
      }
      setProgress(100);
    };

    initSequence();
  }, [scanForNewStatuses]);

  useEffect(() => {
    const safetyTimer = setTimeout(() => {
      if (progress < 100) setProgress(100);
    }, 8000);

    if (progress >= 100 && isInitialScanComplete) {
      const timer = setTimeout(onFinish, 600);
      return () => {
        clearTimeout(timer);
        clearTimeout(safetyTimer);
      };
    }
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 98) return prev;
        return prev + 1;
      });
    }, 40);

    return () => {
      clearInterval(interval);
      clearTimeout(safetyTimer);
    };
  }, [progress, isInitialScanComplete, onFinish]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-white"
    >
      <div className="relative mb-12">
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Logo size={80} />
        </motion.div>
      </div>

      <div className="w-64 space-y-4">
        <div className="flex justify-between items-end px-1">
          <span className="text-[10px] font-bold text-primary/70 uppercase tracking-widest">{status}</span>
          <span className="text-[12px] font-mono text-primary font-bold">{Math.round(progress)}%</span>
        </div>
        <div className="h-1 w-full bg-primary/5 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary"
            animate={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="absolute bottom-12 text-center opacity-40">
        <p className="text-[9px] font-bold tracking-widest uppercase">Version 2.5.0</p>
      </div>
    </motion.div>
  );
}