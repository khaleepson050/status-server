"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { Capacitor } from '@capacitor/core';
import { AD_CONFIG } from '@/config/ad-config';

interface AdOverlayProps {
  type: 'interstitial' | 'rewarded' | 'appOpen';
  isOpen: boolean;
  onClose: () => void;
  onReward?: () => void;
}

export function AdOverlay({ type, isOpen, onClose, onReward }: AdOverlayProps) {
  const [loading, setLoading] = useState(true);
  const [canClose, setCanClose] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [timer, setTimer] = useState(type === 'rewarded' ? 15 : 5);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      setCanClose(false);
      setIsPlaying(true);
      
      const loadTimer = setTimeout(async () => {
        setLoading(false);
        if (Capacitor.isNativePlatform()) {
          await FirebaseAnalytics.logEvent({
            name: 'ad_impression',
            params: {
              ad_platform: 'applovin_max',
              ad_unit_id: type === 'rewarded' ? AD_CONFIG.UNIT_IDS.REWARDED : AD_CONFIG.UNIT_IDS.INTERSTITIAL,
              ad_format: type,
              estimated_ecpm: type === 'rewarded' ? 12.50 : 4.20
            }
          });
        }
      }, 1200);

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

  const handleCloseAction = () => {
    if (canClose) {
      if (type === 'rewarded' && onReward) onReward();
      onClose();
    }
  };

  const handleAdInstall = async () => {
    if (Capacitor.isNativePlatform()) {
      await FirebaseAnalytics.logEvent({
        name: 'ad_click',
        params: {
          ad_platform: 'applovin_max',
          ad_format: type,
          ad_unit_id: type === 'rewarded' ? AD_CONFIG.UNIT_IDS.REWARDED : 
                   type === 'appOpen' ? AD_CONFIG.UNIT_IDS.APP_OPEN : 
                   AD_CONFIG.UNIT_IDS.INTERSTITIAL
        }
      });
    }
    window.open('https://play.google.com/store', '_blank');
  };

  const toggleMute = () => setIsMuted(!isMuted);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[2000] bg-black flex flex-col items-center justify-center p-0 text-white"
        >
          <div className="absolute top-6 left-5 right-5 flex justify-between items-center z-50">
            <div className="px-2 py-0.5 bg-black/40 backdrop-blur-md rounded-full border border-white/10 flex items-center gap-1.5">
              <div className="w-1 h-1 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[7px] font-black tracking-widest uppercase">Video ad</span>
            </div>
            
            <div className="flex gap-1.5">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleMute}
                className="rounded-full glass-button w-9 h-9"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={handleCloseAction}
                disabled={!canClose}
                className={`rounded-full glass-button w-9 h-9 transition-all ${!canClose ? 'opacity-50' : 'bg-white/20'}`}
              >
                {canClose ? <X className="w-4 h-4" /> : <span className="text-[9px] font-mono">{timer}s</span>}
              </Button>
            </div>
          </div>

          <div className="w-full h-full flex flex-col items-center justify-center">
            {loading ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-[8px] font-bold tracking-widest text-primary/60">Loading neural stream...</p>
              </div>
            ) : (
              <div className="relative w-full h-full flex items-center justify-center">
                <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-black" />
                
                <div className="relative z-10 flex flex-col items-center gap-5 px-6 text-center">
                  <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center border border-primary/30 animate-pulse-glow">
                    {isPlaying ? <Pause className="w-7 h-7 text-primary fill-current" /> : <Play className="w-7 h-7 text-primary fill-current" />}
                  </div>
                  
                  <div>
                    <h4 className="text-xl font-black mb-1 tracking-tight">Status saver pro</h4>
                    <p className="text-[10px] text-white/60 max-w-[180px] mx-auto leading-tight">
                      Experience high-fidelity status preservation with our advanced neural archive system.
                    </p>
                  </div>

                  <Button 
                    onClick={handleAdInstall}
                    className="h-11 px-8 rounded-xl bg-primary text-primary-foreground font-bold shadow-2xl text-[10px]"
                  >
                    Install now
                  </Button>
                </div>

                <div className="absolute bottom-10 left-6 right-6 space-y-3">
                  <div className="h-0.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: type === 'rewarded' ? 15 : 5, ease: "linear" }}
                      className="h-full bg-primary"
                    />
                  </div>
                  <div className="flex justify-between items-center text-[6px] font-bold tracking-widest text-white/40 uppercase">
                    <span>Neural advertising network</span>
                    <span>HD Audio</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}