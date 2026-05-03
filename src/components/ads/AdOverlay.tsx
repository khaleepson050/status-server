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
      
      const loadTimer = setTimeout(() => {
        setLoading(false);
      }, 1000);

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
          <div className="absolute top-8 right-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              disabled={!canClose}
              className={`rounded-full glass-button ${!canClose ? 'opacity-50' : 'bg-white/20'}`}
            >
              {canClose ? <X className="w-6 h-6" /> : <span className="text-xs font-mono">{timer}s</span>}
            </Button>
          </div>

          <div className="w-full max-w-sm flex flex-col items-center gap-6">
            {loading ? (
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-xs font-bold tracking-widest text-primary/60">Loading advertisement...</p>
              </div>
            ) : (
              <>
                <div className="w-full aspect-square glass-card rounded-3xl flex items-center justify-center relative overflow-hidden bg-white/5 border-white/10">
                  <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/40 rounded-full text-[8px] tracking-[0.2em] font-bold">SPONSORED</div>
                  <div className="flex flex-col items-center gap-4">
                    {type === 'rewarded' ? <PlayCircle className="w-20 h-20 text-primary" /> : <ShieldCheck className="w-20 h-20 text-accent" />}
                    <div className="text-center px-6">
                      <h4 className="text-xl font-bold mb-2">High fidelity protocol</h4>
                      <p className="text-[10px] text-white/50 leading-relaxed">Experience next-generation status archiving. Upgrade now for premium features and encrypted cloud storage.</p>
                    </div>
                  </div>
                </div>

                <Button className="w-full h-14 rounded-2xl bg-primary text-primary-foreground font-black text-xs tracking-[0.2em]">
                  INSTALL NOW
                </Button>
                
                <p className="text-[8px] text-white/30 tracking-widest uppercase">Applovin MAX verified partner</p>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
