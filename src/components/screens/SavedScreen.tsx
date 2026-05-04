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

  const imageMedia = savedMedia.filter(m => !m.imageUrl.toLowerCase().endsWith('.mp4')); 
  const videoMedia = savedMedia.filter(m => m.imageUrl.toLowerCase().endsWith('.mp4')); 

  return (
    <div className="px-2 max-w-5xl mx-auto pt-1">
      {selectionMode && (
        <motion.div 
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-2 glass-card p-1.5 border-destructive/20"
        >
          <span className="text-[7px] font-black tracking-widest pl-2">
            {selectedIds.length} MARKED
          </span>
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" className="h-6 text-[7px] font-bold px-2" onClick={handleSelectAll}>All</Button>
            <Button size="sm" variant="ghost" className="h-6 text-[7px] font-bold px-2 text-destructive" onClick={toggleSelectMode}>Cancel</Button>
            <Button size="sm" variant="destructive" className="h-6 rounded-md px-2 text-[7px] font-bold" onClick={handleBulkDelete} disabled={selectedIds.length === 0}>
              <Trash2 className="w-2.5 h-2.5 mr-1" /> Delete
            </Button>
          </div>
        </motion.div>
      )}

      {savedMedia.length > 0 ? (
        <Tabs defaultValue="all" className="w-full">
          <div className="flex items-center gap-1.5 mb-2">
            <TabsList className="flex-1 grid grid-cols-3 h-8 p-0.5 glass rounded-lg">
              <TabsTrigger value="all" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[7px] uppercase">All</TabsTrigger>
              <TabsTrigger value="images" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[7px] uppercase">Images</TabsTrigger>
              <TabsTrigger value="videos" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[7px] uppercase">Videos</TabsTrigger>
            </TabsList>

            <div className="flex gap-1 h-8">
              <Button 
                size="icon" 
                onClick={toggleSelectMode}
                className={`h-full w-8 glass rounded-lg ${selectionMode ? 'bg-destructive text-destructive-foreground' : 'text-primary'}`}
              >
                {selectionMode ? <X className="w-3.5 h-3.5" /> : <ListChecks className="w-3.5 h-3.5" />}
              </Button>
              <Button 
                size="icon" 
                onClick={handleSync}
                className="h-full w-8 glass rounded-lg text-primary"
              >
                <RefreshCcw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>

          <TabsContent value="all" className="mt-0 outline-none">
            <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-6 gap-2 space-y-2">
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
            <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-6 gap-2 space-y-2">
              {imageMedia.map((item) => (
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
            <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-6 gap-2 space-y-2">
              {videoMedia.map((item) => (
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
          className="flex flex-col items-center justify-center py-20 text-center space-y-2"
        >
          <div className="p-5 glass rounded-full text-muted-foreground relative">
            <CloudOff className="w-8 h-8" />
            <div className="absolute inset-0 bg-primary/5 blur-xl rounded-full" />
          </div>
          <div>
            <h3 className="text-sm font-bold">Archive empty</h3>
            <p className="text-muted-foreground text-[9px] max-w-[160px] mx-auto mt-1 leading-tight">
              Statuses you save will appear here for high-fidelity offline viewing.
            </p>
          </div>
        </motion.div>
      )}
      <div className="h-16" />
    </div>
  );
}
