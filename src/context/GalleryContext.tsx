
"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { useToast } from '@/hooks/use-toast';
import { ImagePlaceholder } from '@/lib/placeholder-images';
import { Capacitor } from '@capacitor/core';

interface GalleryContextType {
  savedMedia: ImagePlaceholder[];
  saveMedia: (item: ImagePlaceholder) => Promise<void>;
  saveMultipleMedia: (items: ImagePlaceholder[]) => Promise<void>;
  deleteMedia: (id: string) => Promise<void>;
  deleteMultipleMedia: (ids: string[]) => Promise<void>;
  isMonitoring: boolean;
}

const GalleryContext = createContext<GalleryContextType | undefined>(undefined);

export function GalleryProvider({ children }: { children: React.ReactNode }) {
  const [savedMedia, setSavedMedia] = useState<ImagePlaceholder[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const { toast } = useToast();

  // Load saved media from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('status_saver_gallery');
    if (saved) {
      try {
        setSavedMedia(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse saved media', e);
      }
    }

    // Request Notification Permissions safely
    const requestPerms = async () => {
      try {
        if (Capacitor.isPluginAvailable('LocalNotifications')) {
          const status = await LocalNotifications.checkPermissions();
          if (status.display !== 'granted') {
            await LocalNotifications.requestPermissions();
          }
        }
      } catch (e) {
        console.warn('Notifications permission request failed or not supported:', e);
      }
    };
    
    requestPerms();
  }, []);

  // Persist to local storage
  useEffect(() => {
    localStorage.setItem('status_saver_gallery', JSON.stringify(savedMedia));
  }, [savedMedia]);

  const saveMedia = useCallback(async (item: ImagePlaceholder) => {
    setSavedMedia(prev => {
      if (prev.find(m => m.id === item.id)) return prev;
      return [item, ...prev];
    });
    
    toast({
      title: "Saved to Gallery",
      description: "Media is now available offline.",
    });
  }, [toast]);

  const saveMultipleMedia = useCallback(async (items: ImagePlaceholder[]) => {
    setSavedMedia(prev => {
      const newItems = items.filter(item => !prev.find(p => p.id === item.id));
      return [...newItems, ...prev];
    });
    toast({
      title: "Bulk Save",
      description: `${items.length} items saved to your archive.`,
    });
  }, [toast]);

  const deleteMedia = useCallback(async (id: string) => {
    setSavedMedia(prev => prev.filter(m => m.id !== id));
    toast({
      title: "Removed",
      description: "Media deleted from local archive.",
    });
  }, [toast]);

  const deleteMultipleMedia = useCallback(async (ids: string[]) => {
    setSavedMedia(prev => prev.filter(m => !ids.includes(m.id)));
    toast({
      title: "Bulk Delete",
      description: `${ids.length} items removed from archive.`,
    });
  }, [toast]);

  // Background "Monitoring" Simulation with safety checks
  useEffect(() => {
    const monitorFolder = async () => {
      setIsMonitoring(true);
      const interval = setInterval(async () => {
        const randomChance = Math.random() > 0.95; 
        if (randomChance) {
          try {
            if (Capacitor.isPluginAvailable('LocalNotifications')) {
              await LocalNotifications.schedule({
                notifications: [
                  {
                    title: "New Status Detected",
                    body: "A friend just posted a new status. Tap to view and save!",
                    id: Math.floor(Math.random() * 10000),
                    schedule: { at: new Date(Date.now() + 1000) },
                    sound: 'default',
                  }
                ]
              });
            }
          } catch (e) {
            // Silently fail for background notifications if not supported
          }
        }
      }, 120000);

      return () => clearInterval(interval);
    };

    monitorFolder();
  }, []);

  return (
    <GalleryContext.Provider value={{ savedMedia, saveMedia, saveMultipleMedia, deleteMedia, deleteMultipleMedia, isMonitoring }}>
      {children}
    </GalleryContext.Provider>
  );
}

export function useGallery() {
  const context = useContext(GalleryContext);
  if (context === undefined) {
    throw new Error('useGallery must be used within a GalleryProvider');
  }
  return context;
}
