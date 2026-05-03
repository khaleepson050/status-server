
"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { useToast } from '@/hooks/use-toast';
import { ImagePlaceholder } from '@/lib/placeholder-images';

interface GalleryContextType {
  savedMedia: ImagePlaceholder[];
  saveMedia: (item: ImagePlaceholder) => Promise<void>;
  deleteMedia: (id: string) => Promise<void>;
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
      setSavedMedia(JSON.parse(saved));
    }

    // Request Notification Permissions
    LocalNotifications.requestPermissions();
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

  const deleteMedia = useCallback(async (id: string) => {
    setSavedMedia(prev => prev.filter(m => m.id !== id));
    toast({
      title: "Removed",
      description: "Media deleted from local archive.",
    });
  }, [toast]);

  // Background "Monitoring" Simulation
  // In a real Android app, this would use a Foreground Service
  useEffect(() => {
    const monitorFolder = async () => {
      setIsMonitoring(true);
      // Simulating a detection of a new status every 60 seconds
      const interval = setInterval(async () => {
        const randomChance = Math.random() > 0.7; // 30% chance of "new status"
        if (randomChance) {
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
      }, 60000);

      return () => clearInterval(interval);
    };

    monitorFolder();
  }, []);

  return (
    <GalleryContext.Provider value={{ savedMedia, saveMedia, deleteMedia, isMonitoring }}>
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
