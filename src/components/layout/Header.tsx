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
    onNavigate?.(tab);
  };

  const handleRateApp = async () => {
    if (Capacitor.isNativePlatform()) {
      try {
        await NativeMarket.openStoreListing({ appId: 'com.qhaleelahmad.statusserver' });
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
      toast({ title: name, description: `Could not open ${name} portal.`, variant: "destructive" });
    }
  };

  return (
    <>
      <header className="sticky top-1 left-0 right-0 z-50 px-2 py-1 glass backdrop-blur-xl border-b border-black/5 mx-2 rounded-full h-8 flex items-center">
        <div className="w-full max-w-5xl mx-auto flex justify-between items-center px-2">
          <div 
            onClick={onLogoClick}
            className="flex items-center gap-1 active:scale-95 transition-transform cursor-pointer"
          >
            <Logo size={16} />
            <h1 className="text-[10px] font-black tracking-tight leading-none">
              Status <span className="text-primary">Server</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-1">
            {isAdsRemoved() ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-1 px-1.5 py-0.5 bg-primary/10 border border-primary/20 rounded-full"
              >
                <Crown className="w-2 h-2 text-primary fill-primary" />
                <span className="text-[6px] font-black text-primary tracking-widest uppercase">Pro</span>
              </motion.div>
            ) : (
              <Button 
                size="sm" 
                onClick={() => onNavigate?.('premium')}
                className="h-5 px-2 rounded-full bg-primary text-primary-foreground font-bold text-[6px] tracking-widest uppercase flex items-center justify-center gap-1"
              >
                <Zap className="w-1.5 h-1.5 fill-current" />
                Upgrade
              </Button>
            )}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="w-6 h-6 rounded-full text-accent"
                >
                  <MoreVertical className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-32 glass-card border-black/5 rounded-lg p-1">
                <DropdownMenuItem onClick={() => handleLinkClick('about', "About us")} className="text-[7px] font-bold tracking-widest py-1 rounded-md">About us</DropdownMenuItem>
                <DropdownMenuItem onClick={handleRateApp} className="text-[7px] font-bold tracking-widest py-1 rounded-md flex items-center justify-between">
                  Rate us <Star className="w-2 h-2 text-primary fill-current" />
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleLinkClick('help', "Help center")} className="text-[7px] font-bold tracking-widest py-1 rounded-md">Help center</DropdownMenuItem>
                <DropdownMenuSeparator className="bg-black/5 my-0.5" />
                <DropdownMenuItem onClick={() => openExternalUrl('https://statussrv.io/privacy', "Privacy")} className="text-[7px] font-bold tracking-widest py-1 rounded-md">Privacy</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <RateUsDialog isOpen={isRateOpen} onClose={() => setIsRateOpen(false)} />
    </>
  );
}