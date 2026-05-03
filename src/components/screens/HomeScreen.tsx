"use client"

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusCard } from '@/components/status/StatusCard';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { X, Download, ListChecks, RefreshCcw } from 'lucide-react';
import { PullToRefresh } from '@/components/ui/pull-to-refresh';
import { NativeAd } from '@/components/ads/NativeAd';
import { AdBanner } from '@/components/ads/AdBanner';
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
    await new Promise(resolve => setTimeout(resolve, 1000));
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

  const handleSelectAll = () => {
    setSelectedIds(allMedia.map(m => m.id));
  };

  const handleUnmarkAll = () => {
    setSelectedIds([]);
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
        <div className="px-4 max-w-4xl mx-auto">
          {selectionMode && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center justify-between mb-4 glass-card p-3 border-primary/20 mt-2"
            >
              <span className="text-xs font-bold tracking-widest pl-2">
                {selectedIds.length} Selected
              </span>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" className="text-[10px] font-bold" onClick={handleSelectAll}>All</Button>
                <Button size="sm" variant="ghost" className="text-[10px] font-bold" onClick={handleUnmarkAll}>Unmark</Button>
                <Button size="sm" variant="ghost" className="text-[10px] font-bold text-destructive" onClick={toggleSelectMode}>Cancel</Button>
                <Button size="sm" className="bg-primary text-primary-foreground rounded-xl" onClick={handleBulkSave} disabled={selectedIds.length === 0}>
                  <Download className="w-4 h-4 mr-1" /> Save
                </Button>
              </div>
            </motion.div>
          )}

          <Tabs defaultValue="all" className="w-full mt-4">
            <div className="flex items-center gap-2 mb-6">
              <TabsList className="flex-1 grid grid-cols-3 h-12 p-1 glass rounded-2xl border-black/5">
                <TabsTrigger value="all" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] tracking-widest transition-all">All</TabsTrigger>
                <TabsTrigger value="images" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] tracking-widest transition-all">Images</TabsTrigger>
                <TabsTrigger value="videos" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] tracking-widest transition-all">Videos</TabsTrigger>
              </TabsList>
              
              <div className="flex gap-1.5 h-12">
                <Button 
                  size="icon" 
                  onClick={toggleSelectMode}
                  className={`h-full w-12 glass rounded-2xl transition-all border-black/5 ${selectionMode ? 'bg-primary text-primary-foreground border-primary/50' : 'text-primary'}`}
                >
                  {selectionMode ? <X className="w-5 h-5" /> : <ListChecks className="w-5 h-5" />}
                </Button>
                <Button 
                  size="icon" 
                  onClick={handleRefresh}
                  className="h-full w-12 glass rounded-2xl text-primary border-black/5"
                >
                  <RefreshCcw className={`w-5 h-5 ${isSyncing ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            </div>
            
            <TabsContent value="all" className="mt-0 outline-none">
              <div className="columns-2 md:columns-3 gap-4 space-y-4">
                {!selectionMode && <NativeAd />}
                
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
                    {(index + 1) % AD_CONFIG.SETTINGS.NATIVE_DENSITY === 0 && <NativeAd />}
                  </React.Fragment>
                ))}
              </div>
            </TabsContent>
            
            {/* Other tabs follow same pattern */}
            <TabsContent value="images" className="mt-0 outline-none">
              <div className="columns-2 md:columns-3 gap-4 space-y-4">
                {!selectionMode && <NativeAd />}
                {imageMedia.map((img, index) => (
                  <React.Fragment key={img.id}>
                    <StatusCard 
                      id={img.id} 
                      imageUrl={img.imageUrl} 
                      imageHint={img.imageHint} 
                      selectionMode={selectionMode}
                      isSelected={selectedIds.includes(img.id)}
                      onToggleSelect={toggleItemSelection}
                    />
                    {(index + 1) % AD_CONFIG.SETTINGS.NATIVE_DENSITY === 0 && <NativeAd />}
                  </React.Fragment>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="videos" className="mt-0 outline-none">
              <div className="columns-2 md:columns-3 gap-4 space-y-4">
                {!selectionMode && <NativeAd />}
                {videoMedia.map((img, index) => (
                  <React.Fragment key={img.id}>
                    <StatusCard 
                      id={img.id} 
                      imageUrl={img.imageUrl} 
                      imageHint={img.imageHint} 
                      isVideo
                      selectionMode={selectionMode}
                      isSelected={selectedIds.includes(img.id)}
                      onToggleSelect={toggleItemSelection}
                    />
                    {(index + 1) % AD_CONFIG.SETTINGS.NATIVE_DENSITY === 0 && <NativeAd />}
                  </React.Fragment>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          <AdBanner className="mt-8 mb-24" />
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
