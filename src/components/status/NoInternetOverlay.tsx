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
          <div className="relative mb-6">
            <motion.div
              animate={{ 
                scale: [1, 1.05, 1],
                rotate: [0, 3, -3, 0]
              }}
              transition={{ duration: 4, repeat: Infinity }}
              className="w-24 h-24 bg-destructive/10 rounded-full flex items-center justify-center border border-destructive/20"
            >
              <WifiOff className="w-10 h-10 text-destructive" />
            </motion.div>
            <div className="absolute -top-1 -right-1 bg-background p-1.5 rounded-full border border-destructive/20 shadow-lg">
              <AlertTriangle className="w-4 h-4 text-destructive animate-pulse" />
            </div>
          </div>

          <div className="space-y-2 max-w-[200px]">
            <h2 className="text-base font-black tracking-tight">No Connection</h2>
            <p className="text-[10px] text-muted-foreground leading-tight px-4">
              You are currently offline. Please check your network settings to view new statuses.
            </p>
          </div>

          <div className="mt-8 w-full max-w-[200px] space-y-3">
            <Button 
              onClick={handleRetry}
              disabled={isRetrying}
              className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg gap-2 text-[10px]"
            >
              <RefreshCcw className={`w-3.5 h-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
              {isRetrying ? "Reconnecting..." : "Retry Connection"}
            </Button>
            
            <p className="text-[7px] font-bold tracking-[0.4em] text-muted-foreground uppercase">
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
