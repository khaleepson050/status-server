"use client"

import { useEffect } from 'react';
import { StatusBar as CapacitorStatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';

/**
 * Headless component that handles native status bar configuration.
 * Sets the status bar to transparent with dark icons (Light style).
 */
export function StatusBar() {
  useEffect(() => {
    const setupStatusBar = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          // Make native status bar transparent
          await CapacitorStatusBar.setOverlaysWebView({ overlay: true });
          
          // Force Light style (Dark icons) for the transparent status bar
          await CapacitorStatusBar.setStyle({
            style: Style.Light
          });
          
          // Optional: Set background color to transparent explicitly if overlay isn't enough
          await CapacitorStatusBar.setBackgroundColor({ color: '#00000000' });
        } catch (e) {
          console.warn('Native status bar configuration failed:', e);
        }
      }
    };

    setupStatusBar();
  }, []);

  return null;
}