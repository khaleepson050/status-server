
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

  // Update countdown every minute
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
    <div className="px-6 max-w-4xl mx-auto min-h-screen flex flex-col pt-2">
      <Tabs defaultValue={activeTab} className="w-full">
        <TabsList className={cn(
          "grid w-full mb-8 h-12 p-1 glass rounded-2xl border-black/5",
          isAdsRemoved() ? "grid-cols-3" : "grid-cols-2"
        )}>
          <TabsTrigger value="rewarded" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] tracking-widest transition-all uppercase">Rewarded</TabsTrigger>
          <TabsTrigger value="payment" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] tracking-widest transition-all uppercase">Payment</TabsTrigger>
          {isAdsRemoved() && (
            <TabsTrigger value="manage" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] tracking-widest transition-all uppercase">Manage</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="rewarded" className="space-y-4 outline-none">
          <div className="glass-card p-6 border-black/5 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-2 bg-accent/10 rounded-bl-xl">
              <Gift className="w-4 h-4 text-accent" />
            </div>
            <h3 className="text-lg font-bold mb-1">Standard bypass</h3>
            <p className="text-xs text-muted-foreground mb-4">Watch 1 video to disable ads for 7 hours</p>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-[10px] font-bold tracking-widest">
                <span>Network progress</span>
                <span>{adWatchCount['7h']}/1</span>
              </div>
              <Progress value={(adWatchCount['7h'] / 1) * 100} className="h-2 bg-black/5" />
            </div>
            <Button 
              className="w-full h-12 rounded-xl font-bold gap-2 glass-button bg-primary/10 border-primary/20 text-primary"
              onClick={() => handleWatchAd('7h')}
              disabled={loadingType === '7h' || isAdsRemoved()}
            >
              <PlayCircle className="w-5 h-5" />
              {loadingType === '7h' ? "Syncing ad..." : "Watch video"}
            </Button>
          </div>

          <div className="glass-card p-6 border-black/5 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-2 bg-primary/10 rounded-bl-xl">
              <Zap className="w-4 h-4 text-primary" />
            </div>
            <h3 className="text-lg font-bold mb-1">Elite bypass</h3>
            <p className="text-xs text-muted-foreground mb-4">Watch 3 videos to disable ads for 24 hours</p>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-[10px] font-bold tracking-widest">
                <span>Network progress</span>
                <span>{adWatchCount['24h']}/3</span>
              </div>
              <Progress value={(adWatchCount['24h'] / 3) * 100} className="h-2 bg-black/5" />
            </div>
            <Button 
              className="w-full h-12 rounded-xl font-bold gap-2 glass-button bg-accent/10 border-accent/20 text-accent"
              onClick={() => handleWatchAd('24h')}
              disabled={loadingType === '24h' || isAdsRemoved()}
            >
              <PlayCircle className="w-5 h-5" />
              {loadingType === '24h' ? "Syncing ad..." : "Watch video"}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="payment" className="space-y-4 outline-none pb-12">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-8 border-primary/20 text-center relative overflow-hidden"
          >
            {isPremium && <div className="absolute inset-0 bg-primary/10 animate-pulse pointer-events-none" />}
            <div className="text-[10px] text-primary font-black tracking-[0.3em] mb-2">Monthly access</div>
            <div className="text-4xl font-black mb-1 tracking-tighter">$0.99</div>
            <div className="text-[10px] text-muted-foreground tracking-widest mb-6 uppercase">Subscription protocol</div>
            <Button 
              onClick={() => handlePurchase('Monthly')}
              disabled={isPremium || loadingType === 'Monthly'}
              className="w-full h-14 rounded-2xl font-bold bg-primary text-primary-foreground shadow-lg"
            >
              {isPremium ? "Active protocol" : (loadingType === 'Monthly' ? "Processing..." : "Activate monthly")}
            </Button>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-8 border-accent/20 text-center relative"
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground px-4 py-1 rounded-full text-[8px] font-bold tracking-widest shadow-lg uppercase">Optimal efficiency</div>
            <div className="text-4xl font-black mb-1 tracking-tighter">$3.99</div>
            <div className="text-[10px] text-muted-foreground tracking-widest mb-6 uppercase">Annual commitment</div>
            <Button 
              onClick={() => handlePurchase('Yearly')}
              disabled={isPremium || loadingType === 'Yearly'}
              className="w-full h-14 rounded-2xl font-bold glass-button border-accent/30 text-accent"
            >
              {isPremium ? "Active protocol" : (loadingType === 'Yearly' ? "Processing..." : "Activate yearly")}
            </Button>
          </motion.div>

          <div className="pt-8 text-center">
            <p className="text-[9px] text-muted-foreground mb-4 uppercase tracking-[0.2em]">Already have an active protocol?</p>
            <Button 
              variant="ghost" 
              onClick={handleRestore}
              disabled={isPremium || loadingType === 'Restore'}
              className="w-full h-12 rounded-xl border border-black/5 glass-button gap-2 text-[10px] font-bold tracking-widest uppercase"
            >
              <RefreshCcw className={cn("w-3.5 h-3.5", loadingType === 'Restore' && "animate-spin")} />
              {loadingType === 'Restore' ? "Syncing purchases..." : "Restore protocol"}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="manage" className="space-y-4 outline-none">
          <AnimatePresence mode="wait">
            {isAdsRemoved() ? (
              <motion.div 
                key="active-manage"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4"
              >
                <div className="glass-card p-8 border-primary/20 text-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Crown className="w-20 h-20 text-primary" />
                  </div>
                  <h3 className="text-xl font-black mb-2 tracking-tight">Status: Pro Active</h3>
                  <p className="text-xs text-muted-foreground mb-6">Your neural archive is currently bypassing all advertising protocols.</p>
                  
                  {rewardedExpiry && (
                    <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 mb-8">
                      <div className="text-[9px] font-bold text-primary tracking-[0.3em] uppercase mb-1">Session remaining</div>
                      <div className="text-2xl font-mono font-bold text-foreground">
                        {getRemainingRewardedTime() || "Expiring soon"}
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-4 glass rounded-2xl border-black/5">
                      <ShieldAlert className="w-5 h-5 text-primary" />
                      <div className="text-left">
                        <div className="text-xs font-bold">Priority Support</div>
                        <div className="text-[9px] text-muted-foreground">Neural core team available 24/7</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-4 glass rounded-2xl border-black/5">
                      <History className="w-5 h-5 text-primary" />
                      <div className="text-left">
                        <div className="text-xs font-bold">Infinite History</div>
                        <div className="text-[9px] text-muted-foreground">No limits on status preservation</div>
                      </div>
                    </div>
                  </div>

                  <Button 
                    variant="ghost" 
                    onClick={handleCancelPremium}
                    disabled={loadingType === 'Cancel'}
                    className="w-full mt-12 text-destructive hover:bg-destructive/10 gap-2 font-bold text-[10px] tracking-widest uppercase h-12 rounded-xl"
                  >
                    <Trash2 className="w-4 h-4" />
                    {loadingType === 'Cancel' ? "Terminating..." : "Cancel protocol"}
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="empty-manage"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-20 text-center"
              >
                <Crown className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
                <p className="text-xs text-muted-foreground">No active premium protocols detected.</p>
              </motion.div>
            )}
          </AnimatePresence>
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
