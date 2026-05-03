
"use client"

import { useState, useEffect, useCallback } from 'react';

/**
 * Hook to manage screen wake lock (Preventing screen from sleeping)
 */
export function useWakeLock() {
  const [isActive, setIsActive] = useState(false);
  const [sentinel, setSentinel] = useState<any>(null);

  const requestWakeLock = useCallback(async () => {
    if ('wakeLock' in navigator) {
      try {
        const lock = await (navigator as any).wakeLock.request('screen');
        setSentinel(lock);
        setIsActive(true);
        
        lock.addEventListener('release', () => {
          setIsActive(false);
          setSentinel(null);
        });
        
        console.log('Wake lock acquired: Screen will stay on.');
      } catch (err: any) {
        console.error(`${err.name}, ${err.message}`);
      }
    }
  }, []);

  const releaseWakeLock = useCallback(() => {
    if (sentinel) {
      sentinel.release();
      setSentinel(null);
      setIsActive(false);
      console.log('Wake lock released: Screen can now sleep.');
    }
  }, [sentinel]);

  // Handle visibility changes (Re-acquire if needed)
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (sentinel !== null && document.visibilityState === 'visible') {
        await requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [sentinel, requestWakeLock]);

  return { isActive, requestWakeLock, releaseWakeLock };
}
