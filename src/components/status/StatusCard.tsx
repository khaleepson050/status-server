
"use client"

import React, { useState } from 'react';
import Image from 'next/image';
import { Download, Share2, Play, Bookmark, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { MediaViewer } from './MediaViewer';
import { useGallery } from '@/context/GalleryContext';
import { usePathname } from 'next/navigation';

interface StatusCardProps {
  id: string;
  imageUrl: string;
  imageHint: string;
  isVideo?: boolean;
}

export function StatusCard({ id, imageUrl, imageHint, isVideo }: StatusCardProps) {
  const { toast } = useToast();
  const { saveMedia, deleteMedia } = useGallery();
  const pathname = usePathname();
  const [isLoaded, setIsLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const isSavedPage = pathname === '/saved';

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await saveMedia({ id, imageUrl, imageHint, description: "Saved Status" });
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteMedia(id);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    toast({
      title: "Shared",
      description: "Opening share options...",
    });
  };

  const handleQuickSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    saveMedia({ id, imageUrl, imageHint, description: "Quick Saved Status" });
  };

  return (
    <>
      <motion.div 
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        className="relative mb-4 break-inside-avoid group cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => setIsViewerOpen(true)}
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

          {/* Action Overlays */}
          <AnimatePresence>
            {isHovered && isLoaded && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex flex-col justify-between p-4"
              >
                <div className="flex justify-end">
                  {!isSavedPage ? (
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="glass-button w-10 h-10 rounded-full text-primary"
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
                      className="flex-1 h-12 glass-button rounded-2xl font-bold text-xs tracking-widest gap-2"
                      onClick={handleDownload}
                    >
                      <Download className="w-4 h-4" />
                      SAVE
                    </Button>
                  )}
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className={`glass-button w-12 h-12 rounded-2xl ${isSavedPage ? 'w-full flex-1' : ''}`}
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

      <MediaViewer 
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
        mediaUrl={imageUrl}
        isVideo={isVideo}
        imageHint={imageHint}
      />
    </>
  );
}
