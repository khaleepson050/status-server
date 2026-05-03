"use client"

import React, { useState, useEffect } from 'react';
import './globals.css';
import { StatusBar } from '@/components/layout/StatusBar';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/status/BottomNav';
import { Toaster } from '@/components/ui/toaster';
import { GalleryProvider } from '@/context/GalleryContext';
import { SplashScreen } from '@/components/layout/SplashScreen';
import { AnimatePresence } from 'framer-motion';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [showSplash, setShowSplash] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Load theme from localStorage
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

  return (
    <html lang="en">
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
              <div key="main-content" className="min-h-screen bg-background relative flex flex-col overflow-hidden text-foreground">
                <div className="fixed top-[-20%] left-[-20%] w-[80%] h-[80%] bg-primary/3 blur-[150px] rounded-full pointer-events-none" />
                <div className="fixed bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-primary/3 blur-[150px] rounded-full pointer-events-none" />
                
                <StatusBar />
                <Header />
                
                <main className="relative z-10 flex-1 overflow-y-auto pb-32 pt-2 safe-area-bottom">
                  {children}
                </main>
                
                <BottomNav />
                <Toaster />
              </div>
            )}
          </AnimatePresence>
        </GalleryProvider>
      </body>
    </html>
  );
}