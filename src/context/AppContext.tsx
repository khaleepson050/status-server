"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Preferences } from '@capacitor/preferences';
import { StorageService } from '@/lib/storage-service';
import { StatusScanner, DiscoveredMedia } from '@/services/statusScanner';

interface AppContextType {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  activeMedia: DiscoveredMedia[];
  savedMedia: any[];
  isLoading: boolean;
  scanStatuses: () => Promise<void>;
  saveToVault: (item: any) => void;
  removeFromVault: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeMedia, setActiveMedia] = useState<DiscoveredMedia[]>([]);
  const [savedMedia, setSavedMedia] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const init = async () => {
      const { value: theme } = await Preferences.get({ key: 'theme' });
      const saved = await StorageService.get('vault_data_v1') || [];
      
      setIsDarkMode(theme === 'dark');
      setSavedMedia(saved);
      
      if (theme === 'dark') document.documentElement.classList.add('dark');
    };
    init();
  }, []);

  const toggleDarkMode = async () => {
    const nextTheme = !isDarkMode ? 'dark' : 'light';
    setIsDarkMode(!isDarkMode);
    await Preferences.set({ key: 'theme', value: nextTheme });
    document.documentElement.classList.toggle('dark');
  };

  const scanStatuses = useCallback(async () => {
    setIsLoading(true);
    const discovered = await StatusScanner.scan();
    setActiveMedia(discovered);
    setIsLoading(false);
  }, []);

  const saveToVault = (item: any) => {
    const updated = [item, ...savedMedia.filter(m => m.id !== item.id)];
    setSavedMedia(updated);
    StorageService.set('vault_data_v1', updated);
  };

  const removeFromVault = (id: string) => {
    const updated = savedMedia.filter(m => m.id !== id);
    setSavedMedia(updated);
    StorageService.set('vault_data_v1', updated);
  };

  return (
    <AppContext.Provider value={{
      isDarkMode, toggleDarkMode, activeMedia, savedMedia,
      isLoading, scanStatuses, saveToVault, removeFromVault
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};
