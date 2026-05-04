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
import { Share } from '@capacitor/share';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { Capacitor } from '@capacitor/core';

interface StatusCardProps {
  id: string;
  imageUrl: string;
  imageHint: string;
  nativePath?: string;
  isVideo?: boolean;
  selectionMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (id: string) => void;
}

export function StatusCard({ 
  id, 
  imageUrl, 
  imageHint, 
  nativePath,
  isVideo, 
  selectionMode, 
  isSelected, 
  onToggleSelect 
}: StatusCardProps) {
  const { saveMedia, deleteMedia } = useGallery();
  const [isLoaded, setIsLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const handleClick = () => {
    if (selectionMode) {
      onToggleSelect?.(id);
    } else {
      setIsViewerOpen(true);
    }
  };

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await saveMedia({ id, imageUrl, imageHint, nativePath, description: "Archived status" });
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await Share.share({ url: imageUrl, title: 'Check this Status!' });
      if (Capacitor.isNativePlatform()) {
        await FirebaseAnalytics.logEvent({ name: 'status_shared', params: { id } });
      }
    } catch (e) {}
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteMedia(id);
  };

  return (
    <>
      <motion.div 
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className={cn(
          "relative mb-2 break-inside-avoid group cursor-pointer",
          isSelected && "ring-2 ring-primary rounded-xl"
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleClick}
      >
        <div className="relative overflow-hidden glass-card">
          {!isLoaded && <Skeleton className="absolute inset-0 w-full h-full bg-white/5 animate-pulse" />}
          
          <Image
            src={imageUrl}
            alt={imageHint}
            width={300}
            height={450}
            className={cn(
              "w-full h-auto object-cover transition-all duration-500",
              isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-110',
              isHovered && !selectionMode ? 'scale-105' : 'scale-100'
            )}
            onLoad={() => setIsLoaded(true)}
            data-ai-hint={imageHint}
          />
          
          {isVideo && isLoaded && (
            <div className="absolute top-2 right-2 z-10">
              <div className="w-6 h-6 glass flex items-center justify-center rounded-full text-white shadow-lg">
                <Play className="fill-current w-2.5 h-2.5 ml-0.5" />
              </div>
            </div>
          )}

          {selectionMode && isLoaded && (
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-20 backdrop-blur-[1px]">
              <motion.div 
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                className={cn(
                  "p-1.5 rounded-full border shadow-xl",
                  isSelected ? "bg-primary text-primary-foreground border-primary" : "bg-black/40 text-white border-white/20"
                )}>
                {isSelected ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
              </motion.div>
            </div>
          )}

          <AnimatePresence>
            {!selectionMode && isHovered && isLoaded && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 z-10"
              >
                <div className="flex items-center gap-2">
                  <Button 
                    className="flex-1 h-8 glass-button rounded-xl font-bold text-[8px] uppercase gap-1.5 text-primary border-primary/20" 
                    onClick={handleDownload}
                  >
                    <Download className="w-3 h-3" />
                    Save
                  </Button>
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="glass-button w-8 h-8 rounded-xl text-white" 
                    onClick={handleShare}
                  >
                    <Share2 className="w-3.5 h-3.5" />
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
    </>
  );
}