"use client"

import React, { useState } from 'react';
import { Crown, MoreVertical } from 'lucide-react';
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

interface HeaderProps {
  onLogoClick?: () => void;
  onNavigate?: (tab: TabType) => void;
}

export function Header({ onLogoClick, onNavigate }: HeaderProps) {
  const { toast } = useToast();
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

  const handleExternalLink = (name: string) => {
    if (name === "Rate us") {
      setIsRateOpen(true);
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
              onClick={() => onNavigate?.('premium')}
              className="w-10 h-10 rounded-full glass-button relative overflow-hidden group border-primary/30 animate-pulse-glow"
            >
              <Crown className="w-5 h-5 text-primary fill-primary group-hover:scale-110 transition-transform" />
              <div className="absolute inset-0 bg-primary/20 animate-ping rounded-full" />
            </Button>
            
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
                  onClick={() => handleExternalLink("Rate us")}
                  className="text-[10px] font-bold tracking-widest py-3 rounded-xl cursor-pointer"
                >
                  Rate us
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
