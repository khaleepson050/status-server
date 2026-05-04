
"use client"

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Star, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { NativeMarket } from '@capacitor-community/native-market';
import { Capacitor } from '@capacitor/core';
import { analytics } from '@/lib/analytics-service';

export function RateUsDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    if (isOpen) analytics.logReviewAction('prompt_shown');
  }, [isOpen]);

  const handleSubmit = async () => {
    if (rating === 0) return;
    setIsSubmitted(true);
    
    analytics.logReviewAction('completed', rating);

    if (Capacitor.isNativePlatform() && rating >= 4) {
      try {
        await NativeMarket.openStoreListing({ appId: 'com.qhaleelahmad.statusserver' });
      } catch (e) {
        analytics.logReviewAction('failed');
      }
    }

    setTimeout(() => {
      setIsSubmitted(false);
      setRating(0);
      setComment('');
      onClose();
      toast({ title: "Feedback Received", description: "Thank you for supporting Status Server." });
    }, 1500);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xs rounded-[1.5rem] border-none glass-card p-5">
        <AnimatePresence mode="wait">
          {!isSubmitted ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center text-center space-y-4">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <Heart className="w-5 h-5 text-primary fill-primary/20" />
              </div>
              <div className="space-y-1">
                <DialogTitle className="text-sm font-black tracking-tight">Enjoying the app?</DialogTitle>
                <DialogDescription className="text-[9px] text-muted-foreground leading-tight px-2">
                  Your feedback helps us maintain high-fidelity protocols for everyone.
                </DialogDescription>
              </div>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} onClick={() => setRating(s)} className="active:scale-90 transition-transform">
                    <Star className={cn("w-6 h-6", rating >= s ? "text-primary fill-primary" : "text-muted/30")} />
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <div className="w-full space-y-2">
                  <Textarea 
                    placeholder="Tell us what you like..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="min-h-[50px] text-[10px] bg-black/5 border-none rounded-xl focus:ring-primary/20"
                  />
                </div>
              )}
              <div className="w-full pt-1">
                <Button onClick={handleSubmit} className="w-full h-9 rounded-xl font-bold bg-primary text-primary-foreground text-[9px]">Submit Feedback</Button>
                <Button variant="ghost" onClick={onClose} className="w-full mt-0.5 text-[7px] font-bold tracking-widest text-muted-foreground uppercase h-7">Later</Button>
              </div>
            </motion.div>
          ) : (
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center text-center py-4 space-y-2">
              <Star className="w-10 h-10 text-primary fill-primary" />
              <h3 className="text-xs font-bold">Protocol Successful</h3>
              <p className="text-[8px] text-muted-foreground">Thank you for your support.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
