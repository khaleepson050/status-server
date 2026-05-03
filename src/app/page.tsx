
"use client"

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusCard } from '@/components/status/StatusCard';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Search, Sparkles } from 'lucide-react';
import { PullToRefresh } from '@/components/ui/pull-to-refresh';
import { AdBanner } from '@/components/ads/AdBanner';

export default function Home() {
  const images = PlaceHolderImages;
  const videos = PlaceHolderImages.filter((_, i) => i % 3 === 0);

  const handleRefresh = async () => {
    // Simulate network delay for organic feel
    await new Promise(resolve => setTimeout(resolve, 1500));
  };

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="pb-32 px-4 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6 mt-2 px-2">
          <div>
            <h2 className="text-xl font-bold tracking-tight uppercase">Discover</h2>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Trending Protocols</p>
          </div>
          <div className="p-2 glass rounded-xl text-accent animate-pulse">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search the matrix..." 
            className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/50"
          />
        </div>

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6 h-12 p-1 glass rounded-2xl border-white/5">
            <TabsTrigger value="all" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] tracking-widest transition-all">FEED</TabsTrigger>
            <TabsTrigger value="videos" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] tracking-widest transition-all">VIDEOS</TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="mt-0 outline-none">
            <div className="columns-2 md:columns-3 gap-4 space-y-4">
              {images.slice(0, 4).map((img) => (
                <StatusCard 
                  key={img.id} 
                  id={img.id} 
                  imageUrl={img.imageUrl} 
                  imageHint={img.imageHint} 
                />
              ))}
              
              {/* Ad Banner injected in the grid flow */}
              <div className="col-span-full py-2">
                <AdBanner />
              </div>

              {images.slice(4).map((img) => (
                <StatusCard 
                  key={img.id} 
                  id={img.id} 
                  imageUrl={img.imageUrl} 
                  imageHint={img.imageHint} 
                />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="videos" className="mt-0 outline-none">
            <div className="columns-2 md:columns-3 gap-4 space-y-4">
              {videos.map((vid) => (
                <StatusCard 
                  key={vid.id} 
                  id={vid.id} 
                  imageUrl={vid.imageUrl} 
                  imageHint={vid.imageHint} 
                  isVideo 
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </PullToRefresh>
  );
}
