
"use client"

import React from 'react';
import { Crown, Zap } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function Header() {
  return (
    <header className="sticky top-8 left-0 right-0 z-50 px-6 py-4 glass backdrop-blur-xl border-b border-white/10 mb-6">
      <div className="max-w-4xl mx-auto flex justify-between items-center">
        <div>
          <Link href="/">
            <h1 className="text-2xl font-bold font-headline tracking-tighter text-shadow-glow">
              STATUS <span className="text-primary">SERVER</span>
            </h1>
          </Link>
          <p className="text-[10px] text-muted-foreground font-light uppercase tracking-[0.2em]">Future Archive</p>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/premium">
            <Button size="icon" className="w-10 h-10 rounded-full glass-button relative overflow-hidden group border-primary/30 animate-pulse-glow">
              <Crown className="w-5 h-5 text-primary fill-primary group-hover:scale-110 transition-transform" />
              <div className="absolute inset-0 bg-primary/20 animate-ping rounded-full" />
            </Button>
          </Link>
          <div className="w-10 h-10 glass rounded-full flex items-center justify-center text-accent">
            <Zap className="w-5 h-5 fill-current animate-pulse" />
          </div>
        </div>
      </div>
    </header>
  );
}
