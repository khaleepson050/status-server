"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Filesystem } from '@capacitor/filesystem';
import { useToast } from '@/hooks/use-toast';
import { ImagePlaceholder, PlaceHolderImages } from '@/lib/placeholder-images';
import { Capacitor } from '@capacitor/core';
import { StorageService } from '@/lib/storage-service';
import { WhatsAppService } from '@/lib/whatsapp-service';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';

interface GalleryContextType {
  savedMedia: ImagePlaceholder[];
  activeMedia: ImagePlaceholder[];
  saveMedia: (item: ImagePlaceholder) => Promise<void>;
  saveMultipleMedia: (items: ImagePlaceholder[]) => Promise<void>;
  deleteMedia: (id: string) => Promise<void>;
  deleteMultipleMedia: (ids: string[]) => Promise<void>;
  scanForNewStatuses: () => Promise<void>;
  isLoading: boolean;
}

const GalleryContext = createContext<GalleryContextType | undefined>(undefined);

export function GalleryProvider({ children }: { children: React.ReactNode }) {
  const [savedMedia, setSavedMedia] = useState<ImagePlaceholder[]>([]);
  const [activeMedia, setActiveMedia] = useState<ImagePlaceholder[]>(PlaceHolderImages); // Start with placeholders for mock-feel
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const init = async () => {
      // 1. Load saved archive from Preferences
      const saved = await StorageService.get('status_saver_gallery_v3');
      if (saved) setSavedMedia(saved);

      // 2. Setup native permissions and services
      if (Capacitor.isNativePlatform()) {
        try {
          await LocalNotifications.requestPermissions();
          
          // Schedule daily reminder
          const scheduled = await LocalNotifications.getPending();
          if (!scheduled.notifications.some(n => n.id === 101)) {
            await LocalNotifications.schedule({
              notifications: [
                {
                  title: "Archive Alert",
                  body: "New statuses detected! Preserving them before they expire.",
                  id: 101,
                  schedule: { on: { hour: 9, minute: 0 }, repeats: true },
                }
              ]
            });
          }
          
          // Initial scan
          await scanForNewStatuses();
        } catch (e) {
          console.warn('Native service initialization error', e);
        }
      }
    };
    
    init();
  }, []);

  useEffect(() => {
    StorageService.set('status_saver_gallery_v3', savedMedia);
  }, [savedMedia]);

  const scanForNewStatuses = useCallback(async () => {
    setIsLoading(true);
    try {
      const discovered = await WhatsAppService.scanStatuses();
      if (discovered.length > 0) {
        setActiveMedia(prev => [...discovered, ...prev].slice(0, 50)); // Keep it reasonable
        
        await FirebaseAnalytics.logEvent({
          name: 'neural_scan_complete',
          params: { new_items_count: discovered.length }
        });

        toast({
          title: "Neural Scan Successful",
          description: `${discovered.length} new protocols discovered.`,
        });
      } else {
        toast({
          title: "System Synced",
          description: "All status protocols are currently up to date.",
        });
      }
    } catch (e) {
      console.error('Scan protocol error', e);
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const saveMedia = useCallback(async (item: ImagePlaceholder) => {
    try {
      const success = await WhatsAppService.savePermanently(item.id, item.imageUrl);
      
      if (success) {
        const permanentUrl = await WhatsAppService.getSavedMediaPath(item.id);
        const newItem = { ...item, imageUrl: permanentUrl || item.imageUrl };
        
        setSavedMedia(prev => {
          if (prev.find(m => m.id === item.id)) return prev;
          return [newItem, ...prev];
        });
        
        await FirebaseAnalytics.logEvent({
          name: 'status_preserved',
          params: { id: item.id, type: item.imageUrl.includes('video') ? 'video' : 'image' }
        });

        toast({
          title: "Protocol Archived",
          description: "Entry permanently stored in the neural vault.",
        });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Archive Error", description: "Could not establish a stable link." });
    }
  }, [toast]);

  const saveMultipleMedia = useCallback(async (items: ImagePlaceholder[]) => {
    let saved = 0;
    for (const item of items) {
      const success = await WhatsAppService.savePermanently(item.id, item.imageUrl);
      if (success) saved++;
    }

    setSavedMedia(prev => {
      const fresh = items.filter(it => !prev.find(p => p.id === it.id));
      return [...fresh, ...prev];
    });
    
    await FirebaseAnalytics.logEvent({
      name: 'bulk_archive_complete',
      params: { count: saved }
    });

    toast({
      title: "Bulk Archive Success",
      description: `${saved} protocols have been successfully indexed.`,
    });
  }, [toast]);

  const deleteMedia = useCallback(async (id: string) => {
    setSavedMedia(prev => prev.filter(m => m.id !== id));
    await FirebaseAnalytics.logEvent({ name: 'archive_purged', params: { id } });
    toast({ title: "Vault Updated", description: "Entry purged from local archive." });
  }, [toast]);

  const deleteMultipleMedia = useCallback(async (ids: string[]) => {
    setSavedMedia(prev => prev.filter(m => !ids.includes(m.id)));
    await FirebaseAnalytics.logEvent({ name: 'bulk_purge_complete', params: { count: ids.length } });
    toast({ title: "Bulk Purge Complete", description: `${ids.length} entries removed.` });
  }, [toast]);

  return (
    <GalleryContext.Provider value={{ 
      savedMedia, 
      activeMedia,
      saveMedia, 
      saveMultipleMedia, 
      deleteMedia, 
      deleteMultipleMedia, 
      scanForNewStatuses,
      isLoading
    }}>
      {children}
    </GalleryContext.Provider>
  );
}

export function useGallery() {
  const context = useContext(GalleryContext);
  if (context === undefined) throw new Error('useGallery must be used within a GalleryProvider');
  return context;
}
