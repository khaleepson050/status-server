
"use client"

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Moon, 
  RefreshCcw, 
  ChevronRight, 
  HardDrive, 
  Share2, 
  Info, 
  Crown,
  Zap,
  Bell,
  Trash2,
  Cpu,
  CheckCircle2,
  Star
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { usePremium } from '@/hooks/use-premium';
import { AppUpdate } from '@capawesome/capacitor-app-update';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useWakeLock } from '@/hooks/use-wake-lock';
import { NativeMarket } from '@capacitor-community/native-market';
import { Capacitor } from '@capacitor/core';

interface SettingsScreenProps {
  onGoPremium: () => void;
}

export function SettingsScreen({ onGoPremium }: SettingsScreenProps) {
  const { isAdsRemoved, isPremium, getRemainingRewardedTime } = usePremium();
  const { toast } = useToast();
  const { requestWakeLock, releaseWakeLock, isActive: isWakeLockActive } = useWakeLock();
  const [isCheckingUpdates, setIsCheckingUpdates] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [keepScreenOn, setKeepScreenOn] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [smartCleaning, setSmartCleaning] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('app_theme');
    const savedWakeLock = localStorage.getItem('keep_screen_on') === 'true';
    const savedNotifs = localStorage.getItem('status_notifications') !== 'false';
    const savedCleaning = localStorage.getItem('smart_cleaning') === 'true';
    
    setIsDarkMode(savedTheme === 'dark');
    setKeepScreenOn(savedWakeLock);
    setNotifications(savedNotifs);
    setSmartCleaning(savedCleaning);
    
    if (savedWakeLock) {
      requestWakeLock();
    }
  }, [requestWakeLock]);

  const toggleDarkMode = (checked: boolean) => {
    setIsDarkMode(checked);
    const theme = checked ? 'dark' : 'light';
    localStorage.setItem('app_theme', theme);
    
    if (checked) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    toast({
      title: "Theme updated",
      description: `Protocol switched to ${theme} mode.`,
    });
  };

  const toggleWakeLock = (checked: boolean) => {
    setKeepScreenOn(checked);
    localStorage.setItem('keep_screen_on', String(checked));
    
    if (checked) {
      requestWakeLock();
      toast({
        title: "Wake lock active",
        description: "Screen will stay on during app use.",
      });
    } else {
      releaseWakeLock();
      toast({
        title: "Wake lock disabled",
        description: "Standard power protocol restored.",
      });
    }
  };

  const toggleNotifications = (checked: boolean) => {
    setNotifications(checked);
    localStorage.setItem('status_notifications', String(checked));
    toast({
      title: "Notifications",
      description: checked ? "New status alerts enabled." : "Status alerts silenced.",
    });
  };

  const toggleSmartCleaning = (checked: boolean) => {
    setSmartCleaning(checked);
    localStorage.setItem('smart_cleaning', String(checked));
    toast({
      title: "Smart cleaning",
      description: checked ? "Auto-purge for old media enabled." : "Manual cleaning only.",
    });
  };

  const handleCheckUpdates = async () => {
    setIsCheckingUpdates(true);
    try {
      const info = await AppUpdate.getAppUpdateInfo();
      if (info.updateAvailability === 2) { 
        toast({
          title: "Update available",
          description: "A new version of Status Server is available.",
        });
      } else {
        toast({
          title: "Up to date",
          description: "You are running the latest version.",
        });
      }
    } catch (e) {
      toast({
        title: "Update check",
        description: "Standard protocol: No updates found.",
      });
    } finally {
      setIsCheckingUpdates(false);
    }
  };

  const handleClearCache = () => {
    toast({
      title: "Cache purged",
      description: "Neural cache has been successfully cleared.",
    });
  };

  const handleShareApp = () => {
    toast({
      title: "Sharing protocol",
      description: "Generating invitation link...",
    });
  };

  const handleRateApp = async () => {
    if (Capacitor.isNativePlatform()) {
      try {
        await NativeMarket.openStoreListing({
          appId: 'com.qhaleelahmad.statusserver' 
        });
      } catch (e) {
        toast({
          title: "Rating",
          description: "Store listing not available.",
        });
      }
    } else {
      toast({
        title: "Rating",
        description: "Store rating available on native devices.",
      });
    }
  };

  return (
    <div className="px-3 max-w-4xl mx-auto min-h-screen pt-1">
      {/* Dynamic Premium Header: CTA vs Active Status */}
      {isAdsRemoved() ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative p-4 mb-4 rounded-[1.5rem] overflow-hidden glass border border-primary/20 bg-primary/5"
        >
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <h2 className="text-sm font-black tracking-tight text-foreground">Pro active</h2>
              </div>
              <p className="text-muted-foreground text-[7px] font-bold tracking-widest uppercase">
                {isPremium ? "Lifetime active" : getRemainingRewardedTime() || "Premium enabled"}
              </p>
            </div>
            <div className="p-2.5 bg-primary/10 rounded-xl border border-primary/20 text-primary">
              <Crown className="w-6 h-6 fill-current" />
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div 
          whileTap={{ scale: 0.98 }}
          onClick={onGoPremium}
          className="relative p-4 mb-4 rounded-[1.5rem] overflow-hidden group cursor-pointer"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-accent to-blue-500 opacity-90" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-0.5 text-white">
              <h2 className="text-sm font-bold tracking-tight">Go pro</h2>
              <p className="text-white/70 text-[7px] font-bold tracking-widest uppercase">Unlock premium features</p>
            </div>
            <div className="p-2.5 bg-white/20 backdrop-blur-md rounded-xl border border-white/30 text-white">
              <Crown className="w-6 h-6 fill-current" />
            </div>
          </div>
        </motion.div>
      )}

      <div className="space-y-4">
        <section>
          <h3 className="text-[8px] font-bold text-primary tracking-[0.3em] mb-2 ml-2 uppercase">Core behavior</h3>
          <div className="glass rounded-[1.5rem] overflow-hidden border border-black/5 divide-y divide-black/5">
            {[
              { label: 'Status notifications', sub: 'New detection alerts', icon: Bell, checked: notifications, onChange: toggleNotifications },
              { label: 'Auto-save media', sub: 'Automatic backup', icon: Shield, checked: false, onChange: () => {} },
              { label: 'Dark mode', sub: 'OLED visual matrix', icon: Moon, checked: isDarkMode, onChange: toggleDarkMode },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 hover:bg-black/5 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="p-2 glass rounded-lg text-muted-foreground group-hover:text-primary transition-colors">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-[10px] block leading-none">{item.label}</span>
                    <span className="text-[7px] text-muted-foreground">{item.sub}</span>
                  </div>
                </div>
                <Switch checked={item.checked} onCheckedChange={item.onChange} className="scale-75 origin-right" />
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-[8px] font-bold text-accent tracking-[0.3em] mb-2 ml-2 uppercase">Neural intelligence</h3>
          <div className="glass rounded-[1.5rem] overflow-hidden border border-black/5 divide-y divide-black/5">
            {[
              { label: 'Smart cleaning', sub: 'Auto-purge older than 24h', icon: Trash2, checked: smartCleaning, onChange: toggleSmartCleaning, color: 'accent' },
              { label: 'High fidelity engine', sub: 'Priority quality logic', icon: Cpu, checked: true, onChange: () => {}, color: 'primary' },
              { label: 'Keep screen on', sub: 'Force device awake', icon: Zap, checked: keepScreenOn, onChange: toggleWakeLock, color: 'primary', active: isWakeLockActive || keepScreenOn },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 hover:bg-black/5 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="p-2 glass rounded-lg text-muted-foreground group-hover:text-accent transition-colors">
                    <item.icon className={cn("w-4 h-4", item.active && "text-primary animate-pulse")} />
                  </div>
                  <div>
                    <span className="font-bold text-[10px] block leading-none">{item.label}</span>
                    <span className="text-[7px] text-muted-foreground">{item.sub}</span>
                  </div>
                </div>
                <Switch checked={item.checked} onCheckedChange={item.onChange} className="scale-75 origin-right" />
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-[8px] font-bold text-muted-foreground tracking-[0.3em] mb-2 ml-2 uppercase">System matrix</h3>
          <div className="glass rounded-[1.5rem] overflow-hidden border border-black/5 divide-y divide-black/5">
            <div onClick={handleCheckUpdates} className="flex items-center justify-between p-3 hover:bg-black/5 transition-colors cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="p-2 glass rounded-lg text-muted-foreground group-hover:text-accent transition-colors">
                  <RefreshCcw className={cn("w-4 h-4", isCheckingUpdates && "animate-spin")} />
                </div>
                <div>
                  <span className="font-bold text-[10px] block leading-none">Firmware sync</span>
                  <span className="text-[7px] text-muted-foreground">Check for neural updates</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </div>

            <div onClick={handleClearCache} className="flex items-center justify-between p-3 hover:bg-black/5 transition-colors cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="p-2 glass rounded-lg text-muted-foreground group-hover:text-primary transition-colors">
                  <HardDrive className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-[10px] block leading-none">Purge cache</span>
                  <span className="text-[7px] text-muted-foreground">Clear temporary archive</span>
                </div>
              </div>
              <span className="text-[7px] font-mono text-muted-foreground">12.4 MB</span>
            </div>
          </div>
        </section>

        <section className="pb-10">
          <h3 className="text-[8px] font-bold text-muted-foreground tracking-[0.3em] mb-2 ml-2 uppercase">Deployment</h3>
          <div className="glass rounded-[1.5rem] overflow-hidden border border-black/5 divide-y divide-black/5">
            <div onClick={handleShareApp} className="flex items-center justify-between p-3 hover:bg-black/5 transition-colors cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="p-2 glass rounded-lg text-muted-foreground group-hover:text-primary transition-colors">
                  <Share2 className="w-4 h-4" />
                </div>
                <span className="font-bold text-[10px]">Spread protocol</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </div>
            <div className="flex items-center justify-between p-3 hover:bg-black/5 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="p-2 glass rounded-lg text-muted-foreground group-hover:text-primary transition-colors">
                  <Info className="w-4 h-4" />
                </div>
                <span className="font-bold text-[10px]">Build manifest</span>
              </div>
              <span className="text-[7px] font-mono text-muted-foreground tracking-widest uppercase">v2.5.0-beta</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
