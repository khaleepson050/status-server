
"use client"

import React, { useState, useEffect } from 'react';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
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
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Initial native setup
    if (Capacitor.isNativePlatform()) {
      NativeSplashScreen.hide().catch(() => {});
    }

    const savedTheme = localStorage.getItem('app_theme');
    const darkModeEnabled = savedTheme === 'dark';
    setIsDarkMode(darkModeEnabled);
    
    if (darkModeEnabled) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    if (showSplash) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [showSplash]);

  if (!mounted) return null;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0, viewport-fit=cover" />
      </head>
      <body className="font-body touch-none">
        <GalleryProvider>
          <AnimatePresence mode="wait">
            {showSplash ? (
              <SplashScreen 
                key="splash" 
                onFinish={() => setShowSplash(false)} 
                isDark={isDarkMode}
              />
            ) : (
              <div key="main-content" className="min-h-screen bg-background relative flex flex-col overflow-hidden text-foreground pt-[env(safe-area-inset-top)]">
                <div className="fixed top-[-20%] left-[-20%] w-[80%] h-[80%] bg-primary/3 blur-[150px] rounded-full pointer-events-none" />
                <div className="fixed bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-primary/3 blur-[150px] rounded-full pointer-events-none" />
                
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
      </body>
    </html>
  );
}
