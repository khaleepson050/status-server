
"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Play, Pause, Volume2, VolumeX, Info } from 'lucide-react';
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
          className="fixed inset-0 z-[2000] bg-black flex flex-col items-center justify-center p-0 text-white overflow-hidden"
        >
          {/* Top Bar - Refined */}
          <div className="absolute top-8 left-6 right-6 flex justify-between items-center z-50">
            <div className="px-3 py-1 bg-white/10 backdrop-blur-xl rounded-full border border-white/10 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-[8px] font-black tracking-widest uppercase opacity-80">Promoted Protocol</span>
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleMute}
                className="rounded-full glass-button w-8 h-8"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={handleCloseAction}
                disabled={!canClose}
                className={`rounded-full glass-button w-8 h-8 transition-all ${!canClose ? 'bg-black/40' : 'bg-primary text-primary-foreground scale-110 shadow-lg shadow-primary/20'}`}
              >
                {canClose ? <X className="w-4 h-4" /> : <span className="text-[9px] font-mono font-bold">{timer}</span>}
              </Button>
            </div>
          </div>

          <div className="w-full h-full flex flex-col items-center justify-center">
            {loading ? (
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                <p className="text-[9px] font-black tracking-[0.4em] text-primary uppercase">Neural Loading...</p>
              </div>
            ) : (
              <div className="relative w-full h-full flex items-center justify-center p-6">
                <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-black/80" />
                
                <div className="relative z-10 flex flex-col items-center gap-6 text-center max-w-[280px]">
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-20 h-20 bg-primary/20 rounded-3xl flex items-center justify-center border border-primary/30 shadow-2xl animate-pulse-glow"
                  >
                    <Play className="w-8 h-8 text-primary fill-current ml-1" />
                  </motion.div>
                  
                  <div className="space-y-2">
                    <h4 className="text-2xl font-black tracking-tight leading-none">Elite Status Pro</h4>
                    <p className="text-[11px] text-white/60 leading-tight">
                      Experience the ultimate in high-fidelity status preservation with our premium neural archive.
                    </p>
                  </div>

                  <div className="w-full space-y-3">
                    <Button 
                      onClick={handleAdInstall}
                      className="w-full h-12 rounded-2xl bg-primary text-primary-foreground font-black shadow-2xl text-[11px] uppercase tracking-widest active:scale-95 transition-transform"
                    >
                      Install Now
                    </Button>
                    <div className="flex items-center justify-center gap-1.5 opacity-40">
                      <Info className="w-3 h-3" />
                      <span className="text-[8px] font-bold tracking-widest uppercase">Verified Secure</span>
                    </div>
                  </div>
                </div>

                {/* Progress Bar Container */}
                <div className="absolute bottom-12 left-8 right-8 space-y-4">
                  <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: type === 'rewarded' ? 15 : 5, ease: "linear" }}
                      className="h-full bg-primary"
                    />
                  </div>
                  <div className="flex justify-between items-center text-[7px] font-black tracking-[0.3em] text-white/30 uppercase">
                    <span>Neural Ads Network v2.5</span>
                    <span>HD Stream</span>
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
