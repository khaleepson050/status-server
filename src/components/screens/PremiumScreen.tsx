"use client"

import React, { useState, useEffect } from 'react';
import { PlayCircle, Gift, Zap, Crown, ShieldAlert, History, Trash2, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePremium } from '@/hooks/use-premium';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { adService } from '@/lib/ad-service';
import { AdOverlay } from '@/components/ads/AdOverlay';
import { cn } from '@/lib/utils';

export function PremiumScreen() {
  const { 
    isPremium, 
    purchasePremium, 
    restorePremium, 
    cancelPremium, 
    addAdWatch, 
    adWatchCount, 
    isAdsRemoved, 
    getRemainingRewardedTime,
    rewardedExpiry 
  } = usePremium();
  const { toast } = useToast();
  const [loadingType, setLoadingType] = useState<'7h' | '24h' | 'Monthly' | 'Yearly' | 'Restore' | 'Cancel' | null>(null);
  const [adOverlay, setAdOverlay] = useState<{ type: 'rewarded', isOpen: boolean, rewardType?: '7h' | '24h' } | null>(null);
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  const handleWatchAd = async (type: '7h' | '24h') => {
    setLoadingType(type);
    const available = await adService.loadRewardedAd();
    if (available) {
      setAdOverlay({ type: 'rewarded', isOpen: true, rewardType: type });
    } else {
      toast({
        variant: "destructive",
        title: "Video unavailable",
        description: "Protocol failure: Could not load ad stream.",
      });
    }
    setLoadingType(null);
  };

  const onAdRewardGranted = () => {
    if (adOverlay?.rewardType) {
      const type = adOverlay.rewardType;
      const threshold = type === '7h' ? 1 : 3;
      const granted = addAdWatch(type);
      
      if (granted) {
        toast({
          title: "Premium activated",
          description: `Ads successfully bypassed for the next ${type}.`,
        });
      } else {
        toast({
          title: "Progress updated",
          description: `Neural tracking: Video ${adWatchCount[type] + 1}/${threshold} complete.`,
        });
      }
    }
  };

  const handlePurchase = async (plan: 'Monthly' | 'Yearly') => {
    setLoadingType(plan);
    const success = await purchasePremium(plan === 'Monthly' ? 'pro_monthly' : 'pro_yearly');
    if (success) {
      toast({ title: "Protocol upgraded", description: `${plan} subscription active.` });
    } else {
      toast({ variant: "destructive", title: "Purchase failed", description: "Could not complete transaction." });
    }
    setLoadingType(null);
  };

  const handleRestore = async () => {
    setLoadingType('Restore');
    const success = await restorePremium();
    if (success) {
      toast({ title: "Protocol restored", description: "Previous premium status reactivated." });
    } else {
      toast({ variant: "destructive", title: "No history", description: "No previous records found on this device." });
    }
    setLoadingType(null);
  };

  const handleCancelPremium = async () => {
    setLoadingType('Cancel');
    await new Promise(resolve => setTimeout(resolve, 800));
    await cancelPremium();
    toast({ title: "Protocol terminated", description: "Premium features have been disabled." });
    setLoadingType(null);
  };

  const activeTab = isAdsRemoved() ? "manage" : "rewarded";

  return (
    <div className="px-5 max-w-4xl mx-auto min-h-screen flex flex-col pt-1">
      <Tabs defaultValue={activeTab} className="w-full">
        <TabsList className={cn(
          "grid w-full mb-6 h-10 p-1 glass rounded-xl border-black/5",
          isAdsRemoved() ? "grid-cols-3" : "grid-cols-2"
        )}>
          <TabsTrigger value="rewarded" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[8px] tracking-widest uppercase">Rewarded</TabsTrigger>
          <TabsTrigger value="payment" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[8px] tracking-widest uppercase">Payment</TabsTrigger>
          {isAdsRemoved() && (
            <TabsTrigger value="manage" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[8px] tracking-widest uppercase">Manage</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="rewarded" className="space-y-3 outline-none">
          <div className="glass-card p-4 border-black/5 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-1.5 bg-accent/10 rounded-bl-lg">
              <Gift className="w-3 h-3 text-accent" />
            </div>
            <h3 className="text-sm font-bold mb-0.5">Standard bypass</h3>
            <p className="text-[9px] text-muted-foreground mb-3">Watch 1 video to disable ads for 7 hours</p>
            <div className="space-y-1.5 mb-3">
              <div className="flex justify-between text-[8px] font-bold tracking-widest">
                <span>Progress</span>
                <span>{adWatchCount['7h']}/1</span>
              </div>
              <Progress value={(adWatchCount['7h'] / 1) * 100} className="h-1 bg-black/5" />
            </div>
            <Button 
              className="w-full h-10 rounded-lg font-bold gap-1.5 glass-button bg-primary/10 border-primary/20 text-primary text-[9px]"
              onClick={() => handleWatchAd('7h')}
              disabled={loadingType === '7h' || isAdsRemoved()}
            >
              <PlayCircle className="w-4 h-4" />
              Watch video
            </Button>
          </div>

          <div className="glass-card p-4 border-black/5 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-1.5 bg-primary/10 rounded-bl-lg">
              <Zap className="w-3 h-3 text-primary" />
            </div>
            <h3 className="text-sm font-bold mb-0.5">Elite bypass</h3>
            <p className="text-[9px] text-muted-foreground mb-3">Watch 3 videos to disable ads for 24 hours</p>
            <div className="space-y-1.5 mb-3">
              <div className="flex justify-between text-[8px] font-bold tracking-widest">
                <span>Progress</span>
                <span>{adWatchCount['24h']}/3</span>
              </div>
              <Progress value={(adWatchCount['24h'] / 3) * 100} className="h-1 bg-black/5" />
            </div>
            <Button 
              className="w-full h-10 rounded-lg font-bold gap-1.5 glass-button bg-accent/10 border-accent/20 text-accent text-[9px]"
              onClick={() => handleWatchAd('24h')}
              disabled={loadingType === '24h' || isAdsRemoved()}
            >
              <PlayCircle className="w-4 h-4" />
              Watch video
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="payment" className="space-y-3 outline-none pb-10">
          <div className="glass-card p-6 border-primary/20 text-center relative overflow-hidden">
            <div className="text-[8px] text-primary font-black tracking-[0.2em] mb-1">Monthly</div>
            <div className="text-3xl font-black mb-0.5 tracking-tighter">$0.99</div>
            <div className="text-[8px] text-muted-foreground tracking-widest mb-4 uppercase">Archive access</div>
            <Button 
              onClick={() => handlePurchase('Monthly')}
              disabled={isPremium || loadingType === 'Monthly'}
              className="w-full h-11 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg text-[10px]"
            >
              {isPremium ? "Active" : "Activate monthly"}
            </Button>
          </div>

          <div className="glass-card p-6 border-accent/20 text-center relative">
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground px-3 py-0.5 rounded-full text-[7px] font-bold tracking-widest uppercase">Best value</div>
            <div className="text-3xl font-black mb-0.5 tracking-tighter">$3.99</div>
            <div className="text-[8px] text-muted-foreground tracking-widest mb-4 uppercase">Yearly access</div>
            <Button 
              onClick={() => handlePurchase('Yearly')}
              disabled={isPremium || loadingType === 'Yearly'}
              className="w-full h-11 rounded-xl font-bold glass-button border-accent/30 text-accent text-[10px]"
            >
              {isPremium ? "Active" : "Activate yearly"}
            </Button>
          </div>

          <div className="pt-4 text-center">
            <Button 
              variant="ghost" 
              onClick={handleRestore}
              disabled={isPremium || loadingType === 'Restore'}
              className="w-full h-10 rounded-lg border border-black/5 glass-button gap-1.5 text-[8px] font-bold tracking-widest uppercase"
            >
              <RefreshCcw className={cn("w-3 h-3", loadingType === 'Restore' && "animate-spin")} />
              Restore protocol
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="manage" className="space-y-3 outline-none">
          <div className="glass-card p-6 border-primary/20 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 opacity-10">
              <Crown className="w-14 h-14 text-primary" />
            </div>
            <h3 className="text-lg font-black mb-1 tracking-tight">Pro active</h3>
            <p className="text-[10px] text-muted-foreground mb-4 leading-tight">Your neural archive is currently bypassing all advertising protocols.</p>
            
            {rewardedExpiry && (
              <div className="p-3 bg-primary/5 rounded-xl border border-primary/10 mb-5">
                <div className="text-[7px] font-bold text-primary tracking-[0.2em] uppercase mb-0.5">Remaining</div>
                <div className="text-xl font-mono font-bold text-foreground">
                  {getRemainingRewardedTime() || "Expiring soon"}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center gap-2 p-3 glass rounded-xl border-black/5">
                <ShieldAlert className="w-4 h-4 text-primary" />
                <div className="text-left">
                  <div className="text-[10px] font-bold leading-tight">Priority Support</div>
                  <div className="text-[7px] text-muted-foreground uppercase">Neural core team</div>
                </div>
              </div>
              <div className="flex items-center gap-2 p-3 glass rounded-xl border-black/5">
                <History className="w-4 h-4 text-primary" />
                <div className="text-left">
                  <div className="text-[10px] font-bold leading-tight">Infinite History</div>
                  <div className="text-[7px] text-muted-foreground uppercase">No archive limits</div>
                </div>
              </div>
            </div>

            <Button 
              variant="ghost" 
              onClick={handleCancelPremium}
              disabled={loadingType === 'Cancel'}
              className="w-full mt-8 text-destructive hover:bg-destructive/10 gap-1.5 font-bold text-[8px] tracking-widest uppercase h-10 rounded-lg"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Cancel protocol
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {adOverlay && (
        <AdOverlay 
          type={adOverlay.type} 
          isOpen={adOverlay.isOpen} 
          onClose={() => setAdOverlay(null)} 
          onReward={onAdRewardGranted}
        />
      )}
    </div>
  );
}