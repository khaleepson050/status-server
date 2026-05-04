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

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const shouldShow = await adService.shouldShowInterstitial();
    if (shouldShow && !isAdsRemoved()) {
      setShowInterstitial(true);
    } else {
      adService.recordAction();
    }
    await saveMedia({ id, imageUrl, imageHint, description: "Saved status" });
  };

  const handleQuickSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    adService.recordAction();
    await saveMedia({ id, imageUrl, imageHint, description: "Quick saved" });
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    adService.recordAction(); 
    await deleteMedia(id);
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    adService.recordAction();
    try {
      await Share.share({
        title: 'Status Server',
        url: imageUrl,
      });
    } catch (e) {}
  };

  const handleRepost = async (e: React.MouseEvent) => {
    e.stopPropagation();
    adService.recordAction();
    try {
      await Share.share({
        url: imageUrl,
      });
    } catch (e) {}
  };

  return (
    <>
      <motion.div 
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          "relative mb-3 break-inside-avoid group cursor-pointer",
          isSelected && "ring-2 ring-primary rounded-xl"
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleClick}
      >
        <div className="relative overflow-hidden glass-card rounded-xl">
          {!isLoaded && (
            <Skeleton className="absolute inset-0 w-full h-full bg-white/5 animate-pulse" />
          )}
          
          <Image
            src={imageUrl}
            alt={imageHint}
            width={300}
            height={500}
            className={`w-full h-auto object-cover transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setIsLoaded(true)}
            data-ai-hint={imageHint}
          />
          
          {isVideo && isLoaded && (
            <div className="absolute top-2 right-2 z-10">
              <div className="w-6 h-6 glass flex items-center justify-center rounded-full text-white/80">
                <Play className="fill-current w-2.5 h-2.5 ml-0.5" />
              </div>
            </div>
          )}

          {selectionMode && isLoaded && (
            <div className="absolute inset-0 bg-black/10 flex items-center justify-center z-20">
              <div className={cn(
                  "p-1.5 rounded-full",
                  isSelected ? "bg-primary text-primary-foreground" : "bg-white/20 text-white"
                )}>
                {isSelected ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
              </div>
            </div>
          )}

          <AnimatePresence>
            {!selectionMode && isHovered && isLoaded && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/30 backdrop-blur-[1px] flex flex-col justify-between p-2 z-10"
              >
                <div className="flex justify-end gap-1.5">
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="glass-button w-7 h-7 rounded-lg text-primary"
                    onClick={handleRepost}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </Button>
                  {!isSavedPage ? (
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="glass-button w-7 h-7 rounded-lg text-white"
                      onClick={handleQuickSave}
                    >
                      <Bookmark className="w-3.5 h-3.5 fill-current" />
                    </Button>
                  ) : (
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="glass-button w-7 h-7 rounded-lg text-destructive"
                      onClick={handleDelete}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {!isSavedPage && (
                    <Button 
                      className="flex-1 h-8 glass-button rounded-lg font-bold text-[9px] uppercase gap-1 bg-primary/20 text-primary"
                      onClick={handleDownload}
                    >
                      <Download className="w-3 h-3" />
                      Save
                    </Button>
                  )}
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className={cn("glass-button w-8 h-8 rounded-lg text-accent", isSavedPage && "flex-1 w-full")}
                    onClick={handleShare}
                  >
                    <Share2 className="w-3 h-3" />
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