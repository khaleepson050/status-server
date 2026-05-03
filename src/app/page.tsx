
"use client"

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusCard } from '@/components/status/StatusCard';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Search, Sparkles, CheckSquare, X, Download, ListChecks } from 'lucide-react';
import { PullToRefresh } from '@/components/ui/pull-to-refresh';
import { AdBanner } from '@/components/ads/AdBanner';
import { Button } from '@/components/ui/button';
import { useGallery } from '@/context/GalleryContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const { saveMultipleMedia } = useGallery();
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  const allMedia = PlaceHolderImages;
  const imageMedia = PlaceHolderImages.filter((_, i) => i % 3 !== 0);
  const videoMedia = PlaceHolderImages.filter((_, i) => i % 3 === 0);

  const handleRefresh = async () => {
    await new Promise(resolve => setTimeout(resolve, 1500));
  };

  const toggleSelectMode = () => {
    setSelectionMode(!selectionMode);
    setSelectedIds([]);
  };

  const toggleItemSelection = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (currentTabMedia: typeof allMedia) => {
    setSelectedIds(currentTabMedia.map(m => m.id));
  };

  const handleUnmarkAll = () => {
    setSelectedIds([]);
  };

  const handleBulkSave = () => {
    const itemsToSave = allMedia.filter(m => selectedIds.includes(m.id));
    saveMultipleMedia(itemsToSave);
    toggleSelectMode();
  };

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="pb-32 px-4 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6 mt-2 px-2">
          <div>
            <h2 className="text-xl font-bold tracking-tight uppercase">Discover</h2>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Protocol Archive</p>
          </div>
          <div className="flex gap-2">
            <Button 
              size="icon" 
              onClick={toggleSelectMode}
              className={`glass rounded-xl transition-all ${selectionMode ? 'bg-primary text-primary-foreground' : 'text-accent'}`}
            >
              {selectionMode ? <X className="w-5 h-5" /> : <ListChecks className="w-5 h-5" />}
            </Button>
            <div className="p-2 glass rounded-xl text-primary animate-pulse">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
        </div>

        {selectionMode && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-4 glass-card p-3 border-primary/20"
          >
            <span className="text-xs font-bold uppercase tracking-widest pl-2">
              {selectedIds.length} Selected
            </span>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" className="text-[10px] font-bold" onClick={() => handleSelectAll(allMedia)}>ALL</Button>
              <Button size="sm" variant="ghost" className="text-[10px] font-bold" onClick={handleUnmarkAll}>UNMARK</Button>
              <Button size="sm" className="bg-primary text-primary-foreground rounded-xl" onClick={handleBulkSave} disabled={selectedIds.length === 0}>
                <Download className="w-4 h-4 mr-2" /> SAVE
              </Button>
            </div>
          </motion.div>
        )}

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 h-12 p-1 glass rounded-2xl border-white/5">
            <TabsTrigger value="all" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] tracking-widest transition-all">ALL</TabsTrigger>
            <TabsTrigger value="images" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] tracking-widest transition-all">IMAGES</TabsTrigger>
            <TabsTrigger value="videos" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] tracking-widest transition-all">VIDEOS</TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="mt-0 outline-none">
            <div className="columns-2 md:columns-3 gap-4 space-y-4">
              {allMedia.map((img) => (
                <StatusCard 
                  key={img.id} 
                  id={img.id} 
                  imageUrl={img.imageUrl} 
                  imageHint={img.imageHint} 
                  isVideo={img.id.includes('video') || Math.random() > 0.8}
                  selectionMode={selectionMode}
                  isSelected={selectedIds.includes(img.id)}
                  onToggleSelect={toggleItemSelection}
                />
              ))}
              <div className="col-span-full py-2">
                <AdBanner />
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="images" className="mt-0 outline-none">
            <div className="columns-2 md:columns-3 gap-4 space-y-4">
              {imageMedia.map((img) => (
                <StatusCard 
                  key={img.id} 
                  id={img.id} 
                  imageUrl={img.imageUrl} 
                  imageHint={img.imageHint} 
                  selectionMode={selectionMode}
                  isSelected={selectedIds.includes(img.id)}
                  onToggleSelect={toggleItemSelection}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="videos" className="mt-0 outline-none">
            <div className="columns-2 md:columns-3 gap-4 space-y-4">
              {videoMedia.map((img) => (
                <StatusCard 
                  key={img.id} 
                  id={img.id} 
                  imageUrl={img.imageUrl} 
                  imageHint={img.imageHint} 
                  isVideo
                  selectionMode={selectionMode}
                  isSelected={selectedIds.includes(img.id)}
                  onToggleSelect={toggleItemSelection}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </PullToRefresh>
  );
}
