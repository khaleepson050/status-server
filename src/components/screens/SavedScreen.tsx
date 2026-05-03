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
    await new Promise(resolve => setTimeout(resolve, 1000));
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

  const handleUnmarkAll = () => {
    setSelectedIds([]);
  };

  const handleBulkDelete = () => {
    deleteMultipleMedia(selectedIds);
    toggleSelectMode();
  };

  const imageMedia = savedMedia.filter(m => !m.imageUrl.includes('video')); 
  const videoMedia = savedMedia.filter(m => m.imageUrl.includes('video')); 

  return (
    <div className="px-4 max-w-4xl mx-auto min-h-screen">
      {selectionMode && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center justify-between mb-4 glass-card p-3 border-destructive/20 mt-4"
        >
          <span className="text-xs font-bold tracking-widest pl-2">
            {selectedIds.length} Selected
          </span>
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" className="text-[10px] font-bold" onClick={handleSelectAll}>All</Button>
            <Button size="sm" variant="ghost" className="text-[10px] font-bold" onClick={handleUnmarkAll}>Unmark</Button>
            <Button size="sm" variant="ghost" className="text-[10px] font-bold text-destructive" onClick={toggleSelectMode}>Cancel</Button>
            <Button size="sm" variant="destructive" className="rounded-xl" onClick={handleBulkDelete} disabled={selectedIds.length === 0}>
              <Trash2 className="w-4 h-4 mr-1" /> Delete
            </Button>
          </div>
        </motion.div>
      )}

      {savedMedia.length > 0 ? (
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
                className={`h-full w-12 glass rounded-2xl transition-all border-black/5 ${selectionMode ? 'bg-destructive text-destructive-foreground border-destructive/50' : 'text-primary'}`}
              >
                {selectionMode ? <X className="w-5 h-5" /> : <ListChecks className="w-5 h-5" />}
              </Button>
              <Button 
                size="icon" 
                onClick={handleSync}
                className="h-full w-12 glass rounded-2xl text-primary border-black/5"
              >
                <RefreshCcw className={`w-5 h-5 ${isSyncing ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>

          <TabsContent value="all" className="mt-0 outline-none">
            {/* Permanent Top Ad */}
            {!selectionMode && <NativeAd />}
            
            <div className="columns-2 md:columns-3 gap-4 space-y-4">
              <AnimatePresence mode="popLayout">
                {savedMedia.map((item, index) => (
                  <React.Fragment key={item.id}>
                    <StatusCard 
                      id={item.id} 
                      imageUrl={item.imageUrl} 
                      imageHint={item.imageHint} 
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
            {!selectionMode && <NativeAd />}
            <div className="columns-2 md:columns-3 gap-4 space-y-4">
              <AnimatePresence mode="popLayout">
                {imageMedia.map((item, index) => (
                  <React.Fragment key={item.id}>
                    <StatusCard 
                      id={item.id} 
                      imageUrl={item.imageUrl} 
                      imageHint={item.imageHint} 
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

          <TabsContent value="videos" className="mt-0 outline-none">
            {!selectionMode && <NativeAd />}
            <div className="columns-2 md:columns-3 gap-4 space-y-4">
              <AnimatePresence mode="popLayout">
                {videoMedia.map((item, index) => (
                  <React.Fragment key={item.id}>
                    <StatusCard 
                      id={item.id} 
                      imageUrl={item.imageUrl} 
                      imageHint={item.imageHint} 
                      isVideo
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
        </Tabs>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center space-y-4"
        >
          <div className="p-8 glass rounded-full text-muted-foreground relative">
            <CloudOff className="w-16 h-16" />
            <div className="absolute inset-0 bg-primary/5 blur-2xl rounded-full" />
          </div>
          <div>
            <h3 className="text-2xl font-bold">Archive empty</h3>
            <p className="text-muted-foreground text-sm max-w-[240px] mx-auto mt-2">
              Statuses you save will appear here for high-fidelity offline viewing.
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
