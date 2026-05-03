
"use client"

import React, { useState } from 'react';
import { HomeScreen } from '@/components/screens/HomeScreen';
import { SavedScreen } from '@/components/screens/SavedScreen';
import { PremiumScreen } from '@/components/screens/PremiumScreen';
import { SettingsScreen } from '@/components/screens/SettingsScreen';
import { AboutScreen } from '@/components/screens/AboutScreen';
import { HelpCenterScreen } from '@/components/screens/HelpCenterScreen';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/status/BottomNav';
import { AnimatePresence, motion } from 'framer-motion';

export type TabType = 'home' | 'saved' | 'premium' | 'settings' | 'about' | 'help';

export default function AppMain() {
  const [activeTab, setActiveTab] = useState<TabType>('home');

  const renderScreen = () => {
    switch (activeTab) {
      case 'home': return <HomeScreen />;
      case 'saved': return <SavedScreen />;
      case 'premium': return <PremiumScreen />;
      case 'settings': return <SettingsScreen onGoPremium={() => setActiveTab('premium')} />;
      case 'about': return <AboutScreen onBack={() => setActiveTab('home')} />;
      case 'help': return <HelpCenterScreen onBack={() => setActiveTab('home')} />;
      default: return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <Header 
        onLogoClick={() => setActiveTab('home')} 
        onNavigate={(tab) => setActiveTab(tab)}
      />
      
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

      <BottomNav activeTab={activeTab as any} onTabChange={setActiveTab as any} />
    </div>
  );
}
