
"use client"

import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';
import { useGallery } from '@/context/GalleryContext';
import { useToast } from '@/hooks/use-toast';
import { analytics } from '@/lib/analytics-service';
import { adService } from '@/lib/ad-service';
import { usePremium } from '@/hooks/use-premium';

export function useAppLogic() {
  const { saveMedia, deleteMedia } = useGallery();
  const { isAdsRemoved } = usePremium();
  const { toast } = useToast();

  const handleSave = async (item: any) => {
    if (!Capacitor.isNativePlatform()) {
      toast({ title: "Simulation", description: "Saved in browser mode." });
      return;
    }

    try {
      await saveMedia(item);
      if (!isAdsRemoved()) await adService.triggerInterstitial();
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Archival process failed." });
    }
  };

  const handleShare = async (url: string) => {
    try {
      await Share.share({ url });
    } catch (e) {
      toast({ title: "Share Error", description: "Service unavailable." });
    }
  };

  return { handleSave, handleShare, handleDelete: deleteMedia };
}
