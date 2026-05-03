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
      <div className="relative overflow-hidden glass-card rounded-3xl border border-primary/10">
        {/* Ad tag overlay */}
        <div className="absolute top-3 right-3 z-10">
          <div className="px-2 py-0.5 bg-black/40 backdrop-blur-md text-white text-[8px] font-bold rounded-full tracking-widest border border-white/10">
            Ad
          </div>
        </div>

        {/* Main content area - matching status card proportions better */}
        <div className="aspect-[3/4] bg-gradient-to-br from-primary/5 via-background to-accent/5 flex flex-col items-center justify-center p-4 text-center">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-2 shadow-sm">
            <Star className="w-6 h-6 text-primary fill-current" />
          </div>
          
          <h5 className="text-[10px] font-black mb-0.5 tracking-tight">Elite status pro</h5>
          <div className="flex gap-0.5 mb-2">
            {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-2 h-2 text-primary fill-current" />)}
          </div>
          
          <p className="text-[9px] text-muted-foreground leading-tight mb-3 px-1">
            Get the best status tool for your device today.
          </p>

          <Button className="w-full h-8 rounded-xl bg-primary text-primary-foreground text-[9px] font-bold shadow-md group">
            Install now
            <ExternalLink className="w-2.5 h-2.5 ml-1 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>

        {/* Footer info inside card */}
        <div className="px-3 py-1.5 bg-black/5 flex items-center justify-between border-t border-white/5">
          <span className="text-[7px] font-bold text-muted-foreground tracking-widest uppercase">Sponsored</span>
          <span className="text-[7px] font-mono text-primary/60">v2.5.0</span>
        </div>
      </div>
    </motion.div>
  );
}
