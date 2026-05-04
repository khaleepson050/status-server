
"use client"

import React, { useState } from 'react';
import { StatusCard } from '@/components/status/StatusCard';
import { CloudOff, ListChecks, X, Trash2, RefreshCcw } from 'lucide-react';
import { useGallery } from '@/context/GalleryContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from '@/components/ui/button';
import { NativeAd } from '@/components/ads/NativeAd';
import { AD_CONFIG } from '@/config/ad-config';

export function SavedScreen() {
  const { savedMedia, deleteMultipleMedia } = useGallery();
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const toggleSelectMode = () => {
    setSelectionMode(!selectionMode);
    setSelectedIds([]);
  };

  const handleSync = async () => {
    setIsSyncing(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    setIsSyncing(false);
  };

  const toggleItemSelection = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    setSelectedIds(savedMedia.map(m => m.id));
  };

  const handleBulkDelete = () => {
    deleteMultipleMedia(selectedIds);
    toggleSelectMode();
  };

  const gridClasses = "columns-2 tablet:columns-3 desktop:columns-4 lg:columns-6 gap-2 tablet:gap-3 space-y-2 tablet:space-y-3";

  return (
    <div className="px-3 max-w-7xl mx-auto pt-2 pb-24">
      {selectionMode && (
        <motion.div 
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-3 glass-card p-2 border-destructive/20 sticky top-14 z-40"
        >
          <span className="text-[8px] tablet:text-[10px] font-black tracking-widest pl-2">
            {selectedIds.length} MARKED
          </span>
          <div className="flex gap-1.5">
            <Button size="sm" variant="ghost" className="h-7 text-[8px] font-bold px-3" onClick={handleSelectAll}>All</Button>
            <Button size="sm" variant="ghost" className="h-7 text-[8px] font-bold px-3 text-destructive" onClick={toggleSelectMode}>Cancel</Button>
            <Button size="sm" variant="destructive" className="h-7 rounded-lg px-4 text-[8px] font-black uppercase" onClick={handleBulkDelete} disabled={selectedIds.length === 0}>
              <Trash2 className="w-3 h-3 mr-1.5" /> Purge
            </Button>
          </div>
        </motion.div>
      )}

      {savedMedia.length > 0 ? (
        <Tabs defaultValue="all" className="w-full">
          <div className="flex items-center gap-2 mb-4">
            <TabsList className="flex-1 grid grid-cols-3 h-9 p-1 glass rounded-xl">
              <TabsTrigger value="all" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-black text-[8px] tablet:text-[10px] uppercase">All</TabsTrigger>
              <TabsTrigger value="images" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-black text-[8px] tablet:text-[10px] uppercase">Images</TabsTrigger>
              <TabsTrigger value="videos" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-black text-[8px] tablet:text-[10px] uppercase">Videos</TabsTrigger>
            </TabsList>

            <div className="flex gap-1.5 h-9">
              <Button 
                size="icon" 
                onClick={toggleSelectMode}
                className={`h-full w-9 glass rounded-xl ${selectionMode ? 'bg-destructive text-destructive-foreground' : 'text-primary'}`}
              >
                {selectionMode ? <X className="w-4 h-4" /> : <ListChecks className="w-4 h-4" />}
              </Button>
              <Button 
                size="icon" 
                onClick={handleSync}
                className="h-full w-9 glass rounded-xl text-primary"
              >
                <RefreshCcw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>

          <TabsContent value="all" className="mt-0 outline-none">
            <div className={gridClasses}>
              {!selectionMode && <NativeAd />}
              <AnimatePresence mode="popLayout">
                {savedMedia.map((item, index) => (
                  <React.Fragment key={item.id}>
                    <StatusCard 
                      id={item.id} 
                      imageUrl={item.imageUrl} 
                      imageHint={item.imageHint} 
                      isVideo={item.imageUrl.toLowerCase().endsWith('.mp4')}
                      isSaved={true}
                      selectionMode={selectionMode}
                      isSelected={selectedIds.includes(item.id)}
                      onToggleSelect={toggleItemSelection}
                    />
                    {(index + 1) % AD_CONFIG.SETTINGS.NATIVE_DENSITY === 0 && <NativeAd />}
                  </React.Fragment>
                ))}
              </AnimatePresence>
            </div>
          </TabsContent>
          
          <TabsContent value="images" className="mt-0 outline-none">
            <div className={gridClasses}>
              {savedMedia.filter(m => !m.imageUrl.toLowerCase().endsWith('.mp4')).map((item) => (
                <StatusCard 
                  key={item.id}
                  id={item.id} 
                  imageUrl={item.imageUrl} 
                  imageHint={item.imageHint} 
                  isSaved={true}
                  selectionMode={selectionMode}
                  isSelected={selectedIds.includes(item.id)}
                  onToggleSelect={toggleItemSelection}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="videos" className="mt-0 outline-none">
            <div className={gridClasses}>
              {savedMedia.filter(m => m.imageUrl.toLowerCase().endsWith('.mp4')).map((item) => (
                <StatusCard 
                  key={item.id}
                  id={item.id} 
                  imageUrl={item.imageUrl} 
                  imageHint={item.imageHint} 
                  isVideo={true}
                  isSaved={true}
                  selectionMode={selectionMode}
                  isSelected={selectedIds.includes(item.id)}
                  onToggleSelect={toggleItemSelection}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-24 text-center space-y-3"
        >
          <div className="p-6 glass rounded-full text-muted-foreground relative">
            <CloudOff className="w-10 h-10" />
            <div className="absolute inset-0 bg-primary/5 blur-2xl rounded-full" />
          </div>
          <div className="max-w-[200px]">
            <h3 className="text-sm tablet:text-base font-black">Archive Empty</h3>
            <p className="text-muted-foreground text-[9px] tablet:text-[11px] mt-1.5 leading-tight">
              Statuses you preserve will appear here for high-fidelity offline viewing.
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
