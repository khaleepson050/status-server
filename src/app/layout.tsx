"use client"

import React, { useState, useEffect } from 'react';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AppProvider } from '@/context/AppContext';
import { GalleryProvider } from '@/context/GalleryContext';
import { SplashScreen } from '@/components/layout/SplashScreen';
import { PageAdListener } from '@/components/page-ad-listener';
import { AppLifecycleListener } from '@/components/AppLifecycleListener';
import { NoInternetOverlay } from '@/components/status/NoInternetOverlay';
import { StatusBar } from '@/components/layout/StatusBar';
import { AnimatePresence } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { SplashScreen as NativeSplashScreen } from '@capacitor/splash-screen';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [showSplash, setShowSplash] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (Capacitor.isNativePlatform()) {
      NativeSplashScreen.hide().catch(() => {});
    }
  }, []);

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0, viewport-fit=cover" />
      </head>
      <body className="font-body touch-none bg-white">
        {mounted ? (
          <AppProvider>
            <GalleryProvider>
              <AnimatePresence mode="wait">
                {showSplash ? (
                  <SplashScreen 
                    key="splash" 
                    onFinish={() => setShowSplash(false)} 
                  />
                ) : (
                  <div key="main-content" className="min-h-screen bg-white relative flex flex-col overflow-hidden text-foreground pt-[env(safe-area-inset-top)]">
                    <StatusBar />
                    <NoInternetOverlay />
                    <PageAdListener />
                    <AppLifecycleListener />
                    {children}
                    <Toaster />
                  </div>
                )}
              </AnimatePresence>
            </GalleryProvider>
          </AppProvider>
        ) : (
          <div className="min-h-screen bg-white" />
        )}
      </body>
    </html>
  );
}
