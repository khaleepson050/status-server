
"use client"

import React, { useState } from 'react';
import { 
  Bell, 
  HardDrive, 
  Info, 
  Share2, 
  Palette, 
  Shield, 
  Crown, 
  RefreshCcw,
  ChevronRight,
  Zap,
  Moon
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { usePremium } from '@/hooks/use-premium';
import { AppUpdate } from '@capawesome/capacitor-app-update';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function SettingsPage() {
  const { isPremium } = usePremium();
  const { toast } = useToast();
  const [isCheckingUpdates, setIsCheckingUpdates] = useState(false);

  const handleCheckUpdates = async () => {
    setIsCheckingUpdates(true);
    try {
      // Integration with Capawesome App Update plugin
      const info = await AppUpdate.getAppUpdateInfo();
      if (info.updateAvailability === 2) { // 2 = UPDATE_AVAILABLE
        toast({
          title: "Update Available",
          description: "A new version of Status Server is available.",
        });
      } else {
        toast({
          title: "Up to Date",
          description: "You are running the latest version.",
        });
      }
    } catch (e) {
      toast({
        title: "Update Check",
        description: "Standard protocol: No updates found in this environment.",
      });
    } finally {
      setIsCheckingUpdates(false);
    }
  };

  return (
    <div className="pb-32 px-6 max-w-4xl mx-auto min-h-screen">
      <header className="mb-8 mt-4 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter uppercase">SETTINGS</h1>
          <p className="text-muted-foreground text-sm uppercase tracking-widest">System Protocols</p>
        </div>
        <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center text-accent">
          <Zap className="w-6 h-6 fill-current" />
        </div>
      </header>

      {/* Pro Version Card */}
      {!isPremium && (
        <Link href="/premium">
          <motion.div 
            whileTap={{ scale: 0.98 }}
            className="relative p-6 mb-8 rounded-[2.5rem] overflow-hidden group cursor-pointer"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary via-accent to-purple-500 animate-gradient-x opacity-90" />
            <div className="relative z-10 flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="text-2xl font-black text-background tracking-tight">GO PRO</h2>
                <p className="text-background/70 text-[10px] font-bold uppercase tracking-widest">Unlock Neural Archive Features</p>
              </div>
              <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30 text-background">
                <Crown className="w-8 h-8 fill-current" />
              </div>
            </div>
          </motion.div>
        </Link>
      )}

      <div className="space-y-10">
        {/* Behavior Group */}
        <section>
          <h3 className="text-[10px] font-bold text-primary tracking-[0.4em] mb-4 ml-2 uppercase">Core Behavior</h3>
          <div className="glass rounded-[2.5rem] overflow-hidden border border-white/5 divide-y divide-white/5">
            <div className="flex items-center justify-between p-6 hover:bg-white/5 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-primary transition-colors">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bold text-sm block">Auto-Save Media</span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-tighter">Automatic library backup</span>
                </div>
              </div>
              <Switch defaultChecked={false} />
            </div>

            <div className="flex items-center justify-between p-6 hover:bg-white/5 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-accent transition-colors">
                  <Moon className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bold text-sm block">Dark Mode</span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-tighter">OLED optimized interface</span>
                </div>
              </div>
              <Switch defaultChecked={true} disabled />
            </div>
          </div>
        </section>

        {/* System Group */}
        <section>
          <h3 className="text-[10px] font-bold text-accent tracking-[0.4em] mb-4 ml-2 uppercase">System Matrix</h3>
          <div className="glass rounded-[2.5rem] overflow-hidden border border-white/5 divide-y divide-white/5">
            <div 
              onClick={handleCheckUpdates}
              className="flex items-center justify-between p-6 hover:bg-white/5 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-accent transition-colors">
                  <RefreshCcw className={cn("w-6 h-6", isCheckingUpdates && "animate-spin")} />
                </div>
                <div>
                  <span className="font-bold text-sm block">Check for Updates</span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-tighter">Latest firmware check</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </div>

            <div className="flex items-center justify-between p-6 hover:bg-white/5 transition-colors cursor-pointer group">
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-primary transition-colors">
                  <HardDrive className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bold text-sm block">Clear Cache</span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-tighter">Purge temporary files</span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground">12.4 MB</span>
            </div>
          </div>
        </section>

        {/* App Info Group */}
        <section>
          <h3 className="text-[10px] font-bold text-muted-foreground tracking-[0.4em] mb-4 ml-2 uppercase">Deployment Info</h3>
          <div className="glass rounded-[2.5rem] overflow-hidden border border-white/5 divide-y divide-white/5">
            <div className="flex items-center justify-between p-6 hover:bg-white/5 transition-colors cursor-pointer group">
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-primary transition-colors">
                  <Share2 className="w-6 h-6" />
                </div>
                <span className="font-bold text-sm">Spread the Protocol</span>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </div>
            <div className="flex items-center justify-between p-6 hover:bg-white/5 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-primary transition-colors">
                  <Info className="w-6 h-6" />
                </div>
                <span className="font-bold text-sm">Build Manifest</span>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">v2.5.0-BETA</span>
            </div>
          </div>
        </section>
      </div>

      <div className="mt-16 text-center">
        <p className="text-[8px] text-muted-foreground uppercase tracking-[0.6em]">Neural Link Encrypted</p>
      </div>
    </div>
  );
}
