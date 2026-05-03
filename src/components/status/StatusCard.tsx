"use client"

import React from 'react';
import Image from 'next/image';
import { Download, Share2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';

interface StatusCardProps {
  id: string;
  imageUrl: string;
  imageHint: string;
  isVideo?: boolean;
}

export function StatusCard({ id, imageUrl, imageHint, isVideo }: StatusCardProps) {
  const { toast } = useToast();

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    toast({
      title: "Success",
      description: "Saved to your gallery.",
    });
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    toast({
      title: "Sharing",
      description: "Opening system share sheet...",
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileTap={{ scale: 0.96 }}
      className="group relative overflow-hidden glass-card aspect-[9/16] cursor-pointer"
    >
      <Image
        src={imageUrl}
        alt={imageHint}
        fill
        className="object-cover transition-transform duration-700 group-hover:scale-105"
        data-ai-hint={imageHint}
      />
      
      {isVideo && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/10">
          <div className="w-14 h-14 glass flex items-center justify-center rounded-full text-white shadow-2xl">
            <Play className="fill-current w-7 h-7 ml-1" />
          </div>
        </div>
      )}

      {/* Mobile Friendly Action Overlays */}
      <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 group-hover:translate-y-0 transition-transform opacity-0 group-hover:opacity-100 bg-gradient-to-t from-black/80 to-transparent">
        <div className="flex justify-between items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            className="glass-button h-12 w-12 rounded-2xl"
            onClick={handleDownload}
          >
            <Download className="w-5 h-5 text-white" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="glass-button h-12 w-12 rounded-2xl"
            onClick={handleShare}
          >
            <Share2 className="w-5 h-5 text-white" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}