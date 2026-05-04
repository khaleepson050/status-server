
"use client"

import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Star, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { NativeMarket } from '@capacitor-community/native-market';
import { Capacitor } from '@capacitor/core';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';

interface RateUsDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RateUsDialog({ isOpen, onClose }: RateUsDialogProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && Capacitor.isNativePlatform()) {
      FirebaseAnalytics.logEvent({ name: 'review_dialog_shown' });
    }
  }, [isOpen]);

  const handleRating = (value: number) => {
    setRating(value);
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      toast({
        title: "Selection required",
        description: "Please select a star rating before submitting.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitted(true);
    
    if (Capacitor.isNativePlatform()) {
      await FirebaseAnalytics.logEvent({
        name: 'review_submitted',
        params: { rating: rating }
      });
    }
    
    // Logic to open market if rating is high (4 or 5 stars)
    if (rating >= 4 && Capacitor.isNativePlatform()) {
      try {
        await FirebaseAnalytics.logEvent({ name: 'store_redirect_triggered' });
        await NativeMarket.openStoreListing({
          appId: 'com.statussrv.app' 
        });
      } catch (e) {
        console.warn('Could not open store listing', e);
      }
    }

    setTimeout(() => {
      toast({
        title: "Feedback received",
        description: "Thank you for rating Status Server!",
      });
      setTimeout(() => {
        setIsSubmitted(false);
        setRating(0);
        onClose();
      }, 1500);
    }, 800);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-[2.5rem] border-none glass-card p-8">
        <AnimatePresence mode="wait">
          {!isSubmitted ? (
            <motion.div
              key="rating-form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center text-center space-y-6"
            >
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                <Heart className="w-10 h-10 text-primary fill-primary/20" />
              </div>
              
              <div className="space-y-2">
                <DialogTitle className="text-2xl font-black tracking-tight">Enjoying the app?</DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground">
                  Your feedback helps us maintain high-fidelity protocols for everyone.
                </DialogDescription>
              </div>

              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    onClick={() => handleRating(star)}
                    className="focus:outline-none transition-transform active:scale-90"
                  >
                    <Star
                      className={cn(
                        "w-10 h-10 transition-colors duration-200",
                        (hoveredRating || rating) >= star 
                          ? "text-primary fill-primary drop-shadow-[0_0_8px_rgba(0,204,82,0.3)]" 
                          : "text-muted/30"
                      )}
                    />
                  </button>
                ))}
              </div>

              <div className="w-full pt-4">
                <Button 
                  onClick={handleSubmit}
                  className="w-full h-14 rounded-2xl font-bold bg-primary text-primary-foreground shadow-lg hover:opacity-90"
                >
                  Submit feedback
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={onClose}
                  className="w-full mt-2 text-[10px] font-bold tracking-widest text-muted-foreground uppercase"
                >
                  Maybe later
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="success-message"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center text-center py-10 space-y-4"
            >
              <div className="relative">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.2, 1] }}
                  className="w-24 h-24 bg-primary rounded-full flex items-center justify-center text-primary-foreground shadow-xl"
                >
                  <Star className="w-12 h-12 fill-current" />
                </motion.div>
                <motion.div
                  animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="absolute inset-0 bg-primary rounded-full -z-10"
                />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold">Protocol successful!</h3>
                <p className="text-xs text-muted-foreground">Thank you for your support.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
