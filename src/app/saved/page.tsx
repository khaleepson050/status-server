
"use client"

import React from 'react';
import { StatusCard } from '@/components/status/StatusCard';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { BottomNav } from '@/components/status/BottomNav';
import { CloudOff } from 'lucide-react';

export default function SavedPage() {
  const savedItems = PlaceHolderImages.slice(2, 5);

  return (
    <div className="pb-32 pt-8 px-6 max-w-4xl mx-auto min-h-screen">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tighter">SAVED <span className="text-primary">MEDIA</span></h1>
        <p className="text-muted-foreground">Items available in your gallery</p>
      </header>

      {savedItems.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {savedItems.map((img) => (
            <StatusCard 
              key={img.id} 
              id={img.id} 
              imageUrl={img.imageUrl} 
              imageHint={img.imageHint} 
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="p-6 glass rounded-full text-muted-foreground">
            <CloudOff className="w-12 h-12" />
          </div>
          <div>
            <h3 className="text-xl font-bold">Nothing Saved Yet</h3>
            <p className="text-muted-foreground text-sm max-w-[200px] mx-auto">Statuses you save will appear here for offline viewing.</p>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
