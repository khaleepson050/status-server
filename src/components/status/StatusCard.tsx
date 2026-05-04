
"use client"

import React, { useState } from 'react';
import Image from 'next/image';
import { Download, Share2, Play, Bookmark, Trash2, CheckCircle2, Circle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { MediaViewer } from './MediaViewer';
import { useGallery } from '@/context/GalleryContext';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { adService } from '@/lib/ad-service';
import { AdOverlay } from '@/components/ads/AdOverlay';
import { usePremium } from '@/hooks/use-premium';
import { Share } from '@capacitor/share';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { Capacitor } from '@capacitor/core';

interface StatusCardProps {
  id: string;
  imageUrl: string;
  imageHint: string;
  isVideo?: boolean;
  selectionMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (id: string) => void;
}

export function StatusCard({ 
  id, 
  imageUrl, 
  imageHint, 
  isVideo, 
  selectionMode, 
  isSelected, 
  onToggleSelect 
}: StatusCardProps) {
  const { toast } = useToast();
  const { saveMedia, deleteMedia } = useGallery();
  const { isAdsRemoved } = usePremium();
  const pathname = usePathname();
  const [isLoaded, setIsLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [showInterstitial, setShowInterstitial] = useState(false);

  const isSavedPage = pathname === '/saved';

  const handleClick = () => {
    if (selectionMode) {
      onToggleSelect?.(id);
    } else {
      setIsViewerOpen(true);
    }
  };

  const logStatusSaved = async (method: string) => {
    if (Capacitor.isNativePlatform()) {
      await FirebaseAnalytics.logEvent({
        name: 'status_saved',
        params: {
          status_id: id,
          media_type: isVideo ? 'video' : 'image',
          method: method
        }
      });
    }
  };

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const shouldShow = await adService.shouldShowInterstitial();
    if (shouldShow && !isAdsRemoved()) {
      setShowInterstitial(true);
    } else {
      adService.recordAction();
    }
    await saveMedia({ id, imageUrl, imageHint, description: "Saved status" });
    logStatusSaved('button_click');
  };

  const handleQuickSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const shouldShow = await adService.shouldShowInterstitial();
    if (shouldShow && !isAdsRemoved()) {
      setShowInterstitial(true);
    } else {
      adService.recordAction();
    }
    await saveMedia({ id, imageUrl, imageHint, description: "Quick saved status" });
    logStatusSaved('quick_save');
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    adService.recordAction(); 
    await deleteMedia(id);
    if (Capacitor.isNativePlatform()) {
      await FirebaseAnalytics.logEvent({
        name: 'status_deleted',
        params: { status_id: id }
      });
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    adService.recordAction();
    try {
      await Share.share({
        title: 'Status Server Pro',
        text: `Check out this status: ${imageHint}`,
        url: imageUrl,
        dialogTitle: 'Share with friends',
      });
      if (Capacitor.isNativePlatform()) {
        await FirebaseAnalytics.logEvent({
          name: 'media_shared',
          params: { type: isVideo ? 'video' : 'image', origin: 'card' }
        });
      }
    } catch (e) {
      toast({ title: "Share Error", description: "Sharing protocol failed." });
    }
  };

  const handleRepost = async (e: React.MouseEvent) => {
    e.stopPropagation();
    adService.recordAction();
    try {
      await Share.share({
        title: 'Repost to WhatsApp',
        text: `Shared via Status Server App`,
        url: imageUrl,
        dialogTitle: 'Repost Status',
      });
      if (Capacitor.isNativePlatform()) {
        await FirebaseAnalytics.logEvent({
          name: 'media_reposted',
          params: { type: isVideo ? 'video' : 'image' }
        });
      }
      toast({ title: "Repost", description: "Opening repost protocol..." });
    } catch (e) {
      toast({ title: "Repost Error", description: "Could not initiate repost." });
    }
  };

  return (
    <>
      <motion.div 
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        className={cn(
          "relative mb-4 break-inside-avoid group cursor-pointer transition-all duration-300",
          isSelected && "ring-4 ring-primary rounded-3xl"
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleClick}
      >
        <div className="relative overflow-hidden glass-card rounded-3xl">
          {!isLoaded && (
            <Skeleton className="absolute inset-0 w-full h-full bg-white/5 animate-pulse" />
          )}
          
          <Image
            src={imageUrl}
            alt={imageHint}
            width={400}
            height={700}
            className={`w-full h-auto object-cover transition-all duration-700 ${isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`}
            onLoad={() => setIsLoaded(true)}
            data-ai-hint={imageHint}
          />
          
          {isVideo && isLoaded && (
            <div className="absolute top-4 right-4 z-10">
              <div className="w-8 h-8 glass flex items-center justify-center rounded-full text-white/80">
                <Play className="fill-current w-4 h-4 ml-0.5" />
              </div>
            </div>
          )}

          {selectionMode && isLoaded && (
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-20">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className={cn(
                  "p-2 rounded-full",
                  isSelected ? "bg-primary text-primary-foreground" : "bg-white/20 text-white"
                )}
              >
                {isSelected ? <CheckCircle2 className="w-8 h-8" /> : <Circle className="w-8 h-8" />}
              </motion.div>
            </div>
          )}

          <AnimatePresence>
            {!selectionMode && isHovered && isLoaded && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex flex-col justify-between p-4 z-10"
              >
                <div className="flex justify-end gap-2">
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="glass-button w-10 h-10 rounded-full text-primary"
                    onClick={handleRepost}
                  >
                    <RefreshCw className="w-5 h-5" />
                  </Button>
                  {!isSavedPage ? (
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="glass-button w-10 h-10 rounded-full text-white/60 hover:text-primary transition-colors"
                      onClick={handleQuickSave}
                    >
                      <Bookmark className="w-5 h-5 fill-current" />
                    </Button>
                  ) : (
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="glass-button w-10 h-10 rounded-full text-destructive"
                      onClick={handleDelete}
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  {!isSavedPage && (
                    <Button 
                      className="flex-1 h-12 glass-button rounded-2xl font-bold text-xs tracking-widest gap-2 bg-primary/20 text-primary border-primary/30"
                      onClick={handleDownload}
                    >
                      <Download className="w-4 h-4" />
                      Save
                    </Button>
                  )}
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className={cn(
                      "glass-button w-12 h-12 rounded-2xl text-accent",
                      isSavedPage ? 'w-full flex-1' : ''
                    )}
                    onClick={handleShare}
                  >
                    <Share2 className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {!selectionMode && (
        <MediaViewer 
          isOpen={isViewerOpen}
          onClose={() => setIsViewerOpen(false)}
          mediaUrl={imageUrl}
          isVideo={isVideo}
          imageHint={imageHint}
        />
      )}

      <AdOverlay 
        type="interstitial" 
        isOpen={showInterstitial} 
        onClose={() => setShowInterstitial(false)} 
      />
    </>
  );
}
