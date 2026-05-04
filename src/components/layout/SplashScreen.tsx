
"use client"

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Logo } from '@/components/ui/Logo';
import { SplashScreen as NativeSplashScreen } from '@capacitor/splash-screen';
import { Filesystem } from '@capacitor/filesystem';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

export function SplashScreen({ onFinish, isDark }: { onFinish: () => void, isDark?: boolean }) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('Initializing...');

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      NativeSplashScreen.hide().catch(() => {});
    }

    const initSequence = async () => {
      if (Capacitor.isNativePlatform()) {
        setStatus('Requesting Permissions');
        await Filesystem.requestPermissions().catch(() => {});
        await LocalNotifications.requestPermissions().catch(() => {});
      }
      
      const duration = 2500;
      const interval = 20;
      const step = 100 / (duration / interval);
      
      const timer = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(timer);
            setTimeout(onFinish, 300);
            return 100;
          }
          if (prev > 40 && prev < 80) setStatus('Scanning Media');
          if (prev >= 80) setStatus('Finalizing Protocol');
          return prev + step;
        });
      }, interval);

      return () => clearInterval(timer);
    };

    initSequence();
  }, [onFinish]);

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
          <span className="text-[10px] font-mono text-primary">{Math.round(progress)}%</span>
        </div>
        <div className="h-0.5 w-full bg-primary/10 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary shadow-[0_0_8px_rgba(0,204,82,0.5)]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="absolute bottom-12 text-center opacity-30">
        <p className="text-[6px] font-bold tracking-[0.5em] uppercase">Powered by High Fidelity Neural Link</p>
      </div>
    </motion.div>
  );
}
