
"use client"

import React, { useState } from 'react';
import Image from 'next/image';
import { Download, Share2, Play, Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { MediaViewer } from './MediaViewer';

interface StatusCardProps {
  id: string;
  imageUrl: string;
  imageHint: string;
  isVideo?: boolean;
}

export function StatusCard({ id, imageUrl, imageHint, isVideo }: StatusCardProps) {
  const { toast } = useToast();
  const [isLoaded, setIsLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    toast({
      title: "Saved",
      description: "Media added to your library.",
    });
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
    toast({
      title: "Quick Saved",
      description: "Added to your favorites.",
    });
  };

  return (
    <>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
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
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="glass-button w-10 h-10 rounded-full text-primary"
                    onClick={handleQuickSave}
                  >
                    <Bookmark className="w-5 h-5 fill-current" />
                  </Button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <Button 
                    className="flex-1 h-12 glass-button rounded-2xl font-bold text-xs tracking-widest gap-2"
                    onClick={handleDownload}
                  >
                    <Download className="w-4 h-4" />
                    SAVE
                  </Button>
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="glass-button w-12 h-12 rounded-2xl"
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
