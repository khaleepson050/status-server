
"use client"

import React from 'react';
import { Home, Download, Settings, Crown } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Home', icon: Home, path: '/' },
    { label: 'Saved', icon: Download, path: '/saved' },
    { label: 'Premium', icon: Crown, path: '/premium' },
    { label: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-md h-20 glass rounded-[2.5rem] flex items-center justify-around px-4 z-[100] shadow-2xl">
      {navItems.map((item) => {
        const isActive = pathname === item.path;
        return (
          <Link key={item.path} href={item.path} className="relative flex-1 flex flex-col items-center py-2">
            {isActive && (
              <motion.div
                layoutId="activeTab"
                className="absolute inset-0 bg-primary/20 rounded-2xl -z-10"
                transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
              />
            )}
            <div className={cn(
              "p-2 rounded-xl transition-all duration-300 flex flex-col items-center gap-1",
              isActive ? "text-primary" : "text-muted-foreground hover:text-white"
            )}>
              <item.icon className={cn("w-6 h-6", isActive && "text-shadow-glow")} />
              <span className="text-[9px] font-bold uppercase tracking-wider">{item.label}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
