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
      className="relative mb-4 break-inside-avoid glass-card rounded-3xl overflow-hidden border border-primary/10"
    >
      <div className="relative">
        {/* Ad Tag Overlay - Similar to Video Icon position */}
        <div className="absolute top-4 right-4 z-10">
          <div className="px-2 py-0.5 bg-black/40 backdrop-blur-md text-white text-[8px] font-black rounded-full tracking-widest border border-white/10">
            Ad
          </div>
        </div>

        {/* Main Content Area - Matching StatusCard proportions */}
        <div className="aspect-[9/14] bg-gradient-to-br from-primary/10 via-background to-accent/5 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-4 shadow-lg">
            <Star className="w-8 h-8 text-primary fill-current" />
          </div>
          
          <h5 className="text-sm font-black mb-1 tracking-tight">Elite status pro</h5>
          <div className="flex gap-0.5 mb-3">
            {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-2.5 h-2.5 text-primary fill-current" />)}
          </div>
          
          <p className="text-[10px] text-muted-foreground leading-relaxed mb-6 px-2">
            Download the #1 status saver with AI enhancement protocols for your device.
          </p>

          <Button className="w-full h-12 rounded-2xl bg-primary text-primary-foreground text-[10px] font-bold shadow-lg group">
            Install now
            <ExternalLink className="w-3 h-3 ml-2 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>

        {/* Footer info inside card */}
        <div className="p-3 bg-black/5 flex items-center justify-between border-t border-white/5">
          <span className="text-[8px] font-bold text-muted-foreground tracking-widest uppercase">Sponsored</span>
          <span className="text-[8px] font-mono text-primary/60">v2.5.0-ad</span>
        </div>
      </div>
    </motion.div>
  );
}
