
"use client"

import React, { useState } from 'react';
import { Crown, MoreVertical, Zap, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/ui/Logo';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from '@/hooks/use-toast';
import { TabType } from '@/app/page';
import { RateUsDialog } from '@/components/modals/RateUsDialog';
import { usePremium } from '@/hooks/use-premium';
import { motion } from 'framer-motion';
import { NativeMarket } from '@capacitor-community/native-market';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';

interface HeaderProps {
  onLogoClick?: () => void;
  onNavigate?: (tab: TabType) => void;
}

export function Header({ onLogoClick, onNavigate }: HeaderProps) {
  const { toast } = useToast();
  const { isAdsRemoved } = usePremium();
  const [isRateOpen, setIsRateOpen] = useState(false);

  const handleLinkClick = (tab: TabType, name: string) => {
    if (onNavigate) {
      onNavigate(tab);
    } else {
      toast({
        title: name,
        description: `Protocol: Redirecting to ${name} page...`,
      });
    }
  };

  const handleRateApp = async () => {
    if (Capacitor.isNativePlatform()) {
      try {
        await NativeMarket.openStoreListing({
          appId: 'com.statussrv.app' 
        });
      } catch (e) {
        setIsRateOpen(true);
      }
    } else {
      setIsRateOpen(true);
    }
  };

  const openExternalUrl = async (url: string, name: string) => {
    try {
      await Browser.open({ url });
    } catch (e) {
      toast({
        title: name,
        description: `Could not open ${name} portal.`,
        variant: "destructive"
      });
    }
  };

  const handleExternalLink = (name: string) => {
    if (name === "Rate us") {
      handleRateApp();
      return;
    }
    
    if (name === "Privacy policy") {
      openExternalUrl('https://statussrv.io/privacy', name);
      return;
    }

    if (name === "Terms of conditions") {
      openExternalUrl('https://statussrv.io/terms', name);
      return;
    }
    
    toast({
      title: name,
      description: `Protocol: Opening external ${name} portal...`,
    });
  };

  return (
    <>
      <header className="sticky top-4 left-0 right-0 z-50 px-6 py-4 glass backdrop-blur-xl border-b border-black/5 mb-6 mx-4 rounded-[2.5rem]">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div 
            onClick={onLogoClick}
            className="flex items-center gap-3 active:scale-95 transition-transform cursor-pointer"
          >
            <Logo size={42} />
            <div className="hidden sm:block">
              <h1 className="text-xl font-black tracking-tighter flex items-center gap-1">
                Status <span className="text-primary">Server</span>
              </h1>
              <p className="text-[8px] text-muted-foreground font-bold tracking-[0.4em]">Neural archive</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {isAdsRemoved() ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full shadow-[0_0_15px_rgba(0,204,82,0.1)]"
              >
                <Crown className="w-4 h-4 text-primary fill-primary" />
                <span className="text-[9px] font-black text-primary tracking-[0.2em] uppercase">Pro active</span>
              </motion.div>
            ) : (
              <Button 
                size="sm" 
                onClick={() => onNavigate?.('premium')}
                className="h-10 px-5 rounded-full bg-primary text-primary-foreground font-bold text-[10px] tracking-widest uppercase group relative overflow-hidden animate-pulse-glow"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  Go pro
                </span>
                <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-500" />
              </Button>
            )}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="w-10 h-10 glass rounded-full flex items-center justify-center text-accent border-accent/20 outline-none"
                >
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 glass-card border-black/5 rounded-2xl p-2 mt-2">
                <DropdownMenuItem 
                  onClick={() => handleLinkClick('about', "About us")}
                  className="text-[10px] font-bold tracking-widest py-3 rounded-xl cursor-pointer"
                >
                  About us
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={handleRateApp}
                  className="text-[10px] font-bold tracking-widest py-3 rounded-xl cursor-pointer flex items-center justify-between"
                >
                  Rate us
                  <Star className="w-3 h-3 text-primary fill-current" />
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => handleLinkClick('help', "Help center")}
                  className="text-[10px] font-bold tracking-widest py-3 rounded-xl cursor-pointer"
                >
                  Help center
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-black/5 my-1" />
                <DropdownMenuItem 
                  onClick={() => handleExternalLink("Privacy policy")}
                  className="text-[10px] font-bold tracking-widest py-3 rounded-xl cursor-pointer"
                >
                  Privacy policy
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => handleExternalLink("Terms of conditions")}
                  className="text-[10px] font-bold tracking-widest py-3 rounded-xl cursor-pointer"
                >
                  Terms of conditions
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <RateUsDialog 
        isOpen={isRateOpen} 
        onClose={() => setIsRateOpen(false)} 
      />
    </>
  );
}
