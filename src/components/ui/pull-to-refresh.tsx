
"use client"

import React, { useState, useEffect } from 'react';
import { motion, useAnimation, PanInfo } from 'framer-motion';
import { RefreshCw } from 'lucide-react';

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
}

export function PullToRefresh({ onRefresh, children }: PullToRefreshProps) {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const controls = useAnimation();
  const PULL_THRESHOLD = 80;

  const handlePan = (_: any, info: PanInfo) => {
    if (isRefreshing) return;
    
    // Only pull if we are at the top of the container
    const scrollY = window.scrollY;
    if (scrollY <= 0 && info.delta.y > 0) {
      const newDistance = Math.min(info.offset.y * 0.4, 150);
      setPullDistance(newDistance);
    } else if (info.offset.y < 0) {
      setPullDistance(0);
    }
  };

  const handlePanEnd = async () => {
    if (pullDistance >= PULL_THRESHOLD && !isRefreshing) {
      setIsRefreshing(true);
      setPullDistance(PULL_THRESHOLD);
      await onRefresh();
      setIsRefreshing(false);
      setPullDistance(0);
    } else {
      setPullDistance(0);
    }
  };

  return (
    <div className="relative">
      <motion.div
        style={{ 
          height: pullDistance,
          opacity: pullDistance / PULL_THRESHOLD,
          marginBottom: pullDistance > 0 ? 10 : 0
        }}
        className="flex items-center justify-center overflow-hidden pointer-events-none sticky top-0 z-20"
      >
        <motion.div
          animate={isRefreshing ? { rotate: 360 } : { rotate: pullDistance * 2 }}
          transition={isRefreshing ? { repeat: Infinity, duration: 1, ease: "linear" } : { type: "spring" }}
          className="p-3 glass rounded-full text-primary shadow-lg border-primary/20"
        >
          <RefreshCw className="w-5 h-5" />
        </motion.div>
      </motion.div>

      <motion.div
        onPan={handlePan}
        onPanEnd={handlePanEnd}
        animate={{ y: pullDistance }}
        transition={{ type: "spring", damping: 20, stiffness: 200 }}
      >
        {children}
      </motion.div>
    </div>
  );
}
