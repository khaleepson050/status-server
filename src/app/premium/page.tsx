
"use client"

import React, { useState } from 'react';
import { Crown, Zap, PlayCircle, CreditCard, CheckCircle2, Star, Clock, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePremium } from '@/hooks/use-premium';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";

export default function PremiumPage() {
  const { isPremium, togglePremium, addAdWatch, adWatchCount, isAdsRemoved, getRemainingRewardedTime } = usePremium();
  const { toast } = useToast();
  const [loadingType, setLoadingType] = useState<string | null>(null);

  const remainingTime = getRemainingRewardedTime();

  const handleWatchAd = (type: '7h' | '24h') => {
    setLoadingType(type);
    // Simulate watching ad
    setTimeout(() => {
      const granted = addAdWatch(type);
      setLoadingType(null);
      if (granted) {
        toast({
          title: "Reward Activated!",
          description: `Ads removed for the next ${type}.`,
        });
      } else {
        toast({
          title: "Ad Completed",
          description: `Progress: ${adWatchCount[type] + 1}/3 videos watched.`,
        });
      }
    }, 2000);
  };

  const handlePurchase = (plan: string) => {
    setLoadingType(plan);
    setTimeout(() => {
      togglePremium(true);
      setLoadingType(null);
      toast({
        title: "Upgrade Successful",
        description: `You are now a PRO user with the ${plan} plan.`,
      });
    }, 1500);
  };

  return (
    <div className="pb-32 px-6 max-w-4xl mx-auto min-h-screen flex flex-col">
      <header className="text-center mb-8 mt-6">
        <motion.div 
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 4 }}
          className="inline-block p-4 glass rounded-[2rem] mb-4 border-primary/30"
        >
          <Crown className="w-10 h-10 text-primary fill-current drop-shadow-[0_0_10px_rgba(165,180,252,0.5)]" />
        </motion.div>
        <h1 className="text-3xl font-black tracking-tighter uppercase">Premium <span className="text-primary">Vault</span></h1>
        {remainingTime && (
          <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 glass rounded-full border-accent/30 animate-pulse">
            <Clock className="w-3 h-3 text-accent" />
            <span className="text-[10px] font-bold text-accent uppercase tracking-widest">{remainingTime}</span>
          </div>
        )}
      </header>

      <Tabs defaultValue="rewarded" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8 h-12 p-1 glass rounded-2xl border-white/5">
          <TabsTrigger value="rewarded" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-xs tracking-widest transition-all">REWARDED</TabsTrigger>
          <TabsTrigger value="payment" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-xs tracking-widest transition-all">PAYMENT</TabsTrigger>
        </TabsList>

        <TabsContent value="rewarded" className="space-y-4 outline-none">
          <div className="glass-card p-6 border-white/5 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-2 bg-accent/20 rounded-bl-xl">
              <Gift className="w-4 h-4 text-accent" />
            </div>
            <h3 className="text-lg font-bold mb-1">Standard Unlock</h3>
            <p className="text-xs text-muted-foreground mb-4">Watch 3 videos to remove ads for 7 hours</p>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                <span>Progress</span>
                <span>{adWatchCount['7h']}/3</span>
              </div>
              <Progress value={(adWatchCount['7h'] / 3) * 100} className="h-2 bg-white/5" />
            </div>
            <Button 
              className="w-full h-12 rounded-xl font-bold gap-2 glass-button bg-primary/10 border-primary/20 text-primary hover:bg-primary/20"
              onClick={() => handleWatchAd('7h')}
              disabled={loadingType === '7h' || isAdsRemoved()}
            >
              <PlayCircle className="w-5 h-5" />
              {loadingType === '7h' ? "LOADING..." : "WATCH VIDEO"}
            </Button>
          </div>

          <div className="glass-card p-6 border-white/5 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-2 bg-primary/20 rounded-bl-xl">
              <Zap className="w-4 h-4 text-primary" />
            </div>
            <h3 className="text-lg font-bold mb-1">Elite Unlock</h3>
            <p className="text-xs text-muted-foreground mb-4">Watch 3 videos to remove ads for 24 hours</p>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                <span>Progress</span>
                <span>{adWatchCount['24h']}/3</span>
              </div>
              <Progress value={(adWatchCount['24h'] / 3) * 100} className="h-2 bg-white/5" />
            </div>
            <Button 
              className="w-full h-12 rounded-xl font-bold gap-2 glass-button bg-accent/10 border-accent/20 text-accent hover:bg-accent/20"
              onClick={() => handleWatchAd('24h')}
              disabled={loadingType === '24h' || isAdsRemoved()}
            >
              <PlayCircle className="w-5 h-5" />
              {loadingType === '24h' ? "LOADING..." : "WATCH VIDEO"}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="payment" className="space-y-4 outline-none">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-8 border-primary/30 text-center relative overflow-hidden"
          >
            {isPremium && <div className="absolute inset-0 bg-primary/10 animate-pulse pointer-events-none" />}
            <div className="text-[10px] text-primary font-black uppercase tracking-[0.3em] mb-2">Popular Protocol</div>
            <div className="text-4xl font-black mb-1 tracking-tighter">$0.99</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-6">Per Month</div>
            
            <Button 
              onClick={() => handlePurchase('Monthly')}
              disabled={isPremium || loadingType === 'Monthly'}
              className="w-full h-14 rounded-2xl font-black bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_rgba(165,180,252,0.2)]"
            >
              {isPremium ? "ACTIVE PROTOCOL" : (loadingType === 'Monthly' ? "PROCESSING..." : "ACTIVATE MONTHLY")}
            </Button>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-8 border-accent/30 text-center relative"
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground px-4 py-1 rounded-full text-[8px] font-black uppercase tracking-widest shadow-lg">Best Value</div>
            <div className="text-4xl font-black mb-1 tracking-tighter">$3.99</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-6">Per Year (Save 65%)</div>
            
            <Button 
              onClick={() => handlePurchase('Yearly')}
              disabled={isPremium || loadingType === 'Yearly'}
              className="w-full h-14 rounded-2xl font-black glass-button border-accent/50 text-accent hover:bg-accent/10"
            >
              {isPremium ? "ACTIVE PROTOCOL" : (loadingType === 'Yearly' ? "PROCESSING..." : "ACTIVATE YEARLY")}
            </Button>
          </motion.div>

          <div className="pt-4 flex flex-col gap-3">
            {[
              "Permanent Ad Removal",
              "High Fidelity Resolution",
              "Encrypted Cloud Backup",
              "Priority Neural Support"
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3 glass rounded-2xl border-white/5">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span className="text-xs font-bold uppercase tracking-widest opacity-80">{feature}</span>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
      
      <p className="mt-8 text-[8px] text-center text-muted-foreground uppercase tracking-[0.4em] opacity-50">
        All transactions encrypted via neural handshake
      </p>
    </div>
  );
}
