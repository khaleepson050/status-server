
"use client"

import React from 'react';
import { Crown, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/ui/Logo';

interface HeaderProps {
  onLogoClick?: () => void;
}

export function Header({ onLogoClick }: HeaderProps) {
  return (
    <header className="sticky top-4 left-0 right-0 z-50 px-6 py-4 glass backdrop-blur-xl border-b border-black/5 mb-6 mx-4 rounded-[2.5rem]">
      <div className="max-w-4xl mx-auto flex justify-between items-center">
        <div 
          onClick={onLogoClick}
          className="flex items-center gap-3 active:scale-95 transition-transform cursor-pointer"
        >
          <Logo size={42} />
          <div>
            <h1 className="text-xl font-black tracking-tighter flex items-center gap-1">
              Status <span className="text-primary">Server</span>
            </h1>
            <p className="text-[8px] text-muted-foreground font-bold tracking-[0.4em]">Neural archive</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            size="icon" 
            className="w-10 h-10 rounded-full glass-button relative overflow-hidden group border-primary/30 animate-pulse-glow"
          >
            <Crown className="w-5 h-5 text-primary fill-primary group-hover:scale-110 transition-transform" />
            <div className="absolute inset-0 bg-primary/20 animate-ping rounded-full" />
          </Button>
          <div className="w-10 h-10 glass rounded-full flex items-center justify-center text-accent border-accent/20">
            <Zap className="w-5 h-5 fill-current animate-pulse" />
          </div>
        </div>
      </div>
    </header>
  );
}
