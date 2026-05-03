
"use client"

import React, { useState } from 'react';
import { PlayCircle, Gift, Zap, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePremium } from '@/hooks/use-premium';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { adService } from '@/lib/ad-service';
import { AdOverlay } from '@/components/ads/AdOverlay';

export function PremiumScreen() {
  const { isPremium, purchasePremium, addAdWatch, adWatchCount, isAdsRemoved } = usePremium();
  const { toast } = useToast();
  const [loadingType, setLoadingType] = useState<'7h' | '24h' | 'Monthly' | 'Yearly' | null>(null);
  const [adOverlay, setAdOverlay] = useState<{ type: 'rewarded', isOpen: boolean, rewardType?: '7h' | '24h' } | null>(null);

  const handleWatchAd = async (type: '7h' | '24h') => {
    setLoadingType(type);
    
    // Check if ad is available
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
    const productId = plan === 'Monthly' ? 'pro_monthly_subscription' : 'pro_yearly_subscription';
    
    const success = await purchasePremium(productId);
    
    if (success) {
      toast({
        title: "Protocol upgraded",
        description: `Lifetime pro status enabled via ${plan} subscription.`,
      });
    } else {
      toast({
        variant: "destructive",
        title: "Purchase failed",
        description: "Could not complete the transaction. Please try again.",
      });
    }
    setLoadingType(null);
  };

  return (
    <div className="px-6 max-w-4xl mx-auto min-h-screen flex flex-col pt-2">
      <Tabs defaultValue="rewarded" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8 h-12 p-1 glass rounded-2xl border-black/5">
          <TabsTrigger value="rewarded" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-xs tracking-widest transition-all">Rewarded</TabsTrigger>
          <TabsTrigger value="payment" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-xs tracking-widest transition-all">Payment</TabsTrigger>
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

        <TabsContent value="payment" className="space-y-4 outline-none">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-8 border-primary/20 text-center relative overflow-hidden"
          >
            {isPremium && <div className="absolute inset-0 bg-primary/10 animate-pulse pointer-events-none" />}
            <div className="text-[10px] text-primary font-black tracking-[0.3em] mb-2">Monthly access</div>
            <div className="text-4xl font-black mb-1 tracking-tighter">$0.99</div>
            <div className="text-[10px] text-muted-foreground tracking-widest mb-6">Subscription model</div>
            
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
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground px-4 py-1 rounded-full text-[8px] font-bold tracking-widest shadow-lg">Optimal efficiency</div>
            <div className="text-4xl font-black mb-1 tracking-tighter">$3.99</div>
            <div className="text-[10px] text-muted-foreground tracking-widest mb-6">Annual commitment</div>
            
            <Button 
              onClick={() => handlePurchase('Yearly')}
              disabled={isPremium || loadingType === 'Yearly'}
              className="w-full h-14 rounded-2xl font-bold glass-button border-accent/30 text-accent"
            >
              {isPremium ? "Active protocol" : (loadingType === 'Yearly' ? "Processing..." : "Activate yearly")}
            </Button>
          </motion.div>
        </TabsContent>
      </Tabs>

      {/* Reward Video Overlay */}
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
