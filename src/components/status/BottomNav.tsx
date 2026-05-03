
"use client"

import React from 'react';
import { Home, Download, Settings, Crown } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Home', icon: Home, path: '/' },
    { label: 'Saved', icon: Download, path: '/saved' },
    { label: 'Premium', icon: Crown, path: '/premium' },
    { label: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md h-16 glass rounded-2xl flex items-center justify-around px-2 z-50">
      {navItems.map((item) => {
        const isActive = pathname === item.path;
        return (
          <Link key={item.path} href={item.path} className="flex-1 flex flex-col items-center">
            <div className={cn(
              "p-2 rounded-xl transition-all duration-300 flex flex-col items-center gap-1",
              isActive ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-white"
            )}>
              <item.icon className={cn("w-6 h-6", isActive && "text-shadow-glow")} />
              <span className="text-[10px] font-medium uppercase tracking-wider">{item.label}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
