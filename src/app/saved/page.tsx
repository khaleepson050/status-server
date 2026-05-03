
"use client"

import React from 'react';
import { StatusCard } from '@/components/status/StatusCard';
import { CloudOff, BookmarkCheck } from 'lucide-react';
import { useGallery } from '@/context/GalleryContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function SavedPage() {
  const { savedMedia } = useGallery();

  return (
    <div className="pb-32 px-6 max-w-4xl mx-auto min-h-screen">
      <header className="mb-8 mt-4 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter uppercase">SAVED <span className="text-primary">MEDIA</span></h1>
          <p className="text-muted-foreground text-sm uppercase tracking-widest">Offline Archive</p>
        </div>
        <div className="p-3 glass rounded-2xl text-primary">
          <BookmarkCheck className="w-6 h-6" />
        </div>
      </header>

      {savedMedia.length > 0 ? (
        <div className="columns-2 md:columns-3 gap-4">
          <AnimatePresence mode="popLayout">
            {savedMedia.map((item) => (
              <StatusCard 
                key={item.id} 
                id={item.id} 
                imageUrl={item.imageUrl} 
                imageHint={item.imageHint} 
              />
            ))}
          </AnimatePresence>
        </div>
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
