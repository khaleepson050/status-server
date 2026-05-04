"use client"

import React from 'react';
import { Search, MessageCircle, HelpCircle, FileText, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface HelpCenterScreenProps {
  onBack: () => void;
}

export function HelpCenterScreen({ onBack }: HelpCenterScreenProps) {
  return (
    <div className="px-5 max-w-4xl mx-auto min-h-screen flex flex-col pt-1 pb-10">
      <div className="flex items-center gap-2 mb-4">
        <h2 className="text-base font-black tracking-tight">Help center</h2>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <Input 
          placeholder="Search protocols..." 
          className="pl-9 h-10 rounded-xl glass border-black/5 focus:ring-primary text-[10px]"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="glass-card p-3 border-black/5 flex flex-col items-center text-center gap-1 active:scale-95 transition-transform cursor-pointer">
          <div className="w-10 h-10 glass rounded-xl flex items-center justify-center text-primary">
            <MessageCircle className="w-5 h-5" />
          </div>
          <span className="text-[9px] font-bold mt-1">Chat support</span>
        </div>
        <div className="glass-card p-3 border-black/5 flex flex-col items-center text-center gap-1 active:scale-95 transition-transform cursor-pointer">
          <div className="w-10 h-10 glass rounded-xl flex items-center justify-center text-accent">
            <Zap className="w-5 h-5" />
          </div>
          <span className="text-[9px] font-bold mt-1">Quick start</span>
        </div>
      </div>

      <h3 className="text-[9px] font-bold text-primary tracking-[0.4em] mb-3 ml-1 uppercase">Core knowledge</h3>
      <Accordion type="single" collapsible className="space-y-2">
        <AccordionItem value="item-1" className="glass-card px-4 border-black/5 rounded-xl overflow-hidden border-none">
          <AccordionTrigger className="hover:no-underline py-4">
            <div className="flex items-center gap-2 text-left">
              <HelpCircle className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-[10px] font-bold">How to save a status?</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="text-[9px] text-muted-foreground leading-tight pb-4">
            Simply open the "Home" tab, locate the media you wish to preserve, and tap the download icon. The media will be indexed in your local "Saved" archive immediately.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-2" className="glass-card px-4 border-black/5 rounded-xl overflow-hidden border-none">
          <AccordionTrigger className="hover:no-underline py-4">
            <div className="flex items-center gap-2 text-left">
              <FileText className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-[10px] font-bold">Where are files stored?</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="text-[9px] text-muted-foreground leading-tight pb-4">
            All preserved media is stored in the application's internal neural vault. You can access them via the "Saved" tab even when your device is offline.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-3" className="glass-card px-4 border-black/5 rounded-xl overflow-hidden border-none">
          <AccordionTrigger className="hover:no-underline py-4">
            <div className="flex items-center gap-2 text-left">
              <Zap className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-[10px] font-bold">Why watch video ads?</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="text-[9px] text-muted-foreground leading-tight pb-4">
            Watching video ads helps maintain our high-speed server protocols for everyone. Alternatively, you can upgrade to Premium for an ad-free experience.
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="mt-6 p-4 glass-card border-primary/20 text-center">
        <h4 className="font-bold text-[10px] mb-1.5">Still need assistance?</h4>
        <p className="text-[8px] text-muted-foreground mb-3 leading-tight">Our neural core support team is available 24/7.</p>
        <Button className="w-full h-10 rounded-xl font-bold bg-primary text-primary-foreground text-[9px]">
          Contact support
        </Button>
      </div>
    </div>
  );
}
