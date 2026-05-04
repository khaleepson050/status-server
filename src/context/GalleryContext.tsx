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
  type?: 'image' | 'video';
  source?: string;
}

interface GalleryContextType {
  savedMedia: ExtendedMedia[];
  activeMedia: ExtendedMedia[];
  saveMedia: (item: ExtendedMedia) => Promise<void>;
  saveMultipleMedia: (items: ExtendedMedia[]) => Promise<void>;
  deleteMedia: (id: string) => Promise<void>;
  deleteMultipleMedia: (ids: string[]) => Promise<void>;
  scanForNewStatuses: (isInitial?: boolean) => Promise<boolean>;
  isLoading: boolean;
  isInitialScanComplete: boolean;
  permissionGranted: boolean;
}

const GalleryContext = createContext<GalleryContextType | undefined>(undefined);

export function GalleryProvider({ children }: { children: React.ReactNode }) {
  const [savedMedia, setSavedMedia] = useState<ExtendedMedia[]>([]);
  const [activeMedia, setActiveMedia] = useState<ExtendedMedia[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialScanComplete, setIsInitialScanComplete] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const init = async () => {
      // Load saved archive from local preferences
      const saved = await StorageService.get('saved_vault_v4');
      if (saved) setSavedMedia(saved);

      if (Capacitor.isNativePlatform()) {
        try {
          // Request permissions for notifications
          await LocalNotifications.requestPermissions();
          const scheduled = await LocalNotifications.getPending();
          if (!scheduled.notifications.some(n => n.id === 101)) {
            await LocalNotifications.schedule({
              notifications: [
                {
                  title: "Fresh Statuses Detected",
                  body: "New memories are ready to be archived. Preserve them before they expire!",
                  id: 101,
                  schedule: { on: { hour: 10, minute: 0 }, repeats: true },
                  smallIcon: 'ic_stat_icon_config_sample',
                }
              ]
            });
          }
        } catch (e) {}
      } else {
        // Browser simulation mode
        setActiveMedia(PlaceHolderImages.map(p => ({ 
          ...p, 
          type: p.imageUrl.includes('.mp4') ? 'video' : 'image',
          source: 'Simulator'
        })));
        setIsInitialScanComplete(true);
      }
    };
    init();
  }, []);

  // Persist saved media state whenever it changes
  useEffect(() => {
    StorageService.set('saved_vault_v4', savedMedia);
  }, [savedMedia]);

  const scanForNewStatuses = useCallback(async (isInitial: boolean = false) => {
    setIsLoading(true);
    try {
      if (Capacitor.isNativePlatform()) {
        const hasPerms = await WhatsAppService.requestStoragePermissions();
        setPermissionGranted(hasPerms);
        if (!hasPerms) {
          if (!isInitial) toast({ title: "Permission Denied", description: "Storage access is required to scan statuses.", variant: "destructive" });
          setIsInitialScanComplete(true);
          return false;
        }
      }

      const discovered = await WhatsAppService.scanStatuses();
      setActiveMedia(discovered);
      
      if (Capacitor.isNativePlatform()) {
        await FirebaseAnalytics.logEvent({
          name: isInitial ? 'initial_sync_complete' : 'manual_sync_complete',
          params: { count: discovered.length }
        });
      }
      
      if (!isInitial && discovered.length === 0) {
        toast({ title: "No Statuses Found", description: "Open WhatsApp first to load your friends' statuses." });
      } else if (!isInitial) {
        toast({ title: "Archive Synced", description: `Discovered ${discovered.length} items.` });
      }
      
      if (isInitial) setTimeout(() => setIsInitialScanComplete(true), 800);
      return true;
    } catch (e) {
      console.error('Scan Error:', e);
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
        nativePath: '', // Clear temporary path once saved
        description: `Preserved on ${new Date().toLocaleDateString()}` 
      };
      
      setSavedMedia(prev => {
        if (prev.some(m => m.id === item.id)) return prev;
        return [newItem, ...prev];
      });
      
      toast({ title: "Hooray!", description: "Media successfully archived in your vault." });
    } else {
      toast({ title: "Failed", description: "Could not save media. Check storage permissions.", variant: "destructive" });
    }
  }, [toast]);

  const saveMultipleMedia = useCallback(async (items: ExtendedMedia[]) => {
    let count = 0;
    for (const item of items) {
      const success = await WhatsAppService.savePermanently(item.id, item.nativePath || '');
      if (success) {
        const savedPath = await WhatsAppService.getSavedMediaPath(item.id);
        const newItem = { ...item, imageUrl: savedPath || item.imageUrl, nativePath: '' };
        setSavedMedia(prev => {
          if (prev.some(m => m.id === item.id)) return prev;
          return [newItem, ...prev];
        });
        count++;
      }
    }
    
    if (count > 0) {
      toast({ title: "Bulk Save Complete", description: `${count} items added to your archive.` });
    }
  }, [toast]);

  const deleteMedia = useCallback(async (id: string) => {
    const success = await WhatsAppService.purgeFromVault(id);
    if (success) {
      setSavedMedia(prev => prev.filter(m => m.id !== id));
      toast({ title: "Purged", description: "Item removed from your vault." });
    }
  }, [toast]);

  const deleteMultipleMedia = useCallback(async (ids: string[]) => {
    let count = 0;
    for (const id of ids) {
      const success = await WhatsAppService.purgeFromVault(id);
      if (success) count++;
    }
    setSavedMedia(prev => prev.filter(m => !ids.includes(m.id)));
    toast({ title: "Cleanup Complete", description: `${count} items removed permanently.` });
  }, [toast]);

  return (
    <GalleryContext.Provider value={{ 
      savedMedia, activeMedia, saveMedia, saveMultipleMedia, 
      deleteMedia, deleteMultipleMedia, scanForNewStatuses, isLoading,
      isInitialScanComplete, permissionGranted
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