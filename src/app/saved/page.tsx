
"use client"

import React, { useState } from 'react';
import { StatusCard } from '@/components/status/StatusCard';
import { CloudOff, BookmarkCheck, ListChecks, X, Trash2 } from 'lucide-react';
import { useGallery } from '@/context/GalleryContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from '@/components/ui/button';

export default function SavedPage() {
  const { savedMedia, deleteMultipleMedia } = useGallery();
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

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
    setSelectedIds(savedMedia.map(m => m.id));
  };

  const handleUnmarkAll = () => {
    setSelectedIds([]);
  };

  const handleBulkDelete = () => {
    deleteMultipleMedia(selectedIds);
    toggleSelectMode();
  };

  const imageMedia = savedMedia.filter(m => !m.imageUrl.includes('video')); // Simple filter logic
  const videoMedia = savedMedia.filter(m => m.imageUrl.includes('video')); 

  return (
    <div className="pb-32 px-6 max-w-4xl mx-auto min-h-screen">
      <header className="mb-8 mt-4 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter uppercase">ARCHIVE</h1>
          <p className="text-muted-foreground text-sm uppercase tracking-widest">Offline Vault</p>
        </div>
        <div className="flex gap-2">
          {savedMedia.length > 0 && (
            <Button 
              size="icon" 
              onClick={toggleSelectMode}
              className={`glass rounded-xl transition-all ${selectionMode ? 'bg-destructive text-destructive-foreground' : 'text-primary'}`}
            >
              {selectionMode ? <X className="w-5 h-5" /> : <ListChecks className="w-5 h-5" />}
            </Button>
          )}
          <div className="p-3 glass rounded-2xl text-primary">
            <BookmarkCheck className="w-6 h-6" />
          </div>
        </div>
      </header>

      {selectionMode && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6 glass-card p-3 border-destructive/20"
        >
          <span className="text-xs font-bold uppercase tracking-widest pl-2">
            {selectedIds.length} Selected
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" className="text-[10px] font-bold" onClick={handleSelectAll}>ALL</Button>
            <Button size="sm" variant="ghost" className="text-[10px] font-bold" onClick={handleUnmarkAll}>UNMARK</Button>
            <Button size="sm" variant="destructive" className="rounded-xl" onClick={handleBulkDelete} disabled={selectedIds.length === 0}>
              <Trash2 className="w-4 h-4 mr-2" /> DELETE
            </Button>
          </div>
        </motion.div>
      )}

      {savedMedia.length > 0 ? (
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 h-12 p-1 glass rounded-2xl border-white/5">
            <TabsTrigger value="all" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] tracking-widest transition-all">ALL</TabsTrigger>
            <TabsTrigger value="images" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] tracking-widest transition-all">IMAGES</TabsTrigger>
            <TabsTrigger value="videos" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold text-[10px] tracking-widest transition-all">VIDEOS</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-0 outline-none">
            <div className="columns-2 md:columns-3 gap-4">
              <AnimatePresence mode="popLayout">
                {savedMedia.map((item) => (
                  <StatusCard 
                    key={item.id} 
                    id={item.id} 
                    imageUrl={item.imageUrl} 
                    imageHint={item.imageHint} 
                    selectionMode={selectionMode}
                    isSelected={selectedIds.includes(item.id)}
                    onToggleSelect={toggleItemSelection}
                  />
                ))}
              </AnimatePresence>
            </div>
          </TabsContent>

          <TabsContent value="images" className="mt-0 outline-none">
            <div className="columns-2 md:columns-3 gap-4">
              <AnimatePresence mode="popLayout">
                {imageMedia.map((item) => (
                  <StatusCard 
                    key={item.id} 
                    id={item.id} 
                    imageUrl={item.imageUrl} 
                    imageHint={item.imageHint} 
                    selectionMode={selectionMode}
                    isSelected={selectedIds.includes(item.id)}
                    onToggleSelect={toggleItemSelection}
                  />
                ))}
              </AnimatePresence>
            </div>
          </TabsContent>

          <TabsContent value="videos" className="mt-0 outline-none">
            <div className="columns-2 md:columns-3 gap-4">
              <AnimatePresence mode="popLayout">
                {videoMedia.map((item) => (
                  <StatusCard 
                    key={item.id} 
                    id={item.id} 
                    imageUrl={item.imageUrl} 
                    imageHint={item.imageHint} 
                    isVideo
                    selectionMode={selectionMode}
                    isSelected={selectedIds.includes(item.id)}
                    onToggleSelect={toggleItemSelection}
                  />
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
            <h3 className="text-2xl font-bold">Archive Empty</h3>
            <p className="text-muted-foreground text-sm max-w-[240px] mx-auto mt-2">
              Statuses you save from the matrix will appear here for high-fidelity offline viewing.
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
