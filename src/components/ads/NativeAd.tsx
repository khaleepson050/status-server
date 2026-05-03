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
      <div className="p-4 bg-gradient-to-br from-primary/5 to-transparent">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <Star className="w-4 h-4 text-primary fill-current" />
            </div>
            <div>
              <h5 className="text-[10px] font-bold leading-none">Sponsored ad</h5>
              <div className="flex gap-0.5 mt-0.5">
                {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-2 h-2 text-primary fill-current" />)}
              </div>
            </div>
          </div>
          <div className="px-1.5 py-0.5 bg-primary/20 text-primary text-[8px] font-black rounded-sm tracking-widest">AD</div>
        </div>

        <div className="aspect-[4/3] bg-black/20 rounded-2xl mb-3 flex flex-col items-center justify-center text-center p-4">
           <h6 className="text-xs font-bold mb-1">Elite status pro</h6>
           <p className="text-[8px] text-muted-foreground">Download the #1 status saver with AI enhancement.</p>
        </div>

        <Button className="w-full h-10 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary text-[10px] font-bold border border-primary/20 group">
          Install now
          <ExternalLink className="w-3 h-3 ml-2 group-hover:translate-x-0.5 transition-transform" />
        </Button>
      </div>
    </motion.div>
  );
}
