"use client"

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusCard } from '@/components/status/StatusCard';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { X, Download, ListChecks, RefreshCcw } from 'lucide-react';
import { PullToRefresh } from '@/components/ui/pull-to-refresh';
import { NativeAd } from '@/components/ads/NativeAd';
import { Button } from '@/components/ui/button';
import { useGallery } from '@/context/GalleryContext';
import { motion } from 'framer-motion';
import { AD_CONFIG } from '@/config/ad-config';
import { adService } from '@/lib/ad-service';
import { AdOverlay } from '@/components/ads/AdOverlay';
import { usePremium } from '@/hooks/use-premium';

export function HomeScreen() {
  const { saveMultipleMedia, scanForNewStatuses } = useGallery();
  const { isAdsRemoved } = usePremium();
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showInterstitial, setShowInterstitial] = useState(false);
  
  const allMedia = PlaceHolderImages;
  const imageMedia = PlaceHolderImages.filter((_, i) => i % 3 !== 0);
  const videoMedia = PlaceHolderImages.filter((_, i) => i % 3 === 0);

  const handleRefresh = async () => {
    setIsSyncing(true);
    await scanForNewStatuses();
    await new Promise(resolve => setTimeout(resolve, 800));
    setIsSyncing(false);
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

  const handleBulkSave = async () => {
    const itemsToSave = allMedia.filter(m => selectedIds.includes(m.id));
    await saveMultipleMedia(itemsToSave);
    adService.recordAction(); 
    const shouldShow = await adService.shouldShowInterstitial();
    if (shouldShow && !isAdsRemoved()) {
      setShowInterstitial(true);
    }
    toggleSelectMode();
  };

  return (
    <>
      <PullToRefresh onRefresh={handleRefresh}>
        <div className="px-3 max-w-5xl mx-auto">
          {selectionMode && (
            <motion.div 
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between mb-3 glass-card p-2 border-primary/20"
            >
              <span className="text-[9px] font-bold tracking-widest pl-2">
                {selectedIds.length} MARKED
              </span>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" className="h-7 text-[9px] font-bold" onClick={() => setSelectedIds(allMedia.map(m => m.id))}>All</Button>
                <Button size="sm" variant="ghost" className="h-7 text-[9px] font-bold text-destructive" onClick={toggleSelectMode}>Cancel</Button>
                <Button size="sm" className="h-7 bg-primary text-primary-foreground rounded-lg px-3 text-[9px] font-bold" onClick={handleBulkSave} disabled={selectedIds.length === 0}>
                  <Download className="w-3 h-3 mr-1" /> Save
                </Button>
              </div>
            </motion.div>
          )}

          <Tabs defaultValue="all" className="w-full">
            <div className="flex items-center gap-2 mb-4">
              <TabsList className="flex-1 grid grid-cols-3 h-9 p-1 glass rounded-xl">
                <TabsTrigger value="all" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[9px] uppercase transition-all">All</TabsTrigger>
                <TabsTrigger value="images" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[9px] uppercase transition-all">Images</TabsTrigger>
                <TabsTrigger value="videos" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[9px] uppercase transition-all">Videos</TabsTrigger>
              </TabsList>
              
              <div className="flex gap-1 h-9">
                <Button 
                  size="icon" 
                  onClick={toggleSelectMode}
                  className={`h-full w-9 glass rounded-xl transition-all ${selectionMode ? 'bg-primary text-primary-foreground' : 'text-primary'}`}
                >
                  <ListChecks className="w-4 h-4" />
                </Button>
                <Button 
                  size="icon" 
                  onClick={handleRefresh}
                  className="h-full w-9 glass rounded-xl text-primary"
                >
                  <RefreshCcw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            </div>
            
            <TabsContent value="all" className="mt-0 outline-none">
              <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-3 space-y-3">
                <NativeAd />
                {allMedia.map((img, index) => (
                  <React.Fragment key={img.id}>
                    <StatusCard 
                      id={img.id} 
                      imageUrl={img.imageUrl} 
                      imageHint={img.imageHint} 
                      isVideo={index % 5 === 0}
                      selectionMode={selectionMode}
                      isSelected={selectedIds.includes(img.id)}
                      onToggleSelect={toggleItemSelection}
                    />
                    {(index + 1) % 10 === 0 && <NativeAd />}
                  </React.Fragment>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="images" className="mt-0 outline-none">
              <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-3 space-y-3">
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
              <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-3 space-y-3">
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
          
          <div className="h-20" />
        </div>
      </PullToRefresh>

      <AdOverlay 
        type="interstitial" 
        isOpen={showInterstitial} 
        onClose={() => setShowInterstitial(false)} 
      />
    </>
  );
}