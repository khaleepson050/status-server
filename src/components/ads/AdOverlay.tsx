"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, PlayCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AdOverlayProps {
  type: 'interstitial' | 'rewarded' | 'appOpen';
  isOpen: boolean;
  onClose: () => void;
  onReward?: () => void;
}

export function AdOverlay({ type, isOpen, onClose, onReward }: AdOverlayProps) {
  const [loading, setLoading] = useState(true);
  const [canClose, setCanClose] = useState(false);
  const [timer, setTimer] = useState(type === 'rewarded' ? 15 : 5);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      setCanClose(false);
      
      // Simulate ad video loading
      const loadTimer = setTimeout(() => {
        setLoading(false);
      }, 1200);

      // Countdown timer logic
      const countdown = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            clearInterval(countdown);
            setCanClose(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        clearTimeout(loadTimer);
        clearInterval(countdown);
      };
    } else {
      setTimer(type === 'rewarded' ? 15 : 5);
    }
  }, [isOpen, type]);

  const handleClose = () => {
    if (canClose) {
      if (type === 'rewarded' && onReward) onReward();
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[2000] bg-black flex flex-col items-center justify-center p-6 text-white"
        >
          {/* Close button with timer */}
          <div className="absolute top-8 right-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              disabled={!canClose}
              className={`rounded-full glass-button w-12 h-12 ${!canClose ? 'opacity-50' : 'bg-white/20'}`}
            >
              {canClose ? <X className="w-6 h-6" /> : <span className="text-xs font-mono">{timer}s</span>}
            </Button>
          </div>

          <div className="w-full max-w-sm flex flex-col items-center gap-6">
            {loading ? (
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-xs font-bold tracking-widest text-primary/60">Loading dynamic video...</p>
              </div>
            ) : (
              <>
                {/* Simulated Video Player Area */}
                <div className="w-full aspect-[9/16] glass-card rounded-3xl flex items-center justify-center relative overflow-hidden bg-white/5 border-white/10 shadow-2xl">
                  <div className="absolute top-4 left-4 px-3 py-1 bg-black/60 rounded-full text-[8px] tracking-[0.2em] font-bold z-10">
                    ADVERTISEMENT
                  </div>
                  
                  {/* Visual placeholder for video */}
                  <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-black/80" />
                  
                  <div className="flex flex-col items-center gap-4 z-10">
                    {type === 'rewarded' ? (
                      <div className="relative">
                        <PlayCircle className="w-24 h-24 text-primary animate-pulse" />
                        <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full" />
                      </div>
                    ) : (
                      <ShieldCheck className="w-24 h-24 text-accent" />
                    )}
                    
                    <div className="text-center px-8 mt-4">
                      <h4 className="text-2xl font-black mb-2 tracking-tight">Status Pro Max</h4>
                      <p className="text-[10px] text-white/50 leading-relaxed max-w-[200px] mx-auto">
                        Experience lightning fast status downloads with neural cloud encryption technology.
                      </p>
                    </div>
                  </div>

                  {/* App Install UI at bottom of ad */}
                  <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between p-4 glass rounded-2xl border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                        <ShieldCheck className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold">Status Server</p>
                        <p className="text-[8px] text-white/40">4.9 ★ 50M+ Downloads</p>
                      </div>
                    </div>
                    <Button size="sm" className="bg-primary text-primary-foreground text-[8px] font-black h-8 px-4 rounded-lg">
                      INSTALL
                    </Button>
                  </div>
                </div>

                <p className="text-[8px] text-white/30 tracking-[0.4em] uppercase">Powered by Applovin MAX network</p>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
