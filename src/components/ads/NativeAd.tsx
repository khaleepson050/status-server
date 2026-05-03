"use client"

import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePremium } from '@/hooks/use-premium';

export function NativeAd() {
  const { isAdsRemoved } = usePremium();

  if (isAdsRemoved()) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative mb-4 break-inside-avoid"
    >
      <div className="relative overflow-hidden glass-card rounded-3xl border border-primary/10 aspect-[3/4.5] flex flex-col">
        {/* Ad tag overlay */}
        <div className="absolute top-3 right-3 z-10">
          <div className="px-2 py-0.5 bg-black/40 backdrop-blur-md text-white text-[8px] font-bold rounded-full tracking-widest border border-white/10 uppercase">
            Ad
          </div>
        </div>

        {/* Main content area */}
        <div className="flex-1 bg-gradient-to-br from-primary/10 via-background to-accent/10 flex flex-col items-center justify-center p-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center mb-4 shadow-sm">
            <Star className="w-8 h-8 text-primary fill-current" />
          </div>
          
          <h5 className="text-sm font-black mb-1 tracking-tight">Elite status pro</h5>
          <div className="flex gap-0.5 mb-3">
            {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-2.5 h-2.5 text-primary fill-current" />)}
          </div>
          
          <p className="text-[10px] text-muted-foreground leading-tight mb-4 px-2">
            Get the best high-fidelity status tool for your device today.
          </p>

          <Button className="w-full h-10 rounded-xl bg-primary text-primary-foreground text-[10px] font-bold shadow-md group">
            Install now
            <ExternalLink className="w-3 h-3 ml-2 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>

        {/* Footer info inside card */}
        <div className="px-4 py-2 bg-black/5 flex items-center justify-between border-t border-white/5">
          <span className="text-[7px] font-bold text-muted-foreground tracking-widest uppercase">Sponsored content</span>
          <span className="text-[7px] font-mono text-primary/60 uppercase">Verified</span>
        </div>
      </div>
    </motion.div>
  );
}
