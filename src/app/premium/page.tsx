
"use client"

import React from 'react';
import { Crown, CheckCircle2, Star, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PremiumPage() {
  const perks = [
    { title: "Ad-Free Experience", description: "No more interruptions while browsing.", icon: ShieldCheck },
    { title: "High-Quality Downloads", description: "Save media in full original resolution.", icon: Star },
    { title: "Auto-Save Feature", description: "Automatically backup statuses you view.", icon: CheckCircle2 },
  ];

  return (
    <div className="pb-32 px-6 max-w-4xl mx-auto min-h-screen flex flex-col">
      <header className="text-center mb-12 mt-4">
        <div className="inline-block p-4 glass rounded-full mb-4 animate-bounce border-primary/50">
          <Crown className="w-10 h-10 text-primary fill-current" />
        </div>
        <h1 className="text-3xl font-bold tracking-tighter mb-2">UPGRADE TO <span className="text-primary">PRO</span></h1>
        <p className="text-muted-foreground uppercase text-xs tracking-[0.3em]">Elite Status Management</p>
      </header>

      <div className="space-y-4 mb-10">
        {perks.map((perk, i) => (
          <div key={i} className="glass-card p-5 flex items-start gap-4 animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
            <div className="p-3 bg-primary/20 rounded-xl text-primary">
              <perk.icon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg">{perk.title}</h3>
              <p className="text-muted-foreground text-sm">{perk.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto pb-10">
        <div className="glass-card p-6 border-primary/50 text-center mb-6">
          <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-2">Premium Annual Plan</div>
          <div className="text-4xl font-bold mb-4">$9.99<span className="text-lg font-light text-muted-foreground">/yr</span></div>
          <Button className="w-full h-14 bg-primary text-primary-foreground text-lg font-bold rounded-2xl hover:bg-primary/90 transition-all active:scale-95 shadow-[0_0_20px_rgba(165,180,252,0.3)]">
            START 7-DAY FREE TRIAL
          </Button>
          <p className="text-[10px] text-muted-foreground mt-4 uppercase tracking-tighter">Secure payment via neural link</p>
        </div>
      </div>
    </div>
  );
}
