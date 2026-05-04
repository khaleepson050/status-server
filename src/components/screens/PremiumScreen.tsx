
"use client"

import React, { useState } from 'react';
import { Crown, PlayCircle, RefreshCcw, Gift, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePremium } from '@/hooks/use-premium';
import { adService } from '@/lib/ad-service';
import { useToast } from '@/hooks/use-toast';
import { Progress } from "@/components/ui/progress";
import { AdOverlay } from '@/components/ads/AdOverlay';

export function PremiumScreen() {
  const { isAdsRemoved, addReward, rewardProgress, getRemainingTime, restore } = usePremium();
  const { toast } = useToast();
  const [adOpen, setAdOpen] = useState(false);
  const [rewardType, setRewardType] = useState<'7h' | '24h' | null>(null);

  const startAd = async (type: '7h' | '24h') => {
    const ready = await adService.loadRewardedAd();
    if (ready) {
      setRewardType(type);
      setAdOpen(true);
      adService.showRewardedAd();
    } else {
      toast({ title: "Ad not ready", description: "Please wait a moment." });
    }
  };

  const handleReward = async () => {
    if (!rewardType) return;
    const activated = await addReward(rewardType);
    if (activated) {
      toast({ title: "Premium Activated", description: `Ads removed for ${rewardType}.` });
    } else {
      toast({ title: "Progress Recorded", description: "Watch more to unlock." });
    }
  };

  return (
    <div className="px-4 pt-4 pb-24 bg-white min-h-screen space-y-4">
      <div className="glass-card p-6 border-primary/20 text-center">
        <Crown className="w-12 h-12 text-primary mx-auto mb-4" />
        <h2 className="text-xl font-black mb-1">Status Server Pro</h2>
        <p className="text-[10px] text-muted-foreground mb-6">Remove ads and support high-fidelity protocols.</p>
        <Button className="w-full font-bold h-11">Go Premium</Button>
        <Button variant="ghost" className="w-full mt-2 text-[8px] font-bold uppercase tracking-widest" onClick={restore}>
          <RefreshCcw className="w-3 h-3 mr-2" /> Restore Purchase
        </Button>
      </div>

      <h3 className="text-[10px] font-bold text-primary tracking-widest uppercase ml-1">Daily Rewards</h3>
      
      <div className="space-y-3">
        <div className="glass-card p-4 border-black/5 bg-gray-50/30">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h4 className="text-[12px] font-bold">7 Hours Ad-Free</h4>
              <p className="text-[9px] text-muted-foreground">Watch 1 short video</p>
            </div>
            <Gift className="w-5 h-5 text-primary" />
          </div>
          <Button 
            disabled={isAdsRemoved()} 
            onClick={() => startAd('7h')}
            className="w-full h-10 bg-white border-black/5 text-primary hover:bg-primary/5 font-bold text-[10px]"
          >
            <PlayCircle className="w-4 h-4 mr-2" /> Watch Video
          </Button>
        </div>

        <div className="glass-card p-4 border-black/5 bg-gray-50/30">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h4 className="text-[12px] font-bold">24 Hours Ad-Free</h4>
              <p className="text-[9px] text-muted-foreground">Watch 3 videos ({rewardProgress}/3)</p>
            </div>
            <Zap className="w-5 h-5 text-accent" />
          </div>
          <Progress value={(rewardProgress / 3) * 100} className="h-1 mb-3" />
          <Button 
            disabled={isAdsRemoved()} 
            onClick={() => startAd('24h')}
            className="w-full h-10 bg-white border-black/5 text-accent hover:bg-accent/5 font-bold text-[10px]"
          >
            <PlayCircle className="w-4 h-4 mr-2" /> {rewardProgress === 2 ? 'Final Video' : 'Watch Video'}
          </Button>
        </div>
      </div>

      {isAdsRemoved() && (
        <div className="p-4 bg-primary/10 rounded-xl text-center border border-primary/20">
          <p className="text-[10px] font-bold text-primary">Status: Premium Active</p>
          <p className="text-[8px] font-mono mt-1 uppercase">{getRemainingTime() || 'Lifetime'}</p>
        </div>
      )}

      {adOpen && <AdOverlay type="rewarded" isOpen={adOpen} onClose={() => setAdOpen(false)} onReward={handleReward} />}
    </div>
  );
}
