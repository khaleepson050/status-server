"use client"

import React, { useEffect, useState } from 'react';
import { usePremium } from '@/hooks/use-premium';
import { cn } from '@/lib/utils';
import { AD_CONFIG } from '@/config/ad-config';

export function AdBanner({ className }: { className?: string }) {
  const { isAdsRemoved } = usePremium();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Small delay to simulate ad loading
    const timer = setTimeout(() => {
      setIsVisible(!isAdsRemoved());
    }, 500);
    return () => clearTimeout(timer);
  }, [isAdsRemoved]);

  if (!isVisible) return null;

  return (
    <div className={cn(
      "w-full h-16 glass-card flex items-center justify-center relative overflow-hidden my-4 border-primary/20 bg-primary/5",
      className
    )}>
      <div className="absolute top-0 right-0 px-2 py-0.5 bg-primary/20 rounded-bl-lg text-[8px] text-primary font-black tracking-widest uppercase">
        Sponsored
      </div>
      <div className="flex flex-col items-center gap-1">
        <span className="text-[10px] font-bold text-white/40 tracking-widest uppercase">AppLovin MAX banner unit</span>
        <div className="h-0.5 w-12 bg-primary/30 rounded-full" />
      </div>
      
      {/* Decorative shimmer effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
    </div>
  );
}
