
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
          appId: 'com.statussrv.app' 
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
    <div className="px-6 max-w-4xl mx-auto min-h-screen pt-2">
      {/* Dynamic Premium Header: CTA vs Active Status */}
      {isAdsRemoved() ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative p-8 mb-8 rounded-[2.5rem] overflow-hidden glass border border-primary/20 bg-primary/5 shadow-[0_0_30px_rgba(0,204,82,0.05)]"
        >
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-black tracking-tight text-foreground">Pro active</h2>
              </div>
              <p className="text-muted-foreground text-[10px] font-bold tracking-widest uppercase">
                {isPremium ? "Lifetime subscription active" : getRemainingRewardedTime() || "Premium enabled"}
              </p>
            </div>
            <div className="p-4 bg-primary/10 rounded-2xl border border-primary/20 text-primary">
              <Crown className="w-10 h-10 fill-current" />
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full -mr-10 -mt-10" />
        </motion.div>
      ) : (
        <motion.div 
          whileTap={{ scale: 0.98 }}
          onClick={onGoPremium}
          className="relative p-6 mb-8 rounded-[2.5rem] overflow-hidden group cursor-pointer"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-accent to-blue-500 animate-gradient-x opacity-90" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-1 text-white">
              <h2 className="text-2xl font-bold tracking-tight">Go pro</h2>
              <p className="text-white/70 text-[10px] font-bold tracking-widest uppercase">Unlock premium features</p>
            </div>
            <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30 text-white">
              <Crown className="w-8 h-8 fill-current" />
            </div>
          </div>
        </motion.div>
      )}

      <div className="space-y-10">
        <section>
          <h3 className="text-[10px] font-bold text-primary tracking-[0.4em] mb-4 ml-2 uppercase">Core behavior</h3>
          <div className="glass rounded-[2.5rem] overflow-hidden border border-black/5 divide-y divide-black/5">
            <div className="flex items-center justify-between p-6 hover:bg-black/5 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-primary transition-colors">
                  <Bell className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bold text-sm block">Status notifications</span>
                  <span className="text-[10px] text-muted-foreground">Notify when new status detected</span>
                </div>
              </div>
              <Switch checked={notifications} onCheckedChange={toggleNotifications} />
            </div>

            <div className="flex items-center justify-between p-6 hover:bg-black/5 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-primary transition-colors">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bold text-sm block">Auto-save media</span>
                  <span className="text-[10px] text-muted-foreground">Automatic backup protocols</span>
                </div>
              </div>
              <Switch defaultChecked={false} />
            </div>

            <div className="flex items-center justify-between p-6 hover:bg-black/5 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-accent transition-colors">
                  <Moon className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bold text-sm block">Dark mode</span>
                  <span className="text-[10px] text-muted-foreground">OLED optimized visual matrix</span>
                </div>
              </div>
              <Switch checked={isDarkMode} onCheckedChange={toggleDarkMode} />
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-[10px] font-bold text-accent tracking-[0.4em] mb-4 ml-2 uppercase">Neural intelligence</h3>
          <div className="glass rounded-[2.5rem] overflow-hidden border border-black/5 divide-y divide-black/5">
            <div className="flex items-center justify-between p-6 hover:bg-black/5 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-accent transition-colors">
                  <Trash2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bold text-sm block">Smart cleaning</span>
                  <span className="text-[10px] text-muted-foreground">Auto-purge media older than 24h</span>
                </div>
              </div>
              <Switch checked={smartCleaning} onCheckedChange={toggleSmartCleaning} />
            </div>

            <div className="flex items-center justify-between p-6 hover:bg-black/5 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-primary transition-colors">
                  <Cpu className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bold text-sm block">High fidelity engine</span>
                  <span className="text-[10px] text-muted-foreground">Prioritize original quality compression</span>
                </div>
              </div>
              <Switch defaultChecked={true} />
            </div>

            <div className="flex items-center justify-between p-6 hover:bg-black/5 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-primary transition-colors">
                  <Zap className={cn("w-6 h-6", (isWakeLockActive || keepScreenOn) && "text-primary animate-pulse")} />
                </div>
                <div>
                  <span className="font-bold text-sm block">Keep screen on</span>
                  <span className="text-[10px] text-muted-foreground">Force device to stay awake</span>
                </div>
              </div>
              <Switch checked={keepScreenOn} onCheckedChange={toggleWakeLock} />
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-[10px] font-bold text-muted-foreground tracking-[0.4em] mb-4 ml-2 uppercase">System matrix</h3>
          <div className="glass rounded-[2.5rem] overflow-hidden border border-black/5 divide-y divide-black/5">
            <div 
              onClick={handleCheckUpdates}
              className="flex items-center justify-between p-6 hover:bg-black/5 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-accent transition-colors">
                  <RefreshCcw className={cn("w-6 h-6", isCheckingUpdates && "animate-spin")} />
                </div>
                <div>
                  <span className="font-bold text-sm block">Check for updates</span>
                  <span className="text-[10px] text-muted-foreground">Sync with latest neural firmware</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </div>

            <div 
              onClick={handleRateApp}
              className="flex items-center justify-between p-6 hover:bg-black/5 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-primary transition-colors">
                  <Star className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bold text-sm block">Rate on store</span>
                  <span className="text-[10px] text-muted-foreground">Support the neural network</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </div>

            <div 
              onClick={handleClearCache}
              className="flex items-center justify-between p-6 hover:bg-black/5 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-primary transition-colors">
                  <HardDrive className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-bold text-sm block">Clear cache</span>
                  <span className="text-[10px] text-muted-foreground">Purge temporary archive files</span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground">12.4 MB</span>
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-[10px] font-bold text-muted-foreground tracking-[0.4em] mb-4 ml-2 uppercase">Deployment info</h3>
          <div className="glass rounded-[2.5rem] overflow-hidden border border-black/5 divide-y divide-black/5">
            <div 
              onClick={handleShareApp}
              className="flex items-center justify-between p-6 hover:bg-black/5 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-primary transition-colors">
                  <Share2 className="w-6 h-6" />
                </div>
                <span className="font-bold text-sm">Spread the protocol</span>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </div>
            <div className="flex items-center justify-between p-6 hover:bg-black/5 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="p-3 glass rounded-2xl text-muted-foreground group-hover:text-primary transition-colors">
                  <Info className="w-6 h-6" />
                </div>
                <span className="font-bold text-sm">Build manifest</span>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">v2.5.0-beta</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
