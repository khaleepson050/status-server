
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

  return (
    <PullToRefresh onRefresh={scanForNewStatuses}>
      <div className="px-1.5 pt-0.5 pb-24 bg-white min-h-screen">
        <AnimatePresence>
          {selectionMode && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="flex items-center justify-between mb-1.5 glass-card p-1 border-primary/20 bg-primary/5"
            >
              <div className="flex items-center gap-2">
                <span className="text-[7px] font-black tracking-widest px-2 uppercase">{selectedIds.length} Marked</span>
                <Button variant="ghost" className="h-5 text-[6px] font-bold p-0 px-2" onClick={handleSelectAll}>All</Button>
              </div>
              <div className="flex gap-1">
                <Button size="sm" className="h-6 text-[7px] font-black uppercase px-3" onClick={handleBulkSave} disabled={selectedIds.length === 0}>
                  <Download className="w-2.5 h-2.5 mr-1" /> Keep
                </Button>
                <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => setSelectionMode(false)}>
                  <RefreshCcw className="w-2.5 h-2.5 rotate-45" />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Tabs defaultValue="all">
          <div className="flex items-center gap-1 mb-1.5">
            <TabsList className="flex-1 h-7 bg-gray-50 rounded-lg p-0.5">
              <TabsTrigger value="all" className="flex-1 text-[7px] font-black h-full uppercase">All</TabsTrigger>
              <TabsTrigger value="images" className="flex-1 text-[7px] font-black h-full uppercase">Photos</TabsTrigger>
              <TabsTrigger value="videos" className="flex-1 text-[7px] font-black h-full uppercase">Videos</TabsTrigger>
            </TabsList>
            <Button 
              size="icon" 
              variant="ghost" 
              onClick={() => setSelectionMode(!selectionMode)} 
              className={cn("h-7 w-7 rounded-lg", selectionMode ? "text-primary bg-primary/10" : "bg-gray-50")}
            >
              <ListChecks className="w-2.5 h-2.5" />
            </Button>
          </div>
          
          <TabsContent value="all" className="outline-none mt-0">
            <div className="columns-2 gap-1.5 space-y-1.5">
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
            <div className="columns-2 gap-1.5 space-y-1.5">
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
            <div className="columns-2 gap-1.5 space-y-1.5">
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
