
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
      <header className="sticky top-1 left-0 right-0 z-50 px-2 py-1 glass backdrop-blur-xl border-b border-black/5 mx-2 rounded-full h-9 flex items-center">
        <div className="w-full max-w-5xl mx-auto flex justify-between items-center px-2">
          <div 
            onClick={onLogoClick}
            className="flex items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
          >
            <Logo size={20} />
            <h1 className="text-[12px] font-black tracking-tight leading-none">
              Status <span className="text-primary">Server</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-1.5">
            {isAdsRemoved() ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-1 px-2 py-0.5 bg-primary/10 border border-primary/20 rounded-full"
              >
                <Crown className="w-2.5 h-2.5 text-primary fill-primary" />
                <span className="text-[7px] font-black text-primary tracking-widest uppercase">Pro</span>
              </motion.div>
            ) : (
              <Button 
                size="sm" 
                onClick={() => onNavigate?.('premium')}
                className="h-6 px-2.5 rounded-full bg-primary text-primary-foreground font-bold text-[7px] tracking-widest uppercase flex items-center justify-center gap-1"
              >
                <Zap className="w-2 h-2 fill-current" />
                Upgrade
              </Button>
            )}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="w-7 h-7 rounded-full text-accent"
                >
                  <MoreVertical className="w-3.5 h-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40 glass-card border-black/5 rounded-lg p-1">
                <DropdownMenuItem onClick={() => handleLinkClick('about', "About us")} className="text-[8px] font-bold tracking-widest py-1.5 rounded-md">About us</DropdownMenuItem>
                <DropdownMenuItem onClick={handleRateApp} className="text-[8px] font-bold tracking-widest py-1.5 rounded-md flex items-center justify-between">
                  Rate us <Star className="w-2.5 h-2.5 text-primary fill-current" />
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleLinkClick('help', "Help center")} className="text-[8px] font-bold tracking-widest py-1.5 rounded-md">Help center</DropdownMenuItem>
                <DropdownMenuSeparator className="bg-black/5 my-0.5" />
                <DropdownMenuItem onClick={() => openExternalUrl('https://statussrv.io/privacy', "Privacy")} className="text-[8px] font-bold tracking-widest py-1.5 rounded-md">Privacy</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <RateUsDialog isOpen={isRateOpen} onClose={() => setIsRateOpen(false)} />
    </>
  );
}
