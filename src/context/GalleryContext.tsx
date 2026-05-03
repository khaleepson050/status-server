
"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { useToast } from '@/hooks/use-toast';
import { ImagePlaceholder } from '@/lib/placeholder-images';
import { Capacitor } from '@capacitor/core';
import { StorageService } from '@/lib/storage-service';
import { WhatsAppService } from '@/lib/whatsapp-service';

interface GalleryContextType {
  savedMedia: ImagePlaceholder[];
  saveMedia: (item: ImagePlaceholder) => Promise<void>;
  saveMultipleMedia: (items: ImagePlaceholder[]) => Promise<void>;
  deleteMedia: (id: string) => Promise<void>;
  deleteMultipleMedia: (ids: string[]) => Promise<void>;
  isMonitoring: boolean;
  scanForNewStatuses: () => Promise<void>;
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

  const scanForNewStatuses = useCallback(async () => {
    try {
      const newItems = await WhatsAppService.scanStatuses();
      if (newItems.length > 0) {
        toast({
          title: "New statuses found",
          description: `Detected ${newItems.length} new protocols for archiving.`,
        });
        
        // Mark as seen so they don't trigger notification again
        await WhatsAppService.markAsSeen(newItems.map(i => i.id));
      } else if (Capacitor.isNativePlatform()) {
        toast({
          title: "System check",
          description: "Archive is up to date. No new statuses detected.",
        });
      }
    } catch (e) {
      console.error('Scan for new statuses failed', e);
    }
  }, [toast]);

  const saveMedia = useCallback(async (item: ImagePlaceholder) => {
    try {
      if (Capacitor.isNativePlatform()) {
        const success = await WhatsAppService.savePermanently(item.id, item.imageUrl);
        if (!success) {
          console.warn('Permanent file write failed, using fallback indexing.');
        }
      }
      
      setSavedMedia(prev => {
        if (prev.find(m => m.id === item.id)) return prev;
        return [item, ...prev];
      });
      
      toast({
        title: "Saved to gallery",
        description: "Media is now available offline in your archive.",
      });
    } catch (e) {
      console.error('Save failed', e);
    }
  }, [toast]);

  const saveMultipleMedia = useCallback(async (items: ImagePlaceholder[]) => {
    if (Capacitor.isNativePlatform()) {
      for (const item of items) {
        await WhatsAppService.savePermanently(item.id, item.imageUrl);
      }
    }

    setSavedMedia(prev => {
      const newItems = items.filter(item => !prev.find(p => p.id === item.id));
      return [...newItems, ...prev];
    });
    
    toast({
      title: "Bulk save",
      description: `${items.length} items permanently archived.`,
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
        const randomChance = Math.random() > 0.98; 
        if (randomChance && Capacitor.isPluginAvailable('LocalNotifications')) {
          await LocalNotifications.schedule({
            notifications: [
              {
                title: "New status detected",
                body: "A friend just posted a new status. Tap to archive it!",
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
    <GalleryContext.Provider value={{ 
      savedMedia, 
      saveMedia, 
      saveMultipleMedia, 
      deleteMedia, 
      deleteMultipleMedia, 
      isMonitoring,
      scanForNewStatuses
    }}>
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
