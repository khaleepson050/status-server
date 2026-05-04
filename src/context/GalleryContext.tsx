"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { Capacitor } from '@capacitor/core';
import { StorageService } from '@/lib/storage-service';
import { WhatsAppService } from '@/lib/whatsapp-service';
import { useToast } from '@/hooks/use-toast';
import { ImagePlaceholder, PlaceHolderImages } from '@/lib/placeholder-images';

interface ExtendedMedia extends ImagePlaceholder {
  nativePath?: string;
}

interface GalleryContextType {
  savedMedia: ImagePlaceholder[];
  activeMedia: ExtendedMedia[];
  saveMedia: (item: ExtendedMedia) => Promise<void>;
  saveMultipleMedia: (items: ExtendedMedia[]) => Promise<void>;
  deleteMedia: (id: string) => Promise<void>;
  deleteMultipleMedia: (ids: string[]) => Promise<void>;
  scanForNewStatuses: (isInitial?: boolean) => Promise<boolean>;
  isLoading: boolean;
  isInitialScanComplete: boolean;
}

const GalleryContext = createContext<GalleryContextType | undefined>(undefined);

export function GalleryProvider({ children }: { children: React.ReactNode }) {
  const [savedMedia, setSavedMedia] = useState<ImagePlaceholder[]>([]);
  const [activeMedia, setActiveMedia] = useState<ExtendedMedia[]>(PlaceHolderImages);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialScanComplete, setIsInitialScanComplete] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const init = async () => {
      const saved = await StorageService.get('saved_vault_v4');
      if (saved) setSavedMedia(saved);

      if (Capacitor.isNativePlatform()) {
        try {
          await LocalNotifications.requestPermissions();
          const scheduled = await LocalNotifications.getPending();
          if (!scheduled.notifications.some(n => n.id === 101)) {
            await LocalNotifications.schedule({
              notifications: [
                {
                  title: "Fresh Statuses Ready",
                  body: "Preserve your friends' memories before they disappear in 24 hours!",
                  id: 101,
                  schedule: { on: { hour: 9, minute: 30 }, repeats: true },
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
    StorageService.set('saved_vault_v4', savedMedia);
  }, [savedMedia]);

  const scanForNewStatuses = useCallback(async (isInitial: boolean = false) => {
    setIsLoading(true);
    try {
      const discovered = await WhatsAppService.scanStatuses();
      if (discovered.length > 0) {
        setActiveMedia(discovered);
        
        if (Capacitor.isNativePlatform()) {
          await FirebaseAnalytics.logEvent({
            name: isInitial ? 'app_launch_sync_complete' : 'manual_scan_complete',
            params: { count: discovered.length }
          });
        }
        
        if (!isInitial) {
          toast({ title: "Scan Complete", description: `Discovered ${discovered.length} items.` });
        }
      } else {
        // Fallback to placeholders if native scan returns nothing (like on browser)
        if (!Capacitor.isNativePlatform()) {
           setActiveMedia(PlaceHolderImages);
        }
        if (!isInitial) {
          toast({ title: "System Ready", description: "All statuses are up to date." });
        }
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

  const saveMedia = useCallback(async (item: ExtendedMedia) => {
    if (!item.nativePath && Capacitor.isNativePlatform()) return;

    const success = await WhatsAppService.savePermanently(item.id, item.nativePath || '');
    if (success) {
      const savedPath = await WhatsAppService.getSavedMediaPath(item.id);
      const newItem = { 
        ...item, 
        imageUrl: savedPath || item.imageUrl,
        description: `Preserved: ${new Date().toLocaleDateString()}` 
      };
      
      setSavedMedia(prev => {
        if (prev.some(m => m.id === item.id)) return prev;
        return [newItem, ...prev];
      });
      
      if (Capacitor.isNativePlatform()) {
        await FirebaseAnalytics.logEvent({ 
          name: 'status_preserved', 
          params: { id: item.id, type: item.imageUrl.includes('.mp4') ? 'video' : 'image' } 
        });
      }
      
      toast({ title: "Preserved", description: "Media archived in your local vault." });
    }
  }, [toast]);

  const saveMultipleMedia = useCallback(async (items: ExtendedMedia[]) => {
    let count = 0;
    for (const item of items) {
      const success = await WhatsAppService.savePermanently(item.id, item.nativePath || '');
      if (success) {
        const savedPath = await WhatsAppService.getSavedMediaPath(item.id);
        const newItem = { ...item, imageUrl: savedPath || item.imageUrl };
        setSavedMedia(prev => {
          if (prev.some(m => m.id === item.id)) return prev;
          return [newItem, ...prev];
        });
        count++;
      }
    }
    
    if (Capacitor.isNativePlatform()) {
      await FirebaseAnalytics.logEvent({ name: 'bulk_archive_complete', params: { count } });
    }
    
    toast({ title: "Archive Updated", description: `${count} items added to vault.` });
  }, [toast]);

  const deleteMedia = useCallback(async (id: string) => {
    setSavedMedia(prev => prev.filter(m => m.id !== id));
    toast({ title: "Removed", description: "Item purged from archive." });
  }, [toast]);

  const deleteMultipleMedia = useCallback(async (ids: string[]) => {
    setSavedMedia(prev => prev.filter(m => !ids.includes(m.id)));
    toast({ title: "Vault Purged", description: `${ids.length} items removed permanently.` });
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