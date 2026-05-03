
"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from '@/components/ui/Logo';

export function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const duration = 2500; // 2.5 seconds
    const interval = 20;
    const step = 100 / (duration / interval);
    
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onFinish, 500);
          return 100;
        }
        return prev + step;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [onFinish]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: 'radial-gradient(circle at center, #1F2937 0%, #0B0E11 100%)'
      }}
    >
      {/* Centered Logo with Pulse */}
      <div className="relative mb-12">
        <motion.div
          animate={{ 
            scale: [1, 1.05, 1],
            opacity: [0.8, 1, 0.8]
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        >
          <Logo size={120} />
        </motion.div>
        
        {/* Decorative Ambient Ring */}
        <motion.div 
          className="absolute inset-0 rounded-full border border-primary/20"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </div>

      {/* Smart Loading Bar */}
      <div className="w-64 space-y-3">
        <div className="flex justify-between items-end">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60">System Initializing</span>
          <span className="text-[10px] font-mono text-primary">{Math.round(progress)}%</span>
        </div>
        <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
          <motion.div 
            className="h-full bg-primary shadow-[0_0_10px_rgba(0,255,102,0.5)]"
            style={{ width: `${progress}%` }}
            transition={{ ease: "linear" }}
          />
        </div>
      </div>

      {/* Futuristic Footer */}
      <div className="absolute bottom-12 text-center">
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 0.4, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-[8px] font-light uppercase tracking-[0.6em] text-foreground"
        >
          Powered by AI Technology
        </motion.p>
        <div className="mt-4 flex gap-1 justify-center">
          {[1, 2, 3].map(i => (
            <motion.div 
              key={i}
              className="w-1 h-1 rounded-full bg-primary/30"
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
