
"use client"

import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusCard } from '@/components/status/StatusCard';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { BottomNav } from '@/components/status/BottomNav';
import { Search, Zap } from 'lucide-react';

export default function Home() {
  const images = PlaceHolderImages.slice(0, 4);
  const videos = PlaceHolderImages.slice(4, 6);

  return (
    <div className="pb-32 pt-8 px-6 max-w-4xl mx-auto">
      <header className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tighter text-shadow-glow">
            STATUS <span className="text-primary">SERVER</span>
          </h1>
          <p className="text-muted-foreground text-sm font-light">Your futuristic status archive</p>
        </div>
        <div className="w-12 h-12 glass rounded-full flex items-center justify-center text-accent animate-pulse">
          <Zap className="w-6 h-6 fill-current" />
        </div>
      </header>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input 
          type="text" 
          placeholder="Search status..." 
          className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
        />
      </div>

      <Tabs defaultValue="images" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8 h-12 p-1 glass rounded-2xl">
          <TabsTrigger value="images" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold">IMAGES</TabsTrigger>
          <TabsTrigger value="videos" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold">VIDEOS</TabsTrigger>
        </TabsList>
        
        <TabsContent value="images" className="mt-0">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {images.map((img) => (
              <StatusCard 
                key={img.id} 
                id={img.id} 
                imageUrl={img.imageUrl} 
                imageHint={img.imageHint} 
              />
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="videos" className="mt-0">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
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

      <BottomNav />
    </div>
  );
}
