
"use client"

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { ChevronLeft, Share2, Play, Pause, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Share } from '@capacitor/share';
import { adService } from '@/lib/ad-service';
import { usePremium } from '@/hooks/use-premium';

interface MediaViewerProps {
  isOpen: boolean;
  onClose: () => void;
  mediaUrl: string;
  isVideo?: boolean;
  imageHint: string;
}

export function MediaViewer({ isOpen, onClose, mediaUrl, isVideo, imageHint }: MediaViewerProps) {
  const { isAdsRemoved } = usePremium();
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const y = useMotionValue(0);
  const opacity = useTransform(y, [-200, 0, 200], [0, 1, 0]);

  const handleClose = async () => {
    if (!isAdsRemoved()) await adService.triggerInterstitial();
    onClose();
  };

  const handleDragEnd = (_: any, info: any) => {
    if (Math.abs(info.offset.y) > 150) handleClose();
  };

  const handleShare = async () => {
    await Share.share({ url: mediaUrl });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center"
        >
          <div className="absolute top-0 inset-x-0 p-6 flex justify-between items-center z-50 bg-gradient-to-b from-black/60 to-transparent">
            <Button variant="ghost" size="icon" onClick={handleClose} className="rounded-full bg-white/10 text-white">
              <ChevronLeft className="w-6 h-6" />
            </Button>
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" onClick={handleShare} className="rounded-full bg-white/10 text-accent">
                <Share2 className="w-5 h-5" />
              </Button>
            </div>
          </div>

          <motion.div
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            onDragEnd={handleDragEnd}
            style={{ y, opacity }}
            className="relative w-full h-full flex items-center justify-center"
          >
            {isVideo ? (
              <video
                ref={videoRef}
                src={mediaUrl}
                className="w-full max-h-[80vh] object-contain"
                autoPlay
                loop
                onClick={() => {
                  if (isPlaying) videoRef.current?.pause();
                  else videoRef.current?.play();
                  setIsPlaying(!isPlaying);
                }}
              />
            ) : (
              <img src={mediaUrl} alt="Viewer" className="max-w-full max-h-full object-contain" />
            )}
          </motion.div>
          <p className="absolute bottom-12 text-[8px] text-white/40 font-bold tracking-[0.4em] uppercase">Swipe to exit</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
