"use client"

import React, { useState } from 'react';
import { PlayCircle, Gift, Zap, Crown, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePremium } from '@/hooks/use-premium';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { adService } from '@/lib/ad-service';
import { AdOverlay } from '@/components/ads/AdOverlay';
import { PurchaseService } from '@/lib/purchase-service';
import { cn } from '@/lib/utils';

export function PremiumScreen() {
  const { 
    isPremium, 
    restorePremium, 
    cancelPremium, 
    addAdWatch, 
    adWatchCount, 
    isAdsRemoved, 
    getRemainingRewardedTime,
    setPremiumActive
  } = usePremium();
  const { toast } = useToast();
  const [loadingType, setLoadingType] = useState<string | null>(null);
  const [adOverlay, setAdOverlay] = useState<{ type: 'rewarded', isOpen: boolean, rewardType?: '7h' | '24h' } | null>(null);

  const handleWatchAd = async (type: '7h' | '24h') => {
    setLoadingType(type);
    const available = await adService.loadRewardedAd();
    if (available) {
      setAdOverlay({ type: 'rewarded', isOpen: true, rewardType: type });
    } else {
      toast({
        variant: "destructive",
        title: "Video Unavailable",
        description: "Please try again in a few moments.",
      });
    }
    setLoadingType(null);
  };

  const onAdRewardGranted = async () => {
    if (adOverlay?.rewardType) {
      const type = adOverlay.rewardType;
      const granted = await addAdWatch(type);
      
      if (granted) {
        toast({
          title: "Premium Active",
          description: `Ads removed for ${type}.`,
        });
      } else {
        const threshold = type === '7h' ? 1 : 3;
        toast({
          title: "Progress",
          description: `Video ${adWatchCount[type] + 1}/${threshold} complete.`,
        });
      }
    }
  };

  const handlePurchase = async () => {
    setLoadingType('purchase');
    const success = await PurchaseService.presentPaywall();
    if (success) {
      setPremiumActive('paywall_license');
      toast({ title: "Welcome to Pro", description: "All premium features are now unlocked." });
    } else {
      toast({ variant: "destructive", title: "Purchase Cancelled", description: "You can try again later." });
    }
    setLoadingType(null);
  };

  return (
    <div className="px-3 max-w-4xl mx-auto min-h-screen flex flex-col pt-1 bg-white">
      <Tabs defaultValue={isAdsRemoved() ? "manage" : "rewarded"} className="w-full">
        <TabsList className={cn(
          "grid w-full mb-3 h-8 p-0.5 glass rounded-lg border-black/5",
          isAdsRemoved() ? "grid-cols-3" : "grid-cols-2"
        )}>
          <TabsTrigger value="rewarded" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[7px] tracking-widest uppercase">Rewards</TabsTrigger>
          <TabsTrigger value="payment" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[7px] tracking-widest uppercase">Pricing</TabsTrigger>
          {isAdsRemoved() && (
            <TabsTrigger value="manage" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[7px] tracking-widest uppercase">Status</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="rewarded" className="space-y-2 outline-none">
          {[
            { id: '7h', title: '7 Hours Free', desc: 'No ads for 7 hours', icon: Gift, color: 'primary', target: 1 },
            { id: '24h', title: '24 Hours Free', desc: 'No ads for 24 hours', icon: Zap, color: 'accent', target: 3 }
          ].map((item) => (
            <div key={item.id} className="glass-card p-3 border-black/5 relative bg-white">
              <div className={cn("absolute top-0 right-0 p-1 rounded-bl-lg bg-opacity-10", `bg-${item.color}`)}>
                <item.icon className={cn("w-2.5 h-2.5", `text-${item.color}`)} />
              </div>
              <h3 className="text-[10px] font-bold mb-0.5">{item.title}</h3>
              <p className="text-[7px] text-muted-foreground mb-2">{item.desc} (watch {item.target} video{item.target > 1 ? 's' : ''})</p>
              <div className="space-y-1 mb-2">
                <Progress value={(adWatchCount[item.id] / item.target) * 100} className="h-0.5 bg-black/5" />
              </div>
              <Button 
                className={cn("w-full h-8 rounded-lg font-bold text-[8px] gap-1.5 glass-button", `text-${item.color}`)}
                onClick={() => handleWatchAd(item.id as any)}
                disabled={!!loadingType || isAdsRemoved()}
              >
                <PlayCircle className="w-3 h-3" /> Watch Video
              </Button>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="payment" className="space-y-4 outline-none pb-10">
          <div className="glass-card p-6 border-primary/20 text-center bg-white">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Crown className="w-6 h-6 text-primary fill-current" />
            </div>
            <h2 className="text-sm font-black mb-1">Status Server Pro</h2>
            <p className="text-[9px] text-muted-foreground mb-6">Remove ads forever and support the app.</p>
            
            <Button 
              onClick={handlePurchase} 
              disabled={isPremium || !!loadingType} 
              className="w-full h-10 rounded-xl bg-primary text-[10px] font-bold shadow-lg"
            >
              {loadingType === 'purchase' ? 'Loading...' : 'View Plans'}
            </Button>
          </div>

          <Button variant="ghost" onClick={restorePremium} className="w-full h-8 text-[7px] font-bold tracking-widest uppercase border border-black/5 rounded-lg">
            <RefreshCcw className="w-2.5 h-2.5 mr-1.5" /> Restore Purchase
          </Button>
        </TabsContent>

        <TabsContent value="manage" className="space-y-2 outline-none">
          <div className="glass-card p-4 border-primary/20 text-center bg-white">
            <div className="flex justify-center mb-3">
              <Crown className="w-8 h-8 text-primary fill-primary/10" />
            </div>
            <h3 className="text-[11px] font-black mb-1">Premium Active</h3>
            <p className="text-[8px] text-muted-foreground mb-4">You have full access to all features.</p>
            {getRemainingRewardedTime() && (
              <div className="p-2 bg-primary/5 rounded-lg border border-primary/10 mb-4 text-[10px] font-mono font-bold">
                {getRemainingRewardedTime()}
              </div>
            )}
            <Button variant="ghost" onClick={cancelPremium} className="w-full h-8 text-destructive text-[7px] font-bold tracking-widest uppercase hover:bg-destructive/10 rounded-lg">
              Deactivate
            </Button>
          </div>
        </TabsContent>
      </Tabs>
      {adOverlay && (
        <AdOverlay type="rewarded" isOpen={adOverlay.isOpen} onClose={() => setAdOverlay(null)} onReward={onAdRewardGranted} />
      )}
    </div>
  );
}