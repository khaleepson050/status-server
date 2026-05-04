
"use client"

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusCard } from '@/components/status/StatusCard';
import { Download, ListChecks, RefreshCcw } from 'lucide-react';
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
  const { activeMedia, saveMultipleMedia, scanForNewStatuses } = useGallery();
  const { isAdsRemoved } = usePremium();
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  const handleBulkSave = async () => {
    const items = activeMedia.filter(m => selectedIds.includes(m.id));
    await saveMultipleMedia(items);
    if (!isAdsRemoved()) await adService.triggerInterstitial(true);
    setSelectionMode(false);
    setSelectedIds([]);
  };

  const handleSelectAll = () => {
    setSelectedIds(activeMedia.map(m => m.id));
  };

  const gridClasses = "columns-2 tablet:columns-3 desktop:columns-4 lg:columns-6 gap-2 tablet:gap-3 space-y-2 tablet:space-y-3";

  return (
    <PullToRefresh onRefresh={scanForNewStatuses}>
      <div className="px-3 pt-2 pb-24 bg-white min-h-screen max-w-7xl mx-auto">
        <AnimatePresence>
          {selectionMode && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="flex items-center justify-between mb-3 glass-card p-2 border-primary/20 bg-primary/5 sticky top-14 z-40"
            >
              <div className="flex items-center gap-2">
                <span className="text-[8px] tablet:text-[10px] font-black tracking-widest px-2 uppercase">
                  {selectedIds.length} Marked
                </span>
                <Button variant="ghost" className="h-6 text-[8px] font-bold p-0 px-2" onClick={handleSelectAll}>All</Button>
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" className="h-7 text-[8px] tablet:text-[10px] font-black uppercase px-4" onClick={handleBulkSave} disabled={selectedIds.length === 0}>
                  <Download className="w-3 h-3 mr-1.5" /> Keep
                </Button>
                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setSelectionMode(false)}>
                  <RefreshCcw className="w-3 h-3 rotate-45" />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Tabs defaultValue="all">
          <div className="flex items-center gap-2 mb-4">
            <TabsList className="flex-1 h-9 bg-gray-50 rounded-xl p-1">
              <TabsTrigger value="all" className="flex-1 text-[8px] tablet:text-[10px] font-black h-full uppercase rounded-lg">All</TabsTrigger>
              <TabsTrigger value="images" className="flex-1 text-[8px] tablet:text-[10px] font-black h-full uppercase rounded-lg">Photos</TabsTrigger>
              <TabsTrigger value="videos" className="flex-1 text-[8px] tablet:text-[10px] font-black h-full uppercase rounded-lg">Videos</TabsTrigger>
            </TabsList>
            <Button 
              size="icon" 
              variant="ghost" 
              onClick={() => setSelectionMode(!selectionMode)} 
              className={cn("h-9 w-9 rounded-xl", selectionMode ? "text-primary bg-primary/10" : "bg-gray-50")}
            >
              <ListChecks className="w-4 h-4" />
            </Button>
          </div>
          
          <TabsContent value="all" className="outline-none mt-0">
            <div className={gridClasses}>
              {activeMedia.map((item, index) => (
                <React.Fragment key={item.id}>
                  <StatusCard 
                    {...item}
                    isVideo={item.type === 'video'}
                    selectionMode={selectionMode}
                    isSelected={selectedIds.includes(item.id)}
                    onToggleSelect={(id) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])}
                  />
                  {!isAdsRemoved() && index > 0 && (index + 1) % AD_CONFIG.SETTINGS.NATIVE_DENSITY === 0 && <NativeAd />}
                </React.Fragment>
              ))}
            </div>
          </TabsContent>
          <TabsContent value="images" className="outline-none mt-0">
            <div className={gridClasses}>
              {activeMedia.filter(m => m.type === 'image').map((item) => (
                <StatusCard 
                  key={item.id}
                  {...item}
                  isVideo={false}
                  selectionMode={selectionMode}
                  isSelected={selectedIds.includes(item.id)}
                  onToggleSelect={(id) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])}
                />
              ))}
            </div>
          </TabsContent>
          <TabsContent value="videos" className="outline-none mt-0">
            <div className={gridClasses}>
              {activeMedia.filter(m => m.type === 'video').map((item) => (
                <StatusCard 
                  key={item.id}
                  {...item}
                  isVideo={true}
                  selectionMode={selectionMode}
                  isSelected={selectedIds.includes(item.id)}
                  onToggleSelect={(id) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </PullToRefresh>
  );
}
