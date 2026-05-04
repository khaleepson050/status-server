
"use client"

import React, { useState } from 'react';
import { Crown, PlayCircle, RefreshCcw, Gift, Zap, Settings, ShieldCheck, CreditCard, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePremium } from '@/hooks/use-premium';
import { adService } from '@/lib/ad-service';
import { useToast } from '@/hooks/use-toast';
import { Progress } from "@/components/ui/progress";
import { AdOverlay } from '@/components/ads/AdOverlay';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from 'framer-motion';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';

export function PremiumScreen() {
  const { isAdsRemoved, addReward, rewardProgress, getRemainingTime, restore, isPremium } = usePremium();
  const { toast } = useToast();
  const [adOpen, setAdOpen] = useState(false);
  const [rewardType, setRewardType] = useState<'7h' | '24h' | null>(null);

  const startAd = async (type: '7h' | '24h') => {
    if (isAdsRemoved()) {
      toast({ title: "Ad-Free Active", description: "You already have active ad-free time." });
      return;
    }

    if (!Capacitor.isNativePlatform()) {
      // Browser simulation
      setRewardType(type);
      setAdOpen(true);
      return;
    }

    const ready = await adService.loadRewardedAd();
    if (ready) {
      setRewardType(type);
      setAdOpen(true);
      adService.showRewardedAd();
    } else {
      toast({ title: "Protocol Busy", description: "Neural ads stream not ready. Retrying..." });
      adService.preloadAds();
    }
  };

  const handleReward = async () => {
    if (!rewardType) return;
    const activated = await addReward(rewardType);
    if (activated) {
      toast({ title: "Access Granted", description: `Ads removed for ${rewardType}.` });
    } else {
      toast({ title: "Progress Recorded", description: "Complete more missions to unlock." });
    }
  };

  const handleManageSubscription = async () => {
    try {
      await Browser.open({ url: 'https://play.google.com/store/account/subscriptions' });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Could not open store portal." });
    }
  };

  return (
    <div className="px-4 pt-2 pb-24 bg-white min-h-screen">
      <Tabs defaultValue="plan" className="w-full">
        <TabsList className="grid grid-cols-3 h-8 p-1 bg-gray-50 rounded-xl mb-4">
          <TabsTrigger value="plan" className="text-[7px] font-black uppercase tracking-widest rounded-lg">Get Pro</TabsTrigger>
          <TabsTrigger value="rewards" className="text-[7px] font-black uppercase tracking-widest rounded-lg">Rewards</TabsTrigger>
          <TabsTrigger value="manage" className="text-[7px] font-black uppercase tracking-widest rounded-lg">Manage</TabsTrigger>
        </TabsList>

        <TabsContent value="plan" className="mt-0 outline-none">
          <motion.div 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 border-primary/20 text-center space-y-4"
          >
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
              <Crown className="w-8 h-8 text-primary fill-primary/20" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight uppercase">Elite Status Pro</h2>
              <p className="text-[9px] text-muted-foreground font-bold tracking-widest uppercase mt-1">Lifetime Excellence Tier</p>
            </div>
            
            <div className="space-y-2 py-4">
              {[
                "Permanent ad removal",
                "High-fidelity preservation",
                "Enterprise neural indexing",
                "Priority protocol updates"
              ].map((text, i) => (
                <div key={i} className="flex items-center gap-2 text-[10px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                  <span>{text}</span>
                </div>
              ))}
            </div>

            <Button className="w-full font-black h-11 text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20">
              Upgrade to Pro
            </Button>
          </motion.div>
        </TabsContent>

        <TabsContent value="rewards" className="mt-0 outline-none space-y-3">
          <div className="px-1 mb-4">
            <h3 className="text-[9px] font-black text-primary tracking-[0.3em] uppercase">Neural Missions</h3>
            <p className="text-[8px] text-muted-foreground mt-1">Complete video protocols to disable ads temporarily.</p>
          </div>

          <div className="glass-card p-4 border-black/5 bg-gray-50/30">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="text-[10px] font-bold">Standard Ad-Free</h4>
                <p className="text-[8px] text-muted-foreground">Unlock 7 Hours access</p>
              </div>
              <Gift className="w-4 h-4 text-primary" />
            </div>
            <Button 
              disabled={isAdsRemoved()} 
              onClick={() => startAd('7h')}
              className="w-full h-9 bg-white border-black/10 text-primary hover:bg-primary/5 font-black text-[9px] rounded-xl"
            >
              <PlayCircle className="w-3.5 h-3.5 mr-2" /> 1 Video Mission
            </Button>
          </div>

          <div className="glass-card p-4 border-black/5 bg-gray-50/30">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="text-[10px] font-bold">Extended Ad-Free</h4>
                <p className="text-[8px] text-muted-foreground">Unlock 24 Hours ({rewardProgress}/3)</p>
              </div>
              <Zap className="w-4 h-4 text-accent" />
            </div>
            <Progress value={((rewardProgress || 0) / 3) * 100} className="h-1 mb-3 bg-black/5" />
            <Button 
              disabled={isAdsRemoved()} 
              onClick={() => startAd('24h')}
              className="w-full h-9 bg-white border-black/10 text-accent hover:bg-accent/5 font-black text-[9px] rounded-xl"
            >
              <PlayCircle className="w-3.5 h-3.5 mr-2" /> {rewardProgress === 2 ? 'Final Mission' : 'Next Mission'}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="manage" className="mt-0 outline-none space-y-4">
          <div className="glass-card p-4 border-black/5 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-black/5">
              <div className="p-2 glass rounded-lg text-primary">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-[10px] font-bold">Account Tier</h4>
                <p className="text-[8px] text-muted-foreground uppercase font-mono tracking-tight">
                  {isPremium ? "Elite Member" : isAdsRemoved() ? "Temporary Ad-Free" : "Standard Tier"}
                </p>
              </div>
            </div>

            {isAdsRemoved() && (
              <div className="p-3 bg-primary/5 rounded-xl border border-primary/10">
                <p className="text-[8px] font-bold text-primary tracking-widest uppercase">Protocol Duration</p>
                <p className="text-[10px] font-mono mt-0.5">{getRemainingTime() || 'Lifetime Access'}</p>
              </div>
            )}

            <div className="space-y-2">
              <Button 
                variant="ghost" 
                className="w-full justify-between h-10 px-3 text-[9px] font-black hover:bg-black/5 rounded-xl border border-black/5"
                onClick={restore}
              >
                <div className="flex items-center gap-2">
                  <RefreshCcw className="w-3.5 h-3.5 text-primary" />
                  RESTORE ASSETS
                </div>
              </Button>

              <Button 
                variant="ghost" 
                className="w-full justify-between h-10 px-3 text-[9px] font-black hover:bg-black/5 rounded-xl border border-black/5"
                onClick={handleManageSubscription}
              >
                <div className="flex items-center gap-2">
                  <Settings className="w-3.5 h-3.5 text-accent" />
                  STORE SETTINGS
                </div>
                <ExternalLink className="w-3 h-3 text-muted-foreground" />
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {adOpen && <AdOverlay type="rewarded" isOpen={adOpen} onClose={() => setAdOpen(false)} onReward={handleReward} />}
    </div>
  );
}
