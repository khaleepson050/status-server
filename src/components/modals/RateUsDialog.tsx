
"use client"

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Star, Heart, Send } from 'lucide-react';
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
    if (rating === 0) {
      toast({ title: "Rating Required", description: "Please select a star rating first.", variant: "destructive" });
      return;
    }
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
      <DialogContent className="sm:max-w-[300px] rounded-[1.8rem] border-none glass-card p-0 overflow-hidden shadow-2xl">
        <AnimatePresence mode="wait">
          {!isSubmitted ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center text-center p-6 space-y-4"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center animate-pulse-glow">
                <Heart className="w-6 h-6 text-primary fill-primary/20" />
              </div>
              
              <div className="space-y-1">
                <DialogTitle className="text-sm font-black tracking-tight">Enjoying Status Server?</DialogTitle>
                <DialogDescription className="text-[9px] text-muted-foreground leading-tight px-4">
                  Your feedback helps us refine our neural archival protocols.
                </DialogDescription>
              </div>

              <div className="flex gap-2 py-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button 
                    key={s} 
                    onClick={() => setRating(s)} 
                    className="active:scale-90 transition-all duration-200"
                  >
                    <Star className={cn(
                      "w-7 h-7 transition-colors", 
                      rating >= s ? "text-primary fill-primary drop-shadow-[0_0_8px_rgba(0,204,82,0.3)]" : "text-gray-200"
                    )} />
                  </button>
                ))}
              </div>

              <div className={cn(
                "w-full transition-all duration-300 overflow-hidden",
                rating > 0 ? "max-h-[120px] opacity-100" : "max-h-0 opacity-0"
              )}>
                <div className="bg-gray-50/50 border border-black/5 rounded-2xl p-2 focus-within:border-primary/30 transition-colors">
                  <Textarea 
                    placeholder="Tell us what you think (optional)..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="min-h-[60px] text-[10px] bg-transparent border-none focus-visible:ring-0 p-1 resize-none font-medium"
                  />
                </div>
              </div>

              <div className="w-full space-y-2 pt-2">
                <Button 
                  onClick={handleSubmit} 
                  className="w-full h-10 rounded-2xl font-black bg-primary text-primary-foreground text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20"
                >
                  <Send className="w-3 h-3 mr-2" />
                  Submit Feedback
                </Button>
                <button 
                  onClick={onClose} 
                  className="w-full text-[8px] font-black tracking-widest text-muted-foreground uppercase h-6 hover:text-foreground transition-colors"
                >
                  Maybe Later
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              className="flex flex-col items-center text-center py-10 px-6 space-y-3"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <Star className="w-8 h-8 text-primary fill-primary" />
              </div>
              <h3 className="text-sm font-black tracking-tight">Protocol Successful</h3>
              <p className="text-[9px] text-muted-foreground font-medium">Thank you for your valuable intelligence.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
