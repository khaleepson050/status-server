"use client"

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { ChevronLeft, Share2, Play, Pause, Maximize, Wallpaper, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Share } from '@capacitor/share';
import { ActionSheet, ActionSheetButtonStyle } from '@capacitor/action-sheet';
import { useToast } from '@/hooks/use-toast';
import { adService } from '@/lib/ad-service';
import { usePremium } from '@/hooks/use-premium';
import { analytics } from '@/lib/analytics-service';

interface MediaViewerProps {
  isOpen: boolean;
  onClose: () => void;
  mediaUrl: string;
  isVideo?: boolean;
  imageHint: string;
}

export function MediaViewer({ isOpen, onClose, mediaUrl, isVideo, imageHint }: MediaViewerProps) {
  const { toast } = useToast();
  const { isAdsRemoved } = usePremium();
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const y = useMotionValue(0);
  const opacity = useTransform(y, [-200, 0, 200], [0, 1, 0]);
  const scale = useTransform(y, [-200, 0, 200], [0.8, 1, 0.8]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      analytics.logScreenView('MediaViewer');
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => { document.body.style.overflow = 'auto'; };
  }, [isOpen]);

  const handleCloseTrigger = async () => {
    // Interstitial on back button click (subject to cooldown)
    await adService.triggerInterstitial();
    onClose();
  };

  const handleDragEnd = (_: any, info: any) => {
    if (Math.abs(info.offset.y) > 150 || Math.abs(info.velocity.y) > 500) {
      handleCloseTrigger();
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const videoRef = useRef<HTMLVideoElement>(null);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const total = videoRef.current.duration;
      setProgress((current / total) * 100);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (videoRef.current) {
      const time = (parseFloat(e.target.value) / 100) * videoRef.current.duration;
      videoRef.current.currentTime = time;
      setProgress(parseFloat(e.target.value));
    }
  };

  const handleShare = async () => {
    try {
      analytics.logUserAction('share_media', isVideo ? 'video' : 'image');
      await Share.share({
        title: 'Status Server Pro',
        text: `Check out this status: ${imageHint}`,
        url: mediaUrl,
        dialogTitle: 'Share with friends',
      });
    } catch (e) {
      toast({ title: "Share", description: "Sharing protocol interrupted." });
    }
  };

  const handleRepost = async () => {
    analytics.logUserAction('repost_media', 'whatsapp');
    try {
      await Share.share({
        title: 'Repost to WhatsApp',
        text: `Shared via Status Server App`,
        url: mediaUrl,
        dialogTitle: 'Repost Status',
      });
    } catch (e) {
      toast({ title: "Repost Error", description: "Could not initiate repost protocol." });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center touch-none"
        >
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-50 bg-gradient-to-b from-black/80 to-transparent safe-area-top"
          >
            <Button variant="ghost" size="icon" onClick={handleCloseTrigger} className="glass-button rounded-full text-white">
              <ChevronLeft className="w-6 h-6" />
            </Button>
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" onClick={handleRepost} className="glass-button rounded-full text-primary border-primary/20">
                <RefreshCw className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleShare} className="glass-button rounded-full text-accent">
                <Share2 className="w-5 h-5" />
              </Button>
            </div>
          </motion.div>

          <motion.div
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            onDragEnd={handleDragEnd}
            style={{ y, opacity, scale }}
            className="relative w-full h-full flex items-center justify-center"
          >
            {isVideo ? (
              <div className="relative w-full aspect-video md:max-w-4xl group">
                <video
                  ref={videoRef}
                  src={mediaUrl}
                  className="w-full h-full object-contain"
                  autoPlay
                  loop
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
                  onClick={togglePlay}
                />
                
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent flex flex-col gap-4">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={progress}
                    onChange={handleSeek}
                    className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <div className="flex items-center justify-between text-white/80">
                    <div className="flex items-center gap-4">
                      <Button variant="ghost" size="icon" onClick={togglePlay} className="text-white hover:text-primary p-0 h-auto w-auto">
                        {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
                      </Button>
                      <span className="text-[10px] font-mono tracking-widest uppercase">
                        {Math.floor((videoRef.current?.currentTime || 0) / 60)}:
                        {String(Math.floor((videoRef.current?.currentTime || 0) % 60)).padStart(2, '0')} 
                        / 
                        {Math.floor(duration / 60)}:
                        {String(Math.floor(duration % 60)).padStart(2, '0')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <motion.div 
                className="w-full h-full flex items-center justify-center p-4"
                whileTap={{ scale: 1.2 }}
              >
                <img
                  src={mediaUrl}
                  alt={imageHint}
                  className="max-w-full max-h-full object-contain shadow-2xl rounded-lg"
                  draggable={false}
                />
              </motion.div>
            )}
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none"
          >
            <div className="w-12 h-0.5 bg-white/40 rounded-full" />
            <span className="text-[7px] text-white/60 tracking-[0.5em] font-black uppercase">Swipe to exit</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
