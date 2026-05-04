
"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from '@/components/ui/Logo';
import { SplashScreen as NativeSplashScreen } from '@capacitor/splash-screen';
import { Filesystem } from '@capacitor/filesystem';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

export function SplashScreen({ onFinish, isDark }: { onFinish: () => void, isDark?: boolean }) {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Initializing Core');

  useEffect(() => {
    // Hide native splash immediately to show our web splash
    if (Capacitor.isNativePlatform()) {
      NativeSplashScreen.hide().catch(() => {});
    }

    const duration = 2000; // 2 seconds
    const intervalTime = 30;
    const step = 100 / (duration / intervalTime);
    
    const checkPermissions = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          setStatusText('Requesting Protocols');
          await Filesystem.requestPermissions().catch(() => {});
          await LocalNotifications.requestPermissions().catch(() => {});
          setStatusText('Neural Link Established');
        } catch (e) {
          console.warn('Permission protocol failed', e);
        }
      }
    };

    checkPermissions();

    const timer = setInterval(() => {
      setProgress(prev => {
        const next = prev + step;
        if (next >= 100) {
          clearInterval(timer);
          setTimeout(onFinish, 200);
          return 100;
        }
        
        if (next > 30 && next < 60) setStatusText('Scanning Local Media');
        if (next > 60 && next < 90) setStatusText('Optimizing Archive');
        if (next > 90) setStatusText('System Ready');

        return next;
      });
    }, intervalTime);

    // Fallback safety: Always finish after 4 seconds max
    const safetyTimer = setTimeout(() => {
      onFinish();
    }, 4000);

    return () => {
      clearInterval(timer);
      clearTimeout(safetyTimer);
    };
  }, [onFinish]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: isDark 
          ? 'radial-gradient(circle at center, #1F2937 0%, #0B0E11 100%)' 
          : 'radial-gradient(circle at center, #F3F4F6 0%, #FFFFFF 100%)'
      }}
    >
      <div className="relative mb-10">
        <motion.div
          animate={{ 
            scale: [1, 1.03, 1],
            opacity: [0.9, 1, 0.9]
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        >
          <Logo size={80} />
        </motion.div>
        
        <motion.div 
          className="absolute inset-0 rounded-full border border-primary/20"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.4, opacity: 0.2 }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </div>

      <div className="w-56 space-y-2.5">
        <div className="flex justify-between items-end">
          <span className="text-[7px] font-black tracking-[0.3em] text-primary/60 uppercase">{statusText}</span>
          <span className="text-[9px] font-mono text-primary">{Math.round(progress)}%</span>
        </div>
        <div className={`h-0.5 w-full rounded-full overflow-hidden border ${isDark ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'}`}>
          <motion.div 
            className="h-full bg-primary shadow-[0_0_10px_rgba(0,204,82,0.4)]"
            style={{ width: `${progress}%` }}
            transition={{ ease: "linear" }}
          />
        </div>
      </div>

      <div className="absolute bottom-10 text-center">
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 0.3, y: 0 }}
          transition={{ delay: 0.3 }}
          className={`text-[6px] font-light tracking-[0.6em] ${isDark ? 'text-white' : 'text-black'} uppercase`}
        >
          Neural Status Preservation Protocol
        </motion.p>
      </div>
    </motion.div>
  );
}
