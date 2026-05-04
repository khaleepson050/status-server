"use client"

import React from 'react';
import { Home, Download, Settings, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { TabType } from '@/app/page';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const navItems: { label: string; icon: any; id: TabType }[] = [
    { label: 'Home', icon: Home, id: 'home' },
    { label: 'Saved', icon: Download, id: 'saved' },
    { label: 'Premium', icon: Crown, id: 'premium' },
    { label: 'Settings', icon: Settings, id: 'settings' },
  ];

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[90%] max-w-md h-14 glass rounded-full flex items-center justify-around px-2 z-[100] shadow-lg safe-area-bottom border border-black/5">
      {navItems.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button 
            key={item.id} 
            onClick={() => onTabChange(item.id)}
            className="relative flex-1 flex flex-col items-center justify-center h-full active:scale-95 transition-transform outline-none"
          >
            <div className={cn(
              "relative z-10 flex flex-col items-center gap-0.5 transition-all duration-300",
              isActive ? "text-primary" : "text-muted-foreground"
            )}>
              <item.icon className={cn("w-4 h-4", isActive && "drop-shadow-[0_0_5px_rgba(0,204,82,0.2)]")} />
              <span className="text-[8px] font-bold tracking-tight uppercase">{item.label}</span>
            </div>
            
            {isActive && (
              <motion.div
                layoutId="navIndicator"
                className="absolute w-10 h-10 bg-primary/5 rounded-full -z-0"
                transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}