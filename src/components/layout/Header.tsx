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

  return (
    <>
      <header className="sticky top-2 left-0 right-0 z-50 px-4 py-2 glass backdrop-blur-xl border-b border-black/5 mb-4 mx-3 rounded-full">
        <div className="max-w-5xl mx-auto flex justify-between items-center h-10">
          <div 
            onClick={onLogoClick}
            className="flex items-center gap-2 active:scale-95 transition-transform cursor-pointer"
          >
            <Logo size={28} />
            <div>
              <h1 className="text-sm font-black tracking-tight flex items-center gap-1">
                Status <span className="text-primary">Server</span>
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {isAdsRemoved() ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full"
              >
                <Crown className="w-3 h-3 text-primary fill-primary" />
                <span className="text-[8px] font-black text-primary tracking-widest uppercase">Pro</span>
              </motion.div>
            ) : (
              <Button 
                size="sm" 
                onClick={() => onNavigate?.('premium')}
                className="h-8 px-3 rounded-full bg-primary text-primary-foreground font-bold text-[9px] tracking-widest uppercase group relative overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  <Zap className="w-2.5 h-2.5 fill-current" />
                  Upgrade
                </span>
              </Button>
            )}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="w-8 h-8 glass rounded-full flex items-center justify-center text-accent"
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 glass-card border-black/5 rounded-xl p-1 mt-2">
                <DropdownMenuItem 
                  onClick={() => handleLinkClick('about', "About us")}
                  className="text-[9px] font-bold tracking-widest py-2 rounded-lg cursor-pointer"
                >
                  About us
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={handleRateApp}
                  className="text-[9px] font-bold tracking-widest py-2 rounded-lg cursor-pointer flex items-center justify-between"
                >
                  Rate us
                  <Star className="w-2.5 h-2.5 text-primary fill-current" />
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => handleLinkClick('help', "Help center")}
                  className="text-[9px] font-bold tracking-widest py-2 rounded-lg cursor-pointer"
                >
                  Help center
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-black/5 my-1" />
                <DropdownMenuItem 
                  onClick={() => openExternalUrl('https://statussrv.io/privacy', "Privacy")}
                  className="text-[9px] font-bold tracking-widest py-2 rounded-lg cursor-pointer"
                >
                  Privacy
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