
"use client"

import React from 'react';
import { Crown, CheckCircle2, Star, ShieldCheck, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePremium } from '@/hooks/use-premium';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';

export default function PremiumPage() {
  const { isPremium, togglePremium } = usePremium();
  const { toast } = useToast();

  const perks = [
    { title: "Ad-Free Matrix", description: "Zero interruptions while browsing statuses.", icon: ShieldCheck },
    { title: "Neural Downloads", description: "Save media in full raw resolution.", icon: Star },
    { title: "Ghost Mode", description: "View statuses without leaving a digital trace.", icon: CheckCircle2 },
  ];

  const handleUpgrade = () => {
    togglePremium();
    toast({
      title: isPremium ? "Subscription Paused" : "Upgrade Successful",
      description: isPremium ? "PRO features deactivated." : "You are now a PRO user. Ads removed.",
    });
  };

  return (
    <div className="pb-32 px-6 max-w-4xl mx-auto min-h-screen flex flex-col">
      <header className="text-center mb-12 mt-8">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
          transition={{ repeat: Infinity, duration: 4 }}
          className="inline-block p-5 glass rounded-[2.5rem] mb-6 border-primary/50 relative"
        >
          <Crown className="w-12 h-12 text-primary fill-current drop-shadow-[0_0_15px_rgba(165,180,252,0.8)]" />
          <div className="absolute -top-1 -right-1">
            <Zap className="w-5 h-5 text-accent fill-current animate-pulse" />
          </div>
        </motion.div>
        <h1 className="text-4xl font-black tracking-tighter mb-2">PRO <span className="text-primary">ARCHIVE</span></h1>
        <p className="text-muted-foreground uppercase text-[10px] tracking-[0.5em] font-bold">Elite Status Management</p>
      </header>

      <div className="space-y-4 mb-10">
        {perks.map((perk, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6 flex items-start gap-4 border-white/5"
          >
            <div className="p-3 bg-primary/10 rounded-2xl text-primary border border-primary/20">
              <perk.icon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg tracking-tight">{perk.title}</h3>
              <p className="text-muted-foreground text-sm tracking-tight">{perk.description}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-auto pb-10">
        <motion.div 
          layout
          className="glass-card p-8 border-primary/30 text-center mb-6 relative overflow-hidden"
        >
          {isPremium && (
            <div className="absolute inset-0 bg-primary/5 animate-pulse pointer-events-none" />
          )}
          <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-2 font-bold">Annual Protocol Plan</div>
          <div className="text-5xl font-black mb-6 tracking-tighter">
            {isPremium ? "ACTIVE" : "$9.99"}
            {!isPremium && <span className="text-lg font-light text-muted-foreground tracking-normal ml-1">/yr</span>}
          </div>
          
          <Button 
            onClick={handleUpgrade}
            className={`w-full h-16 text-lg font-black rounded-[2rem] transition-all active:scale-95 shadow-[0_0_30px_rgba(165,180,252,0.3)]
              ${isPremium ? "bg-white/5 border border-white/10 text-white" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}
          >
            {isPremium ? "MANAGE SUBSCRIPTION" : "START 7-DAY FREE TRIAL"}
          </Button>
          
          <p className="text-[9px] text-muted-foreground mt-4 uppercase tracking-widest opacity-60">
            Secure neural handshake via encrypted link
          </p>
        </motion.div>
      </div>
    </div>
  );
}
