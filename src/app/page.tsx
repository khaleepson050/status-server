
"use client"

import React, { useState, useEffect } from 'react';
import { HomeScreen } from '@/components/screens/HomeScreen';
import { SavedScreen } from '@/components/screens/SavedScreen';
import { PremiumScreen } from '@/components/screens/PremiumScreen';
import { SettingsScreen } from '@/components/screens/SettingsScreen';
import { AboutScreen } from '@/components/screens/AboutScreen';
import { HelpCenterScreen } from '@/components/screens/HelpCenterScreen';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/status/BottomNav';
import { AnimatePresence, motion } from 'framer-motion';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { Capacitor } from '@capacitor/core';

export type TabType = 'home' | 'saved' | 'premium' | 'settings' | 'about' | 'help';

export default function AppMain() {
  const [activeTab, setActiveTab] = useState<TabType>('home');

  useEffect(() => {
    // Log initial screen view
    if (Capacitor.isNativePlatform()) {
      FirebaseAnalytics.setScreenName({ screenName: 'Home' }).catch(() => {});
      FirebaseAnalytics.logEvent({
        name: 'user_location_change',
        params: { location: 'home' }
      }).catch(() => {});
    }
  }, []);

  const handleTabChange = async (tab: TabType) => {
    setActiveTab(tab);
    if (Capacitor.isNativePlatform()) {
      try {
        await FirebaseAnalytics.setScreenName({ screenName: tab.charAt(0).toUpperCase() + tab.slice(1) });
        await FirebaseAnalytics.logEvent({
          name: 'user_location_change',
          params: { location: tab }
        });
      } catch (e) {}
    }
  };

  const renderScreen = () => {
    switch (activeTab) {
      case 'home': return <HomeScreen />;
      case 'saved': return <SavedScreen />;
      case 'premium': return <PremiumScreen />;
      case 'settings': return <SettingsScreen onGoPremium={() => handleTabChange('premium')} />;
      case 'about': return <AboutScreen onBack={() => handleTabChange('home')} />;
      case 'help': return <HelpCenterScreen onBack={() => handleTabChange('home')} />;
      default: return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <Header 
        onLogoClick={() => handleTabChange('home')} 
        onNavigate={(tab) => handleTabChange(tab)}
      />
      
      <main className="flex-1 pb-24 overflow-y-auto overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 5 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -5 }}
            transition={{ duration: 0.15 }}
            className="w-full h-full"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </main>

      <BottomNav activeTab={activeTab as any} onTabChange={handleTabChange as any} />
    </div>
  );
}
