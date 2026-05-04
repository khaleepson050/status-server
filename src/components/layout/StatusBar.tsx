
"use client"

import { useEffect } from 'react';
import { StatusBar as CapacitorStatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';

/**
 * Headless component that handles native status bar configuration.
 * It ensures the native status bar is transparent and matches the app theme.
 */
export function StatusBar() {
  useEffect(() => {
    const setupStatusBar = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          // Make native status bar transparent and overlay the web view
          await CapacitorStatusBar.setOverlaysWebView({ overlay: true });
          
          // Initial style based on current theme
          const isDark = document.documentElement.classList.contains('dark');
          await CapacitorStatusBar.setStyle({
            style: isDark ? Style.Dark : Style.Light
          });
        } catch (e) {
          console.warn('Native status bar configuration failed:', e);
        }
      }
    };

    setupStatusBar();
    
    // Optional: Listen for theme changes to update status bar style
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class' && Capacitor.isNativePlatform()) {
          const isDark = document.documentElement.classList.contains('dark');
          CapacitorStatusBar.setStyle({
            style: isDark ? Style.Dark : Style.Light
          }).catch(() => {});
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });

    return () => observer.disconnect();
  }, []);

  // Returns null as we no longer want to render a custom HTML status bar overlay
  return null;
}
