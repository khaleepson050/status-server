"use client"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, RefreshCcw, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Network } from '@capacitor/network';

export function NoInternetOverlay() {
  const [isOffline, setIsOffline] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    const checkInitialStatus = async () => {
      try {
        const status = await Network.getStatus();
        setIsOffline(!status.connected);
      } catch (e) {
        setIsOffline(!navigator.onLine);
      }
    };

    checkInitialStatus();

    const listener = Network.addListener('networkStatusChange', status => {
      setIsOffline(!status.connected);
    });

    return () => {
      listener.then(l => l.remove());
    };
  }, []);

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      const status = await Network.getStatus();
      setTimeout(() => {
        setIsOffline(!status.connected);
        setIsRetrying(false);
      }, 1500);
    } catch (e) {
      setTimeout(() => {
        setIsOffline(!navigator.onLine);
        setIsRetrying(false);
      }, 1500);
    }
  };

  return (
    <AnimatePresence>
      {isOffline && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[3000] bg-background flex flex-col items-center justify-center p-6 text-center"
        >
          <div className="relative mb-8">
            <motion.div
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ duration: 4, repeat: Infinity }}
              className="w-32 h-32 bg-destructive/10 rounded-full flex items-center justify-center border-2 border-destructive/20"
            >
              <WifiOff className="w-16 h-16 text-destructive" />
            </motion.div>
            <div className="absolute -top-2 -right-2 bg-background p-2 rounded-full border border-destructive/20 shadow-lg" title="Connection Alert">
              <AlertTriangle className="w-6 h-6 text-destructive animate-pulse" />
            </div>
          </div>

          <div className="space-y-3 max-w-xs">
            <h2 className="text-2xl font-black tracking-tight">Ba ka da gizo (Offline)</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              An rasa hadin yanar gizo. Da fatan a duba data ko wifi dinka domin duba sabbin statuses.
            </p>
          </div>

          <div className="mt-10 w-full max-w-[240px] space-y-4">
            <Button 
              onClick={handleRetry}
              disabled={isRetrying}
              className="w-full h-14 rounded-2xl bg-primary text-primary-foreground font-bold shadow-lg gap-2"
            >
              <RefreshCcw className={`w-5 h-5 ${isRetrying ? 'animate-spin' : ''}`} />
              {isRetrying ? "Checking connection..." : "Sake gwadawa"}
            </Button>
            
            <p className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
              Offline protocols active
            </p>
          </div>

          <div className="absolute inset-0 -z-10 opacity-5 pointer-events-none overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,var(--primary)_0%,transparent_70%)] blur-[120px]" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
