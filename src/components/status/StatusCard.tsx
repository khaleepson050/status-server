
"use client"

import React from 'react';
import Image from 'next/image';
import { Download, Share2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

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
      title: "Saved to Gallery",
      description: "The status has been saved successfully.",
    });
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    toast({
      title: "Shared",
      description: "Sharing functionality initialized.",
    });
  };

  return (
    <div className="group relative overflow-hidden glass-card aspect-[9/16] cursor-pointer animate-scale-in">
      <Image
        src={imageUrl}
        alt={imageHint}
        fill
        className="object-cover transition-transform duration-500 group-hover:scale-110"
        data-ai-hint={imageHint}
      />
      
      {isVideo && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
          <div className="w-12 h-12 glass flex items-center justify-center rounded-full text-white">
            <Play className="fill-current w-6 h-6 ml-1" />
          </div>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="absolute bottom-4 left-0 right-0 px-4 flex justify-between items-center">
          <Button 
            variant="ghost" 
            size="icon" 
            className="glass-button text-white h-10 w-10"
            onClick={handleDownload}
          >
            <Download className="w-5 h-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="glass-button text-white h-10 w-10"
            onClick={handleShare}
          >
            <Share2 className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
