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

  // Randomly select ad type on mount to simulate a real ad network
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
      className="relative mb-4 break-inside-avoid"
    >
      <div className="relative overflow-hidden glass-card rounded-3xl border border-primary/10 flex flex-col w-full h-full">
        {/* Ad label overlay */}
        <div className="absolute top-3 right-3 z-20">
          <div className="px-2 py-0.5 bg-black/40 backdrop-blur-md text-white text-[8px] font-bold rounded-full tracking-widest border border-white/10 uppercase">
            Ad
          </div>
        </div>

        {/* Image Type Ad */}
        {adType === 'image' && (
          <div className="relative w-full overflow-hidden">
            <div className="aspect-[3/4.5] relative">
              <Image 
                src="https://picsum.photos/seed/ad-img/400/600" 
                alt="Sponsored content" 
                fill 
                className="object-cover opacity-90"
                data-ai-hint="product advertisement"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex flex-col justify-end p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-1 bg-primary/20 rounded-md border border-primary/30">
                    <ShieldCheck className="w-3 h-3 text-primary" />
                  </div>
                  <span className="text-[8px] font-bold text-white/60 tracking-widest uppercase">Verified offer</span>
                </div>
                <h5 className="text-white text-xs font-black mb-2 tracking-tight">Premium archive tool</h5>
                <Button 
                  onClick={handleAdClick}
                  className="w-full h-10 rounded-xl bg-primary text-primary-foreground text-[10px] font-bold shadow-lg"
                >
                  Install now
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Video Type Ad */}
        {adType === 'video' && (
          <div className="relative w-full aspect-[3/4.5] bg-black/40 flex flex-col items-center justify-center p-4">
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-full glass flex items-center justify-center text-primary border border-primary/30 mb-4 animate-pulse-glow">
                <Play className="w-6 h-6 fill-current ml-1" />
              </div>
              <h5 className="text-white text-xs font-black mb-1 tracking-tight">Status Pro Max</h5>
              <p className="text-[8px] text-white/50 mb-4 px-4 line-clamp-2">Experience high-fidelity status preservation with AI enhancement.</p>
              <Button 
                onClick={handleAdClick}
                className="w-full h-10 rounded-xl bg-accent text-accent-foreground text-[10px] font-bold shadow-lg"
              >
                Watch video
              </Button>
            </div>
            {/* Background Image for Video ad context */}
            <Image 
              src="https://picsum.photos/seed/ad-vid/400/600" 
              alt="Video background" 
              fill 
              className="object-cover opacity-20 pointer-events-none"
              data-ai-hint="abstract tech"
            />
          </div>
        )}

        {/* App Install Type Ad */}
        {adType === 'app' && (
          <div className="flex-1 bg-gradient-to-br from-primary/10 via-background to-accent/10 flex flex-col items-center justify-center p-5 text-center min-h-[250px]">
            <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-4 shadow-sm border border-primary/10">
              <Star className="w-8 h-8 text-primary fill-current" />
            </div>
            
            <h5 className="text-sm font-black mb-1 tracking-tight">Elite status pro</h5>
            <div className="flex gap-0.5 mb-3">
              {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-2.5 h-2.5 text-primary fill-current" />)}
            </div>
            
            <p className="text-[9px] text-muted-foreground leading-tight mb-5 px-2">
              Get the best high-fidelity status tool for your device today.
            </p>

            <Button 
              onClick={handleAdClick}
              className="w-full h-11 rounded-xl bg-primary text-primary-foreground text-[10px] font-bold shadow-md group"
            >
              Install now
              <ExternalLink className="w-3 h-3 ml-2 group-hover:translate-x-0.5 transition-transform" />
            </Button>
            
            <div className="mt-4 pt-3 border-t border-black/5 w-full flex items-center justify-between">
              <span className="text-[7px] font-bold text-muted-foreground tracking-widest uppercase">Sponsored content</span>
              <span className="text-[7px] font-mono text-primary/60 uppercase">Verified</span>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
