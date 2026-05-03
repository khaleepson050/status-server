"use client"

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ShieldCheck, Globe, Mail, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/ui/Logo';
import { adService } from '@/lib/ad-service';
import { AdOverlay } from '@/components/ads/AdOverlay';
import { usePremium } from '@/hooks/use-premium';

interface AboutScreenProps {
  onBack: () => void;
}

export function AboutScreen({ onBack }: AboutScreenProps) {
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
    <div className="px-6 max-w-4xl mx-auto min-h-screen flex flex-col pt-2">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={handleBack} className="rounded-full glass-button">
          <ChevronLeft className="w-6 h-6" />
        </Button>
        <h2 className="text-xl font-black tracking-tight">About us</h2>
      </div>

      <div className="flex flex-col items-center text-center mb-12">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-6"
        >
          <Logo size={100} />
        </motion.div>
        <h3 className="text-2xl font-black mb-1">Status Server</h3>
        <p className="text-[10px] text-primary font-bold tracking-[0.4em] mb-4">Neural Archive Pro</p>
        <p className="text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">
          The ultimate high-fidelity status preservation utility. Built with advanced neural indexing for lightning-fast retrieval of social media temporary media.
        </p>
      </div>

      <div className="space-y-4">
        <section className="glass-card p-6 border-black/5">
          <div className="flex items-center gap-4 mb-3">
            <div className="p-2 glass rounded-lg text-primary">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm">Our mission</h4>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            We aim to provide a seamless, ad-light experience for archiving digital memories. Our focus is on privacy, speed, and high-fidelity media retention.
          </p>
        </section>

        <div className="grid grid-cols-1 gap-4">
          <div className="glass-card p-6 border-black/5 flex items-center justify-between group cursor-pointer hover:bg-black/5 transition-colors">
            <div className="flex items-center gap-4">
              <div className="p-2 glass rounded-lg text-accent">
                <Globe className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold">Official website</span>
            </div>
            <span className="text-[10px] text-muted-foreground font-mono">www.statussrv.io</span>
          </div>

          <div className="glass-card p-6 border-black/5 flex items-center justify-between group cursor-pointer hover:bg-black/5 transition-colors">
            <div className="flex items-center gap-4">
              <div className="p-2 glass rounded-lg text-primary">
                <Mail className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold">Support email</span>
            </div>
            <span className="text-[10px] text-muted-foreground font-mono">nexus@support.com</span>
          </div>

          <div className="glass-card p-6 border-black/5 flex items-center justify-between group cursor-pointer hover:bg-black/5 transition-colors">
            <div className="flex items-center gap-4">
              <div className="p-2 glass rounded-lg text-muted-foreground">
                <Github className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold">Open source</span>
            </div>
            <span className="text-[10px] text-muted-foreground font-mono">v2.5.0-beta</span>
          </div>
        </div>
      </div>

      <div className="mt-auto py-12 text-center">
        <p className="text-[8px] text-muted-foreground font-bold tracking-[0.5em]">
          © 2024 Status Server Neural Labs
        </p>
      </div>

      <AdOverlay 
        type="interstitial" 
        isOpen={showInterstitial} 
        onClose={handleInterstitialClose} 
      />
    </div>
  );
}
