"use client"

import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { useGallery } from '@/context/GalleryContext';
import { useToast } from '@/hooks/use-toast';
import { analytics } from '@/lib/analytics-service';
import { adService } from '@/lib/ad-service';

export function useAppLogic() {
  const { saveMedia, deleteMedia } = useGallery();
  const { toast } = useToast();

  const handleSave = async (item: any) => {
    analytics.logUserAction('save_status', item.imageUrl.includes('.mp4') ? 'video' : 'image');
    
    if (!Capacitor.isNativePlatform()) {
      toast({ title: "Simulation", description: "Save protocol triggered in browser mode." });
      return;
    }

    try {
      await saveMedia(item);
      
      // Policy compliant Interstitial after save action (subject to cooldown)
      await adService.triggerInterstitial();
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Error", description: "Archival process failed." });
    }
  };

  const handleShare = async (url: string) => {
    analytics.logUserAction('share_quick', 'url');
    try {
      await Share.share({ url });
    } catch (e) {
      toast({ title: "Share Error", description: "Sharing service is currently offline." });
    }
  };

  const handleDelete = (id: string) => {
    analytics.logUserAction('delete_status', 'id');
    deleteMedia(id);
  };

  return { handleSave, handleShare, handleDelete };
}
