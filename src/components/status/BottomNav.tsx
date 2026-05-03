"use client"

import React, { useState } from 'react';
import { Home, Download, Settings, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { TabType } from '@/app/page';
import { adService } from '@/lib/ad-service';
import { usePremium } from '@/hooks/use-premium';
import { AdOverlay } from '@/components/ads/AdOverlay';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const { isAdsRemoved } = usePremium();
  const [showInterstitial, setShowInterstitial] = useState(false);
  const [pendingTab, setPendingTab] = useState<TabType | null>(null);

  const navItems: { label: string; icon: any; id: TabType }[] = [
    { label: 'Home', icon: Home, id: 'home' },
    { label: 'Saved', icon: Download, id: 'saved' },
    { label: 'Premium', icon: Crown, id: 'premium' },
    { label: 'Settings', icon: Settings, id: 'settings' },
  ];

  const handleTabClick = (id: TabType) => {
    if (id === activeTab) return;

    if (!isAdsRemoved() && adService.shouldShowInterstitial()) {
      setPendingTab(id);
      setShowInterstitial(true);
    } else {
      onTabChange(id);
    }
  };

  const handleInterstitialClose = () => {
    setShowInterstitial(false);
    if (pendingTab) {
      onTabChange(pendingTab);
      setPendingTab(null);
    }
  };

  return (
    <>
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[94%] max-w-lg h-20 glass rounded-[2.5rem] flex items-center justify-around px-2 z-[100] shadow-xl safe-area-bottom border border-black/5">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button 
              key={item.id} 
              onClick={() => handleTabClick(item.id)}
              className="relative flex-1 flex flex-col items-center justify-center h-full active:scale-90 transition-transform outline-none"
            >
              <div className={cn(
                "relative z-10 flex flex-col items-center gap-1 transition-all duration-300",
                isActive ? "text-primary scale-110" : "text-muted-foreground"
              )}>
                <item.icon className={cn("w-6 h-6", isActive && "drop-shadow-[0_0_8px_rgba(0,204,82,0.3)]")} />
                <span className="text-[10px] font-bold tracking-widest">{item.label}</span>
              </div>
              
              {isActive && (
                <motion.div
                  layoutId="navIndicator"
                  className="absolute w-12 h-12 bg-primary/10 rounded-2xl -z-0"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
            </button>
          );
        })}
      </div>

      <AdOverlay 
        type="interstitial" 
        isOpen={showInterstitial} 
        onClose={handleInterstitialClose} 
      />
    </>
  );
}
