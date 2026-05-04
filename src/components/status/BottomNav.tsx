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
    <div className="fixed bottom-2 left-1/2 -translate-x-1/2 w-[85%] max-w-sm h-11 glass rounded-full flex items-center justify-around px-1 z-[100] shadow-md border border-black/5">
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
              <item.icon className={cn("w-3.5 h-3.5", isActive && "drop-shadow-[0_0_5px_rgba(0,204,82,0.15)]")} />
              <span className="text-[7px] font-black tracking-tight uppercase leading-none">{item.label}</span>
            </div>
            
            {isActive && (
              <motion.div
                layoutId="navIndicator"
                className="absolute w-8 h-8 bg-primary/5 rounded-full -z-0"
                transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}