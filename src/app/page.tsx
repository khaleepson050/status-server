
"use client"

import React, { useState } from 'react';
import { HomeScreen } from '@/components/screens/HomeScreen';
import { SavedScreen } from '@/components/screens/SavedScreen';
import { PremiumScreen } from '@/components/screens/PremiumScreen';
import { SettingsScreen } from '@/components/screens/SettingsScreen';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/status/BottomNav';
import { AnimatePresence, motion } from 'framer-motion';

export type TabType = 'home' | 'saved' | 'premium' | 'settings';

export default function AppMain() {
  const [activeTab, setActiveTab] = useState<TabType>('home');

  const renderScreen = () => {
    switch (activeTab) {
      case 'home': return <HomeScreen />;
      case 'saved': return <SavedScreen />;
      case 'premium': return <PremiumScreen />;
      case 'settings': return <SettingsScreen onGoPremium={() => setActiveTab('premium')} />;
      default: return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <Header onLogoClick={() => setActiveTab('home')} />
      
      <main className="flex-1 pb-32 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </main>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
