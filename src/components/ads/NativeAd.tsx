"use client"

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Star, Play, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePremium } from '@/hooks/use-premium';
import Image from 'next/image';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { Capacitor } from '@capacitor/core';
import { AD_CONFIG } from '@/config/ad-config';

export function NativeAd() {
  const { isAdsRemoved } = usePremium();
  const [adType, setAdType] = useState<'image' | 'video' | 'app'>('app');

  useEffect(() => {
    const types: ('image' | 'video' | 'app')[] = ['image', 'video', 'app'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    setAdType(randomType);
  }, []);

  const handleAdClick = async () => {
    if (Capacitor.isNativePlatform()) {
      await FirebaseAnalytics.logEvent({
        name: 'ad_clicked',
        params: {
          type: 'native',
          ad_variant: adType,
          unit_id: AD_CONFIG.UNIT_IDS.NATIVE
        }
      });
    }
  };

  if (isAdsRemoved()) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative mb-2 break-inside-avoid"
    >
      <div className="relative overflow-hidden glass-card rounded-xl border border-primary/10 flex flex-col w-full">
        <div className="absolute top-2 right-2 z-20">
          <div className="px-1.5 py-0.5 bg-black/40 backdrop-blur-md text-white text-[6px] font-bold rounded-full tracking-widest border border-white/10 uppercase">
            Ad
          </div>
        </div>

        {adType === 'image' && (
          <div className="relative w-full aspect-[3/4] overflow-hidden">
            <Image 
              src="https://picsum.photos/seed/ad-img/300/400" 
              alt="Sponsored" 
              fill 
              className="object-cover opacity-90"
              data-ai-hint="product advertisement"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-transparent to-transparent flex flex-col justify-end p-3">
              <h5 className="text-white text-[10px] font-black mb-1.5 tracking-tight">Premium archive</h5>
              <Button 
                onClick={handleAdClick}
                className="w-full h-8 rounded-lg bg-primary text-primary-foreground text-[8px] font-bold"
              >
                Install now
              </Button>
            </div>
          </div>
        )}

        {adType === 'video' && (
          <div className="relative w-full aspect-[3/4] bg-black/40 flex flex-col items-center justify-center p-3">
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-full glass flex items-center justify-center text-primary border border-primary/30 mb-2 animate-pulse-glow">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </div>
              <h5 className="text-white text-[10px] font-black mb-0.5 tracking-tight">Status Pro Max</h5>
              <p className="text-[7px] text-white/50 mb-3 px-2 line-clamp-2">High-fidelity preservation with AI enhancement.</p>
              <Button 
                onClick={handleAdClick}
                className="w-full h-8 rounded-lg bg-accent text-accent-foreground text-[8px] font-bold"
              >
                Watch video
              </Button>
            </div>
            <Image 
              src="https://picsum.photos/seed/ad-vid/300/400" 
              alt="Background" 
              fill 
              className="object-cover opacity-20 pointer-events-none"
              data-ai-hint="abstract tech"
            />
          </div>
        )}

        {adType === 'app' && (
          <div className="flex-1 bg-gradient-to-br from-primary/10 via-background to-accent/10 flex flex-col items-center justify-center p-4 text-center min-h-[180px]">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center mb-2.5 border border-primary/10">
              <Star className="w-5 h-5 text-primary fill-current" />
            </div>
            
            <h5 className="text-[10px] font-black mb-0.5 tracking-tight">Elite status pro</h5>
            <div className="flex gap-0.5 mb-2.5">
              {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-2 h-2 text-primary fill-current" />)}
            </div>
            
            <Button 
              onClick={handleAdClick}
              className="w-full h-9 rounded-lg bg-primary text-primary-foreground text-[8px] font-bold shadow-md"
            >
              Install now
              <ExternalLink className="w-2.5 h-2.5 ml-1.5" />
            </Button>
            
            <div className="mt-3 pt-2 border-t border-black/5 w-full flex items-center justify-between">
              <span className="text-[6px] font-bold text-muted-foreground uppercase">Sponsored</span>
              <span className="text-[6px] font-mono text-primary/60">Verified</span>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}