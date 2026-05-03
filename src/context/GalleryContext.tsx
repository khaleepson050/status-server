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

    const setupNativeServices = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          // Request permissions
          await LocalNotifications.requestPermissions();
          await Filesystem.requestPermissions();

          // Schedule daily reminder if not already set
          const scheduled = await LocalNotifications.getPending();
          const hasDailyReminder = scheduled.notifications.some(n => n.id === 101);

          if (!hasDailyReminder) {
            await LocalNotifications.schedule({
              notifications: [
                {
                  title: "Duba sabbin Statuses",
                  body: "Akwai sabbin statuses da abokanka suka dora. Shigo ka ajiye su kafin su bace!",
                  id: 101,
                  schedule: { on: { hour: 10, minute: 0 }, repeats: true, allowWhileIdle: true },
                  sound: 'beep.wav',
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
    StorageService.set('status_saver_gallery', savedMedia);
  }, [savedMedia]);

  const scanForNewStatuses = useCallback(async () => {
    try {
      const newItems = await WhatsAppService.scanStatuses();
      if (newItems.length > 0) {
        toast({
          title: "An ga sabbin statuses",
          description: `An gano guda ${newItems.length} da za a iya ajiye su.`,
        });
        
        await WhatsAppService.markAsSeen(newItems.map(i => i.id));

        if (Capacitor.isNativePlatform()) {
          await LocalNotifications.schedule({
            notifications: [
              {
                title: "New statuses detected",
                body: `An gano statuses guda ${newItems.length} da kake bukatar gani.`,
                id: Math.floor(Math.random() * 1000),
                schedule: { at: new Date(Date.now() + 1000) }
              }
            ]
          });
        }
      } else if (Capacitor.isNativePlatform()) {
        toast({
          title: "System check",
          description: "Duk komai yana nan yadda ya kamata.",
        });
      }
    } catch (e) {
      console.error('Scan failed', e);
    }
  }, [toast]);

  const saveMedia = useCallback(async (item: ImagePlaceholder) => {
    try {
      if (Capacitor.isNativePlatform()) {
        await WhatsAppService.savePermanently(item.id, item.imageUrl);
      }
      
      setSavedMedia(prev => {
        if (prev.find(m => m.id === item.id)) return prev;
        return [item, ...prev];
      });
      
      toast({
        title: "An ajiye a gallery",
        description: "Yanzu zaka iya ganin wannan hoton koda babu internet.",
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
      title: "An ajiye duka",
      description: `An ajiye hotuna guda ${items.length} a archive dinka.`,
    });
  }, [toast]);

  const deleteMedia = useCallback(async (id: string) => {
    setSavedMedia(prev => prev.filter(m => m.id !== id));
    toast({
      title: "An goge",
      description: "An cire wannan daga ma'ajiyar wayar ka.",
    });
  }, [toast]);

  const deleteMultipleMedia = useCallback(async (ids: string[]) => {
    setSavedMedia(prev => prev.filter(m => !ids.includes(m.id)));
    toast({
      title: "Bulk delete",
      description: `An goge hotuna guda ${ids.length} daga archive.`,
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
