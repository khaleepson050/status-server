
"use client"

import React from 'react';
import { usePremium } from '@/hooks/use-premium';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export function AdBanner({ className }: { className?: string }) {
  const { isAdsRemoved } = usePremium();

  // Hide ads if either permanent premium or rewarded premium is active
  if (isAdsRemoved()) return null;

  return (
    <div className={cn(
      "w-full h-20 glass-card flex items-center justify-center relative overflow-hidden my-4 border-dashed border-white/20",
      className
    )}>
      <div className="absolute top-0 right-0 p-1 bg-white/10 rounded-bl-lg text-[8px] text-muted-foreground uppercase tracking-widest">
        Sponsored
      </div>
      <div className="flex flex-col items-center gap-1">
        <span className="text-xs font-bold text-white/50">APPLOVIN MAX AD UNIT</span>
        <Link href="/premium" className="text-[10px] text-primary underline cursor-pointer hover:text-accent transition-colors">
          Remove ads with PRO or Watch Video
        </Link>
      </div>
    </div>
  );
}
