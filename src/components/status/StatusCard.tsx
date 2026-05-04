"use client"

import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Download, Share2, Play, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAppLogic } from '@/hooks/useAppLogic';
import { MediaViewer } from './MediaViewer';

interface StatusCardProps {
  id: string;
  imageUrl: string;
  nativePath?: string;
  imageHint: string;
  isVideo?: boolean;
  isSaved?: boolean;
  selectionMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (id: string) => void;
}

export function StatusCard({ 
  id, 
  imageUrl, 
  nativePath, 
  imageHint, 
  isVideo, 
  isSaved, 
  selectionMode, 
  isSelected, 
  onToggleSelect 
}: StatusCardProps) {
  const { handleSave, handleShare, handleDelete } = useAppLogic();
  const [isLoaded, setIsLoaded] = useState(false);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const handleCardClick = () => {
    if (selectionMode && onToggleSelect) {
      onToggleSelect(id);
    } else {
      setIsViewerOpen(true);
    }
  };

  const onSaveClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleSave({ 
      id, 
      imageUrl, 
      nativePath, 
      imageHint, 
      type: isVideo ? 'video' : 'image' 
    });
  };

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ y: selectionMode ? 0 : -5 }}
        className={cn(
          "relative mb-3 break-inside-avoid group overflow-hidden glass-card rounded-2xl border transition-all duration-300",
          isSelected ? "border-primary ring-2 ring-primary/20" : "border-white/5",
          selectionMode && "cursor-pointer"
        )}
        onClick={handleCardClick}
      >
        <div className="relative aspect-auto">
          <Image
            src={imageUrl}
            alt="Status Media"
            width={300}
            height={500}
            className={cn(
              "w-full h-auto object-cover transition-all duration-700",
              isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-105"
            )}
            onLoad={() => setIsLoaded(true)}
          />

          {isVideo && (
            <div className="absolute top-2 right-2 glass p-1 rounded-full text-white z-10">
              <Play className="w-3 h-3 fill-current" />
            </div>
          )}

          {selectionMode && (
            <div className="absolute top-2 left-2 z-10">
              <div className={cn(
                "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                isSelected ? "bg-primary border-primary" : "bg-black/20 border-white/40"
              )}>
                {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-primary-foreground" />}
              </div>
            </div>
          )}

          {!selectionMode && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="flex gap-2">
                {isSaved ? (
                  <Button 
                    onClick={(e) => { e.stopPropagation(); handleDelete(id); }}
                    className="flex-1 h-8 rounded-xl bg-destructive/20 hover:bg-destructive/40 text-destructive border border-destructive/20 text-[8px] font-bold uppercase"
                  >
                    <Trash2 className="w-3 h-3 mr-1" /> Purge
                  </Button>
                ) : (
                  <Button 
                    onClick={onSaveClick}
                    className="flex-1 h-8 glass-button text-primary border-primary/20 rounded-xl text-[8px] font-bold uppercase"
                  >
                    <Download className="w-3 h-3 mr-1" /> Archive
                  </Button>
                )}
                <Button 
                  size="icon" 
                  onClick={(e) => { e.stopPropagation(); handleShare(imageUrl); }}
                  className="h-8 w-8 glass-button text-white rounded-xl"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          )}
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
