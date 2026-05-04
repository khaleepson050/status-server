"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { Capacitor } from '@capacitor/core';
import { StorageService } from '@/lib/storage-service';
import { WhatsAppService } from '@/lib/whatsapp-service';
import { useToast } from '@/hooks/use-toast';
import { ImagePlaceholder, PlaceHolderImages } from '@/lib/placeholder-images';

interface GalleryContextType {
  savedMedia: ImagePlaceholder[];
  activeMedia: ImagePlaceholder[];
  saveMedia: (item: ImagePlaceholder) => Promise<void>;
  saveMultipleMedia: (items: ImagePlaceholder[]) => Promise<void>;
  deleteMedia: (id: string) => Promise<void>;
  deleteMultipleMedia: (ids: string[]) => Promise<void>;
  scanForNewStatuses: (isInitial?: boolean) => Promise<boolean>;
  isLoading: boolean;
  isInitialScanComplete: boolean;
}

const GalleryContext = createContext<GalleryContextType | undefined>(undefined);

export function GalleryProvider({ children }: { children: React.ReactNode }) {
  const [savedMedia, setSavedMedia] = useState<ImagePlaceholder[]>([]);
  const [activeMedia, setActiveMedia] = useState<ImagePlaceholder[]>(PlaceHolderImages);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialScanComplete, setIsInitialScanComplete] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const init = async () => {
      const saved = await StorageService.get('status_saver_gallery_v3');
      if (saved) setSavedMedia(saved);

      if (Capacitor.isNativePlatform()) {
        try {
          await LocalNotifications.requestPermissions();
          const scheduled = await LocalNotifications.getPending();
          if (!scheduled.notifications.some(n => n.id === 101)) {
            await LocalNotifications.schedule({
              notifications: [
                {
                  title: "Daily Status Update",
                  body: "Check out new statuses from your friends before they disappear!",
                  id: 101,
                  schedule: { on: { hour: 10, minute: 0 }, repeats: true },
                }
              ]
            });
          }
        } catch (e) {}
      }
    };
    init();
  }, []);

  useEffect(() => {
    StorageService.set('status_saver_gallery_v3', savedMedia);
  }, [savedMedia]);

  const scanForNewStatuses = useCallback(async (isInitial: boolean = false) => {
    setIsLoading(true);
    try {
      const discovered = await WhatsAppService.scanStatuses();
      if (discovered.length > 0) {
        setActiveMedia(prev => [...discovered, ...prev].slice(0, 100));
        
        if (Capacitor.isNativePlatform()) {
          await FirebaseAnalytics.logEvent({
            name: isInitial ? 'app_launch_sync_complete' : 'scan_complete',
            params: { count: discovered.length }
          });
        }
        
        if (!isInitial) {
          toast({ title: "Scan Complete", description: `${discovered.length} new items found.` });
        }
      } else if (!isInitial) {
        toast({ title: "System Synced", description: "No new statuses detected." });
      }
      
      if (isInitial) setIsInitialScanComplete(true);
      return true;
    } catch (e) {
      console.error(e);
      if (isInitial) setIsInitialScanComplete(true);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const saveMedia = useCallback(async (item: ImagePlaceholder) => {
    const success = await WhatsAppService.savePermanently(item.id, item.imageUrl);
    if (success) {
      const savedPath = await WhatsAppService.getSavedMediaPath(item.id);
      const newItem = { ...item, imageUrl: savedPath || item.imageUrl };
      setSavedMedia(prev => [newItem, ...prev]);
      
      if (Capacitor.isNativePlatform()) {
        await FirebaseAnalytics.logEvent({ 
          name: 'media_download_success', 
          params: { id: item.id, type: item.imageUrl.includes('.mp4') ? 'video' : 'image' } 
        });
      }
      
      toast({ title: "Archived", description: "Status saved to local vault." });
    }
  }, [toast]);

  const saveMultipleMedia = useCallback(async (items: ImagePlaceholder[]) => {
    for (const item of items) {
      await WhatsAppService.savePermanently(item.id, item.imageUrl);
    }
    setSavedMedia(prev => [...items, ...prev]);
    
    if (Capacitor.isNativePlatform()) {
      await FirebaseAnalytics.logEvent({ name: 'bulk_save_complete', params: { count: items.length } });
    }
    
    toast({ title: "Bulk Saved", description: `${items.length} items archived.` });
  }, [toast]);

  const deleteMedia = useCallback(async (id: string) => {
    setSavedMedia(prev => prev.filter(m => m.id !== id));
    toast({ title: "Deleted", description: "Item removed from archive." });
  }, [toast]);

  const deleteMultipleMedia = useCallback(async (ids: string[]) => {
    setSavedMedia(prev => prev.filter(m => !ids.includes(m.id)));
    toast({ title: "Purge Complete", description: `${ids.length} items removed.` });
  }, [toast]);

  return (
    <GalleryContext.Provider value={{ 
      savedMedia, activeMedia, saveMedia, saveMultipleMedia, 
      deleteMedia, deleteMultipleMedia, scanForNewStatuses, isLoading,
      isInitialScanComplete
    }}>
      {children}
    </GalleryContext.Provider>
  );
}

export const useGallery = () => {
  const context = useContext(GalleryContext);
  if (!context) throw new Error('useGallery must be used within GalleryProvider');
  return context;
};