
"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { useToast } from '@/hooks/use-toast';
import { ImagePlaceholder } from '@/lib/placeholder-images';
import { Capacitor } from '@capacitor/core';
import { StorageService } from '@/lib/storage-service';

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

  useEffect(() => {
    const loadSaved = async () => {
      const saved = await StorageService.get('status_saver_gallery');
      if (saved) {
        setSavedMedia(saved);
      }
    };
    
    loadSaved();

    const requestPerms = async () => {
      try {
        if (Capacitor.isPluginAvailable('LocalNotifications')) {
          await LocalNotifications.requestPermissions();
        }
        if (Capacitor.isPluginAvailable('Filesystem')) {
          await Filesystem.requestPermissions();
        }
      } catch (e) {
        console.warn('Permissions request failed:', e);
      }
    };
    
    requestPerms();
  }, []);

  useEffect(() => {
    StorageService.set('status_saver_gallery', savedMedia);
  }, [savedMedia]);

  const saveMedia = useCallback(async (item: ImagePlaceholder) => {
    try {
      // Simulate native file saving
      if (Capacitor.isNativePlatform()) {
        // In a real scenario, you'd download the image and write to disk
        console.log(`Writing ${item.id} to gallery...`);
      }
      
      setSavedMedia(prev => {
        if (prev.find(m => m.id === item.id)) return prev;
        return [item, ...prev];
      });
      
      toast({
        title: "Saved to gallery",
        description: "Media is now available offline.",
      });
    } catch (e) {
      console.error('Save failed', e);
    }
  }, [toast]);

  const saveMultipleMedia = useCallback(async (items: ImagePlaceholder[]) => {
    setSavedMedia(prev => {
      const newItems = items.filter(item => !prev.find(p => p.id === item.id));
      return [...newItems, ...prev];
    });
    toast({
      title: "Bulk save",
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
      title: "Bulk delete",
      description: `${ids.length} items removed from archive.`,
    });
  }, [toast]);

  useEffect(() => {
    const monitorFolder = async () => {
      setIsMonitoring(true);
      const interval = setInterval(async () => {
        const randomChance = Math.random() > 0.95; 
        if (randomChance && Capacitor.isPluginAvailable('LocalNotifications')) {
          await LocalNotifications.schedule({
            notifications: [
              {
                title: "New status detected",
                body: "A friend just posted a new status. Tap to view and save!",
                id: Math.floor(Math.random() * 10000),
                schedule: { at: new Date(Date.now() + 1000) },
              }
            ]
          });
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
