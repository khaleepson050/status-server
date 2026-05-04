"use client"

import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusCard } from '@/components/status/StatusCard';
import { Download, ListChecks, RefreshCcw, Loader2, Sparkles } from 'lucide-react';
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
    
    const shouldShow = await adService.shouldShowInterstitial();
    if (shouldShow && !isAdsRemoved()) setShowInterstitial(true);
    
    toggleSelectMode();
  };

  return (
    <>
      <PullToRefresh onRefresh={handleRefresh}>
        <div className="px-3 max-w-5xl mx-auto pt-2 pb-20">
          <AnimatePresence>
            {selectionMode && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }} 
                animate={{ opacity: 1, scale: 1 }} 
                exit={{ opacity: 0, scale: 0.95 }} 
                className="flex items-center justify-between mb-4 glass-card p-2 border-primary/20"
              >
                <div className="flex items-center gap-2 pl-2">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-[8px] font-black tracking-widest uppercase">{selectedIds.length} Marked</span>
                </div>
                <div className="flex gap-1.5">
                  <Button size="sm" variant="ghost" className="h-7 text-[8px] font-bold px-3 uppercase text-white/60" onClick={() => setSelectedIds(activeMedia.map(m => m.id))}>Select All</Button>
                  <Button size="sm" className="h-7 bg-primary text-primary-foreground rounded-xl px-4 text-[8px] font-bold uppercase shadow-lg shadow-primary/20" onClick={handleBulkSave} disabled={selectedIds.length === 0}>
                    <Download className="w-3 h-3 mr-1.5" /> Archive
                  </Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={toggleSelectMode}>
                    <RefreshCcw className="w-3.5 h-3.5 rotate-45" />
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Tabs defaultValue="all" className="w-full">
            <div className="flex items-center gap-2 mb-4">
              <TabsList className="flex-1 grid grid-cols-3 h-9 p-1 glass rounded-2xl border-white/5">
                <TabsTrigger value="all" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-black text-[8px] uppercase tracking-wider transition-all">Matrix</TabsTrigger>
                <TabsTrigger value="images" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-black text-[8px] uppercase tracking-wider transition-all">Visuals</TabsTrigger>
                <TabsTrigger value="videos" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-black text-[8px] uppercase tracking-wider transition-all">Streams</TabsTrigger>
              </TabsList>
              
              <div className="flex gap-1.5 h-9">
                <Button 
                  size="icon" 
                  onClick={toggleSelectMode} 
                  className={cn(
                    "h-full w-9 glass rounded-2xl transition-all",
                    selectionMode ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'text-primary'
                  )}
                >
                  <ListChecks className="w-4 h-4" />
                </Button>
                <Button 
                  size="icon" 
                  onClick={handleRefresh} 
                  disabled={isLoading} 
                  className="h-full w-9 glass rounded-2xl text-primary"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            
            <TabsContent value="all" className="mt-0 outline-none">
              <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-3 space-y-3">
                <NativeAd />
                {activeMedia.map((item) => (
                  <StatusCard 
                    key={item.id} 
                    id={item.id} 
                    imageUrl={item.imageUrl} 
                    nativePath={item.nativePath}
                    imageHint={item.imageHint} 
                    isVideo={item.imageUrl.includes('.mp4')} 
                    selectionMode={selectionMode} 
                    isSelected={selectedIds.includes(item.id)} 
                    onToggleSelect={toggleItemSelection} 
                  />
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="images" className="mt-0 outline-none">
              <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-3 space-y-3">
                {activeMedia.filter(m => !m.imageUrl.includes('.mp4')).map((img) => (
                  <StatusCard 
                    key={img.id} 
                    id={img.id} 
                    imageUrl={img.imageUrl} 
                    nativePath={img.nativePath}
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
                {activeMedia.filter(m => m.imageUrl.includes('.mp4')).map((vid) => (
                  <StatusCard 
                    key={vid.id} 
                    id={vid.id} 
                    imageUrl={vid.imageUrl} 
                    nativePath={vid.nativePath}
                    imageHint={vid.imageHint} 
                    isVideo 
                    selectionMode={selectionMode} 
                    isSelected={selectedIds.includes(vid.id)} 
                    onToggleSelect={toggleItemSelection} 
                  />
                ))}
              </div>
            </TabsContent>
          </Tabs>
          
          {activeMedia.length === 0 && !isLoading && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="flex flex-col items-center justify-center py-20 text-center space-y-4"
            >
              <div className="w-16 h-16 glass rounded-full flex items-center justify-center text-primary/40">
                <Sparkles className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-[12px] font-black uppercase tracking-widest">No Protocols Detected</h3>
                <p className="text-[9px] text-muted-foreground px-10 leading-tight">Please view statuses in WhatsApp first to trigger neural detection.</p>
              </div>
            </motion.div>
          )}
        </div>
      </PullToRefresh>
      <AdOverlay type="interstitial" isOpen={showInterstitial} onClose={() => setShowInterstitial(false)} />
    </>
  );
}