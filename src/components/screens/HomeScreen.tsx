"use client"

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusCard } from '@/components/status/StatusCard';
import { Download, ListChecks, RefreshCcw, Loader2 } from 'lucide-react';
import { PullToRefresh } from '@/components/ui/pull-to-refresh';
import { NativeAd } from '@/components/ads/NativeAd';
import { Button } from '@/components/ui/button';
import { useGallery } from '@/context/GalleryContext';
import { motion, AnimatePresence } from 'framer-motion';
import { adService } from '@/lib/ad-service';
import { AdOverlay } from '@/components/ads/AdOverlay';
import { usePremium } from '@/hooks/use-premium';

export function HomeScreen() {
  const { activeMedia, saveMultipleMedia, scanForNewStatuses, isLoading } = useGallery();
  const { isAdsRemoved } = usePremium();
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showInterstitial, setShowInterstitial] = useState(false);
  
  const handleRefresh = async () => {
    await scanForNewStatuses();
  };

  const toggleSelectMode = () => {
    setSelectionMode(!selectionMode);
    setSelectedIds([]);
  };

  const toggleItemSelection = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleBulkSave = async () => {
    const itemsToSave = activeMedia.filter(m => selectedIds.includes(m.id));
    await saveMultipleMedia(itemsToSave);
    adService.recordAction(); 
    const shouldShow = await adService.shouldShowInterstitial();
    if (shouldShow && !isAdsRemoved()) setShowInterstitial(true);
    toggleSelectMode();
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  return (
    <>
      <PullToRefresh onRefresh={handleRefresh}>
        <div className="px-2 max-w-5xl mx-auto pt-1 pb-10">
          <AnimatePresence>
            {selectionMode && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }} 
                exit={{ opacity: 0, height: 0 }} 
                className="flex items-center justify-between mb-2 glass-card p-1.5 border-primary/20 overflow-hidden"
              >
                <span className="text-[7px] font-black tracking-widest pl-2 uppercase">{selectedIds.length} Marked</span>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" className="h-6 text-[7px] font-bold px-2 uppercase" onClick={() => setSelectedIds(activeMedia.map(m => m.id))}>Select All</Button>
                  <Button size="sm" variant="ghost" className="h-6 text-[7px] font-bold px-2 text-destructive uppercase" onClick={toggleSelectMode}>Cancel</Button>
                  <Button size="sm" className="h-6 bg-primary text-primary-foreground rounded-md px-2 text-[7px] font-bold uppercase" onClick={handleBulkSave} disabled={selectedIds.length === 0}>
                    <Download className="w-2.5 h-2.5 mr-1" /> Preserve
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Tabs defaultValue="all" className="w-full">
            <div className="flex items-center gap-1.5 mb-2">
              <TabsList className="flex-1 grid grid-cols-3 h-8 p-0.5 glass rounded-lg">
                <TabsTrigger value="all" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[7px] uppercase tracking-tighter">Archive All</TabsTrigger>
                <TabsTrigger value="images" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[7px] uppercase tracking-tighter">Images</TabsTrigger>
                <TabsTrigger value="videos" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[7px] uppercase tracking-tighter">Videos</TabsTrigger>
              </TabsList>
              
              <div className="flex gap-1 h-8">
                <Button size="icon" onClick={toggleSelectMode} className={`h-full w-8 glass rounded-lg ${selectionMode ? 'bg-primary text-primary-foreground' : 'text-primary'}`}>
                  <ListChecks className="w-3.5 h-3.5" />
                </Button>
                <Button size="icon" onClick={handleRefresh} disabled={isLoading} className="h-full w-8 glass rounded-lg text-primary">
                  {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCcw className="w-3.5 h-3.5" />}
                </Button>
              </div>
            </div>
            
            <motion.div variants={containerVariants} initial="hidden" animate="show">
              <TabsContent value="all" className="mt-0">
                <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-6 gap-2 space-y-2">
                  <NativeAd />
                  {activeMedia.map((item) => (
                    <StatusCard 
                      key={item.id} 
                      id={item.id} 
                      imageUrl={item.imageUrl} 
                      imageHint={item.imageHint} 
                      isVideo={item.imageUrl.includes('.mp4')} 
                      selectionMode={selectionMode} 
                      isSelected={selectedIds.includes(item.id)} 
                      onToggleSelect={toggleItemSelection} 
                    />
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="images" className="mt-0">
                <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-6 gap-2 space-y-2">
                  {activeMedia.filter(m => !m.imageUrl.includes('.mp4')).map((img) => (
                    <StatusCard key={img.id} id={img.id} imageUrl={img.imageUrl} imageHint={img.imageHint} selectionMode={selectionMode} isSelected={selectedIds.includes(img.id)} onToggleSelect={toggleItemSelection} />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="videos" className="mt-0">
                <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-6 gap-2 space-y-2">
                  {activeMedia.filter(m => m.imageUrl.includes('.mp4')).map((vid) => (
                    <StatusCard key={vid.id} id={vid.id} imageUrl={vid.imageUrl} imageHint={vid.imageHint} isVideo selectionMode={selectionMode} isSelected={selectedIds.includes(vid.id)} onToggleSelect={toggleItemSelection} />
                  ))}
                </div>
              </TabsContent>
            </motion.div>
          </Tabs>
        </div>
      </PullToRefresh>
      <AdOverlay type="interstitial" isOpen={showInterstitial} onClose={() => setShowInterstitial(false)} />
    </>
  );
}
