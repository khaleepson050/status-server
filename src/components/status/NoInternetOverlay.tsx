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
    const checkStatus = async () => {
      const status = await Network.getStatus();
      setIsOffline(!status.connected);
    };

    checkStatus();

    const listener = Network.addListener('networkStatusChange', status => {
      setIsOffline(!status.connected);
    });

    return () => { listener.then(l => l.remove()); };
  }, []);

  const handleRetry = async () => {
    setIsRetrying(true);
    const status = await Network.getStatus();
    setTimeout(() => {
      setIsOffline(!status.connected);
      setIsRetrying(false);
    }, 1200);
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
          <div className="relative mb-5">
            <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center border border-destructive/20">
              <WifiOff className="w-8 h-8 text-destructive" />
            </div>
            <div className="absolute -top-1 -right-1 bg-background p-1.5 rounded-full border border-destructive/20">
              <AlertTriangle className="w-3 h-3 text-destructive animate-pulse" />
            </div>
          </div>

          <div className="space-y-1.5 max-w-[180px]">
            <h2 className="text-sm font-black tracking-tight">System Offline</h2>
            <p className="text-[9px] text-muted-foreground leading-tight px-2">
              Please check your network connection to access new status protocols.
            </p>
          </div>

          <div className="mt-8 w-full max-w-[160px] space-y-3">
            <Button 
              onClick={handleRetry}
              disabled={isRetrying}
              className="w-full h-10 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg gap-2 text-[9px]"
            >
              <RefreshCcw className={`w-3 h-3 ${isRetrying ? 'animate-spin' : ''}`} />
              {isRetrying ? "Retrying..." : "Reconnect"}
            </Button>
            <p className="text-[6px] font-bold tracking-[0.4em] text-muted-foreground uppercase">
              Neural Link Disconnected
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
