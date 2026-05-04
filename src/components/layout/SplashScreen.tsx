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
    if (Capacitor.isNativePlatform()) {
      NativeSplashScreen.hide();
    }

    const duration = 2500;
    const interval = 20;
    const step = 100 / (duration / interval);
    
    const checkPermissions = async () => {
      if (Capacitor.isNativePlatform()) {
        setStatusText('Requesting Protocols');
        await Filesystem.requestPermissions();
        await LocalNotifications.requestPermissions();
        setStatusText('Neural Link Established');
      }
    };

    checkPermissions();

    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onFinish, 400);
          return 100;
        }
        
        if (prev > 30 && prev < 60) setStatusText('Scanning Local Media');
        if (prev > 60 && prev < 90) setStatusText('Optimizing Archive');
        if (prev > 90) setStatusText('System Ready');

        return prev + step;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [onFinish]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: isDark 
          ? 'radial-gradient(circle at center, #1F2937 0%, #0B0E11 100%)' 
          : 'radial-gradient(circle at center, #F3F4F6 0%, #FFFFFF 100%)'
      }}
    >
      <div className="relative mb-12">
        <motion.div
          animate={{ 
            scale: [1, 1.05, 1],
            opacity: [0.8, 1, 0.8]
          }}
          transition={{ 
            duration: 1.5, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        >
          <Logo size={100} />
        </motion.div>
        
        <motion.div 
          className="absolute inset-0 rounded-full border border-primary/20"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.5, opacity: 0.3 }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      </div>

      <div className="w-64 space-y-3">
        <div className="flex justify-between items-end">
          <span className="text-[8px] font-black tracking-[0.3em] text-primary/60 uppercase">{statusText}</span>
          <span className="text-[10px] font-mono text-primary">{Math.round(progress)}%</span>
        </div>
        <div className={`h-1 w-full rounded-full overflow-hidden border ${isDark ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'}`}>
          <motion.div 
            className="h-full bg-primary shadow-[0_0_15px_rgba(0,204,82,0.5)]"
            style={{ width: `${progress}%` }}
            transition={{ ease: "linear" }}
          />
        </div>
      </div>

      <div className="absolute bottom-12 text-center">
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 0.4, y: 0 }}
          transition={{ delay: 0.5 }}
          className={`text-[7px] font-light tracking-[0.6em] ${isDark ? 'text-white' : 'text-black'} uppercase`}
        >
          Neural Status Preservation Protocol
        </motion.p>
      </div>
    </motion.div>
  );
}
