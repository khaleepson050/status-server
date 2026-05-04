"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { useToast } from '@/hooks/use-toast';
import { ImagePlaceholder } from '@/lib/placeholder-images';
import { Capacitor } from '@capacitor/core';
import { StorageService } from '@/lib/storage-service';
import { WhatsAppService } from '@/lib/whatsapp-service';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';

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
      const saved = await StorageService.get('status_saver_gallery_v2');
      if (saved) {
        setSavedMedia(saved);
      }
    };
    
    loadSaved();

    const setupNativeServices = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          await LocalNotifications.requestPermissions();
          await Filesystem.requestPermissions();

          const scheduled = await LocalNotifications.getPending();
          const hasDailyReminder = scheduled.notifications.some(n => n.id === 101);

          if (!hasDailyReminder) {
            await LocalNotifications.schedule({
              notifications: [
                {
                  title: "New Statuses Detected",
                  body: "Your friends have posted new updates. Archive them before they vanish!",
                  id: 101,
                  schedule: { on: { hour: 10, minute: 0 }, repeats: true, allowWhileIdle: true },
                }
              ]
            });
          }
        } catch (e) {
          console.warn('Native services setup failed:', e);
        }
      }
    };
    
    setupNativeServices();
  }, []);

  useEffect(() => {
    StorageService.set('status_saver_gallery_v2', savedMedia);
  }, [savedMedia]);

  const scanForNewStatuses = useCallback(async () => {
    try {
      const newItems = await WhatsAppService.scanStatuses();
      if (newItems.length > 0) {
        toast({
          title: "New Statuses Detected",
          description: `${newItems.length} new items found for archival.`,
        });
        
        if (Capacitor.isNativePlatform()) {
          await FirebaseAnalytics.logEvent({
            name: 'statuses_detected',
            params: { count: newItems.length }
          });

          await LocalNotifications.schedule({
            notifications: [
              {
                title: "Neural Scan Complete",
                body: `${newItems.length} new statuses are ready to be preserved.`,
                id: Math.floor(Math.random() * 1000),
                schedule: { at: new Date(Date.now() + 500) }
              }
            ]
          });
        }
      } else {
        toast({
          title: "System Optimized",
          description: "All status protocols are up to date.",
        });
      }
    } catch (e) {
      console.error('Scan protocol error', e);
    }
  }, [toast]);

  const saveMedia = useCallback(async (item: ImagePlaceholder) => {
    try {
      const success = await WhatsAppService.savePermanently(item.id, item.imageUrl);
      
      if (success) {
        setSavedMedia(prev => {
          if (prev.find(m => m.id === item.id)) return prev;
          return [item, ...prev];
        });
        
        if (Capacitor.isNativePlatform()) {
          await FirebaseAnalytics.logEvent({
            name: 'status_saved',
            params: { id: item.id, type: item.imageUrl.includes('video') ? 'video' : 'image' }
          });
        }

        toast({
          title: "Archive Successful",
          description: "Media has been indexed in your neural vault.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Archive Failed",
          description: "Could not establish a permanent link to the media.",
        });
      }
    } catch (e) {
      console.error('Save operation failed', e);
    }
  }, [toast]);

  const saveMultipleMedia = useCallback(async (items: ImagePlaceholder[]) => {
    let savedCount = 0;
    for (const item of items) {
      const success = await WhatsAppService.savePermanently(item.id, item.imageUrl);
      if (success) savedCount++;
    }

    setSavedMedia(prev => {
      const newItems = items.filter(item => !prev.find(p => p.id === item.id));
      return [...newItems, ...prev];
    });
    
    if (Capacitor.isNativePlatform()) {
      await FirebaseAnalytics.logEvent({
        name: 'bulk_archive_complete',
        params: { count: savedCount }
      });
    }

    toast({
      title: "Bulk Archive Complete",
      description: `${savedCount} protocols have been permanently preserved.`,
    });
  }, [toast]);

  const deleteMedia = useCallback(async (id: string) => {
    setSavedMedia(prev => prev.filter(m => m.id !== id));
    
    if (Capacitor.isNativePlatform()) {
      await FirebaseAnalytics.logEvent({
        name: 'status_deleted',
        params: { id }
      });
    }

    toast({
      title: "Archive Purged",
      description: "Media has been removed from your local vault.",
    });
  }, [toast]);

  const deleteMultipleMedia = useCallback(async (ids: string[]) => {
    setSavedMedia(prev => prev.filter(m => !ids.includes(m.id)));
    
    if (Capacitor.isNativePlatform()) {
      await FirebaseAnalytics.logEvent({
        name: 'bulk_purge_complete',
        params: { count: ids.length }
      });
    }

    toast({
      title: "Vault Cleanup Complete",
      description: `${ids.length} entries have been purged.`,
    });
  }, [toast]);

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
