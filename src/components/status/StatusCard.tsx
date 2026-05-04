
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
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ y: selectionMode ? 0 : -1 }}
        className={cn(
          "relative mb-1.5 break-inside-avoid group overflow-hidden bg-white rounded-xl border transition-all duration-300",
          isSelected ? "border-primary ring-1 ring-primary/20" : "border-black/5",
          selectionMode && "cursor-pointer"
        )}
        onClick={handleCardClick}
      >
        <div className="relative">
          <Image
            src={imageUrl || 'https://picsum.photos/seed/placeholder/300/500'}
            alt="Status Media"
            width={300}
            height={500}
            className={cn(
              "w-full h-auto object-cover transition-all duration-500",
              isLoaded ? "opacity-100" : "opacity-0"
            )}
            onLoad={() => setIsLoaded(true)}
          />

          {isVideo && (
            <div className="absolute top-1.5 right-1.5 glass p-0.5 rounded-full text-white z-10">
              <Play className="w-2.5 h-2.5 fill-current" />
            </div>
          )}

          {selectionMode && (
            <div className="absolute top-1.5 left-1.5 z-10">
              <div className={cn(
                "w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-all",
                isSelected ? "bg-primary border-primary" : "bg-black/20 border-white/40"
              )}>
                {isSelected && <CheckCircle2 className="w-2.5 h-2.5 text-primary-foreground" />}
              </div>
            </div>
          )}

          {!selectionMode && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent p-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="flex gap-1">
                {isSaved ? (
                  <Button 
                    variant="destructive"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); handleDelete(id); }}
                    className="flex-1 h-6 rounded-lg text-[7px] font-bold uppercase p-0"
                  >
                    <Trash2 className="w-2.5 h-2.5 mr-1" /> Remove
                  </Button>
                ) : (
                  <Button 
                    size="sm"
                    onClick={onSaveClick}
                    className="flex-1 h-6 bg-primary/90 text-white rounded-lg text-[7px] font-bold uppercase p-0"
                  >
                    <Download className="w-2.5 h-2.5 mr-1" /> Save
                  </Button>
                )}
                <Button 
                  variant="ghost"
                  size="icon" 
                  onClick={(e) => { e.stopPropagation(); handleShare(imageUrl); }}
                  className="h-6 w-6 glass rounded-lg text-white p-0"
                >
                  <Share2 className="w-2.5 h-2.5" />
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
