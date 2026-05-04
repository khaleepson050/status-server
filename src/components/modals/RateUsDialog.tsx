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
import { Textarea } from '@/components/ui/textarea';
import { Star, Heart, MessageSquareText } from 'lucide-react';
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
  const [comment, setComment] = useState('');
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
    
    // Log detailed feedback to Firebase
    if (Capacitor.isNativePlatform()) {
      await FirebaseAnalytics.logEvent({
        name: 'review_submitted_detailed',
        params: { 
          rating: rating,
          has_comment: comment.length > 0 ? 'yes' : 'no',
          comment_length: comment.length
        }
      });
      
      // Also log the actual comment as a user property or separate event if needed
      // Note: Firebase has limits on param length, so we just track the action mostly
    }
    
    // Logic: If rating is 4 or 5 stars, redirect to Store for public review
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
        setComment('');
        onClose();
      }, 1500);
    }, 800);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xs rounded-[1.5rem] border-none glass-card p-5">
        <AnimatePresence mode="wait">
          {!isSubmitted ? (
            <motion.div
              key="rating-form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center text-center space-y-4"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Heart className="w-6 h-6 text-primary fill-primary/20" />
              </div>
              
              <div className="space-y-1">
                <DialogTitle className="text-base font-black tracking-tight leading-none">Enjoying the app?</DialogTitle>
                <DialogDescription className="text-[9px] text-muted-foreground leading-tight px-2">
                  Your feedback helps us maintain high-fidelity protocols for everyone.
                </DialogDescription>
              </div>

              <div className="flex gap-1">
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
                        "w-6 h-6 transition-colors duration-200",
                        (hoveredRating || rating) >= star 
                          ? "text-primary fill-primary drop-shadow-[0_0_5px_rgba(0,204,82,0.3)]" 
                          : "text-muted/30"
                      )}
                    />
                  </button>
                ))}
              </div>

              {rating > 0 && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="w-full space-y-2"
                >
                  <div className="flex items-center gap-1.5 ml-1 text-primary/60">
                    <MessageSquareText className="w-2.5 h-2.5" />
                    <span className="text-[7px] font-black tracking-widest uppercase">Optional Feedback</span>
                  </div>
                  <Textarea 
                    placeholder="Wane gyara kake so mu yi?..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="min-h-[60px] max-h-[100px] text-[10px] bg-black/5 border-none rounded-xl focus-visible:ring-primary/30"
                  />
                </motion.div>
              )}

              <div className="w-full pt-1">
                <Button 
                  onClick={handleSubmit}
                  className="w-full h-10 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg hover:opacity-90 text-[9px]"
                >
                  Submit feedback
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={onClose}
                  className="w-full mt-0.5 text-[7px] font-bold tracking-widest text-muted-foreground uppercase h-7"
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
              className="flex flex-col items-center text-center py-4 space-y-3"
            >
              <div className="relative">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.2, 1] }}
                  className="w-14 h-14 bg-primary rounded-full flex items-center justify-center text-primary-foreground shadow-xl"
                >
                  <Star className="w-7 h-7 fill-current" />
                </motion.div>
              </div>
              <div className="space-y-0.5">
                <h3 className="text-xs font-bold">Protocol successful!</h3>
                <p className="text-[8px] text-muted-foreground">Thank you for your support.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
