
"use client"

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusCard } from '@/components/status/StatusCard';
import { Download, ListChecks, RefreshCcw, Loader2, Sparkles } from 'lucide-react';
import { PullToRefresh } from '@/components/ui/pull-to-refresh';
import { NativeAd } from '@/components/ads/NativeAd';
import { Button } from '@/components/ui/button';
import { useGallery } from '@/context/GalleryContext';
import { motion, AnimatePresence } from 'framer-motion';
import { adService } from '@/lib/ad-service';
import { usePremium } from '@/hooks/use-premium';
import { AD_CONFIG } from '@/config/ad-config';
import { cn } from '@/lib/utils';

export function HomeScreen() {
  const { activeMedia, saveMultipleMedia, scanForNewStatuses, isLoading } = useGallery();
  const { isAdsRemoved } = usePremium();
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  const handleRefresh = async () => {
    await scanForNewStatuses();
    // Record action for interstitial logic
    adService.recordAction();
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
    
    // Significant action: trigger interstitial
    await adService.triggerInterstitial(true);
    toggleSelectMode();
  };

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="px-3 max-w-5xl mx-auto pt-2 pb-20 bg-white">
        <AnimatePresence>
          {selectionMode && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }} 
              className="flex items-center justify-between mb-4 glass-card p-2 border-primary/20 bg-primary/5"
            >
              <div className="flex items-center gap-2 pl-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-wider">{selectedIds.length} Selected</span>
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" variant="ghost" className="h-7 text-[9px] font-bold px-3 uppercase" onClick={() => setSelectedIds(activeMedia.map(m => m.id))}>All</Button>
                <Button size="sm" className="h-7 bg-primary text-primary-foreground rounded-xl px-4 text-[9px] font-bold uppercase" onClick={handleBulkSave} disabled={selectedIds.length === 0}>
                  <Download className="w-3 h-3 mr-1" /> Save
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
            <TabsList className="flex-1 grid grid-cols-3 h-9 p-1 glass rounded-2xl border-black/5 bg-white">
              <TabsTrigger value="all" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] uppercase tracking-wide">All</TabsTrigger>
              <TabsTrigger value="images" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] uppercase tracking-wide">Photos</TabsTrigger>
              <TabsTrigger value="videos" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] uppercase tracking-wide">Videos</TabsTrigger>
            </TabsList>
            
            <div className="flex gap-1.5 h-9">
              <Button 
                size="icon" 
                onClick={toggleSelectMode} 
                className={cn(
                  "h-full w-9 glass rounded-2xl transition-all",
                  selectionMode ? 'bg-primary text-primary-foreground shadow-lg' : 'text-primary'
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
              {activeMedia.map((item, index) => (
                <React.Fragment key={item.id}>
                  {index > 0 && index % AD_CONFIG.SETTINGS.NATIVE_DENSITY === 0 && <NativeAd />}
                  <StatusCard 
                    id={item.id} 
                    imageUrl={item.imageUrl} 
                    nativePath={item.nativePath}
                    imageHint={item.imageHint} 
                    isVideo={item.imageUrl.toLowerCase().includes('.mp4')} 
                    selectionMode={selectionMode} 
                    isSelected={selectedIds.includes(item.id)} 
                    onToggleSelect={toggleItemSelection} 
                  />
                </React.Fragment>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="images" className="mt-0 outline-none">
            <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-3 space-y-3">
              {activeMedia.filter(m => !m.imageUrl.toLowerCase().includes('.mp4')).map((img) => (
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
              {activeMedia.filter(m => m.imageUrl.toLowerCase().includes('.mp4')).map((vid) => (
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
              <h3 className="text-sm font-bold uppercase tracking-widest">No status found</h3>
              <p className="text-[11px] text-muted-foreground px-10 leading-tight">Please watch some statuses on WhatsApp first.</p>
            </div>
          </motion.div>
        )}
      </div>
    </PullToRefresh>
  );
}
