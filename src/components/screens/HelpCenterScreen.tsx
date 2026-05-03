"use client"

import React, { useState } from 'react';
import { ChevronLeft, Search, MessageCircle, HelpCircle, FileText, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { adService } from '@/lib/ad-service';
import { AdOverlay } from '@/components/ads/AdOverlay';
import { usePremium } from '@/hooks/use-premium';

interface HelpCenterScreenProps {
  onBack: () => void;
}

export function HelpCenterScreen({ onBack }: HelpCenterScreenProps) {
  const { isAdsRemoved } = usePremium();
  const [showInterstitial, setShowInterstitial] = useState(false);

  const handleBack = () => {
    if (!isAdsRemoved() && adService.shouldShowInterstitial()) {
      setShowInterstitial(true);
    } else {
      onBack();
    }
  };

  const handleInterstitialClose = () => {
    setShowInterstitial(false);
    onBack();
  };

  return (
    <div className="px-6 max-w-4xl mx-auto min-h-screen flex flex-col pt-2 pb-12">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={handleBack} className="rounded-full glass-button">
          <ChevronLeft className="w-6 h-6" />
        </Button>
        <h2 className="text-xl font-black tracking-tight">Help center</h2>
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Search protocols..." 
          className="pl-12 h-14 rounded-2xl glass border-black/5 focus:ring-primary"
        />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="glass-card p-4 border-black/5 flex flex-col items-center text-center gap-2 active:scale-95 transition-transform cursor-pointer">
          <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center text-primary">
            <MessageCircle className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-bold mt-2">Chat support</span>
        </div>
        <div className="glass-card p-4 border-black/5 flex flex-col items-center text-center gap-2 active:scale-95 transition-transform cursor-pointer">
          <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center text-accent">
            <Zap className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-bold mt-2">Quick start</span>
        </div>
      </div>

      <h3 className="text-[10px] font-bold text-primary tracking-[0.4em] mb-4 ml-2 uppercase">Core knowledge</h3>
      <Accordion type="single" collapsible className="space-y-4">
        <AccordionItem value="item-1" className="glass-card px-6 border-black/5 rounded-2xl overflow-hidden border-none">
          <AccordionTrigger className="hover:no-underline py-6">
            <div className="flex items-center gap-3 text-left">
              <HelpCircle className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-bold">How to save a status?</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="text-xs text-muted-foreground leading-relaxed pb-6">
            Simply open the "Home" tab, locate the media you wish to preserve, and tap the download icon. The media will be indexed in your local "Saved" archive immediately.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-2" className="glass-card px-6 border-black/5 rounded-2xl overflow-hidden border-none">
          <AccordionTrigger className="hover:no-underline py-6">
            <div className="flex items-center gap-3 text-left">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-bold">Where are files stored?</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="text-xs text-muted-foreground leading-relaxed pb-6">
            All preserved media is stored in the application's internal neural vault. You can access them via the "Saved" tab even when your device is offline.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-3" className="glass-card px-6 border-black/5 rounded-2xl overflow-hidden border-none">
          <AccordionTrigger className="hover:no-underline py-6">
            <div className="flex items-center gap-3 text-left">
              <Zap className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-bold">Why watch video ads?</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="text-xs text-muted-foreground leading-relaxed pb-6">
            Watching video ads helps maintain our high-speed server protocols for everyone. Alternatively, you can upgrade to Premium for an ad-free experience.
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="mt-8 p-6 glass-card border-primary/20 text-center">
        <h4 className="font-bold text-sm mb-2">Still need assistance?</h4>
        <p className="text-[10px] text-muted-foreground mb-4">Our neural core support team is available 24/7.</p>
        <Button className="w-full h-12 rounded-xl font-bold bg-primary text-primary-foreground">
          Contact support
        </Button>
      </div>

      <AdOverlay 
        type="interstitial" 
        isOpen={showInterstitial} 
        onClose={handleInterstitialClose} 
      />
    </div>
  );
}
