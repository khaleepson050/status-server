
"use client"

import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { PlaceHolderImages } from './placeholder-images';
import { analytics } from './analytics-service';

/**
 * Enhanced WhatsApp Status Service.
 * Implements safe scanning, path validation, and reliable archiving.
 */
export class WhatsAppService {
  private static WHATSAPP_PATHS = [
    'Android/media/com.whatsapp/WhatsApp/Media/.Statuses',
    'WhatsApp/Media/.Statuses',
    'Android/media/com.whatsapp.w4b/WhatsApp Business/Media/.Statuses',
    'WhatsApp Business/Media/.Statuses',
    'Android/media/com.gbwhatsapp/GBWhatsApp/Media/.Statuses',
    'Android/media/com.whatsapp/WhatsApp/Media/.Statuses',
    'Android/media/com.whatsapp.w4b/WhatsApp Business/Media/.Statuses'
  ];
  
  private static VAULT_DIR = 'StatusServer_Archive';

  /**
   * Scans filesystem for WhatsApp statuses across all variants.
   * Offline-ready and safe for simulator.
   */
  public static async scanStatuses(): Promise<any[]> {
    if (!Capacitor.isNativePlatform()) {
      return PlaceHolderImages.map(item => ({
        ...item,
        nativePath: '',
        type: item.imageUrl.includes('.mp4') ? 'video' : 'image',
        source: 'Simulator'
      }));
    }

    try {
      const perms = await Filesystem.requestPermissions();
      if (perms.publicStorage !== 'granted') return [];

      let discovered: Map<string, any> = new Map();
      
      for (const basePath of this.WHATSAPP_PATHS) {
        try {
          const result = await Filesystem.readdir({
            path: basePath,
            directory: Directory.External
          });
          
          result.files.forEach(f => {
            const isMedia = f.name.endsWith('.jpg') || f.name.endsWith('.mp4') || f.name.endsWith('.png') || f.name.endsWith('.gif');
            if (isMedia && !discovered.has(f.name)) {
              const fullPath = `${basePath}/${f.name}`;
              discovered.set(f.name, {
                id: f.name,
                name: f.name,
                imageUrl: Capacitor.convertFileSrc(fullPath),
                nativePath: fullPath,
                type: f.name.endsWith('.mp4') ? 'video' : 'image',
                imageHint: 'status media',
                source: basePath.includes('w4b') ? 'Business' : basePath.includes('gb') ? 'GB' : 'WhatsApp'
              });
            }
          });
        } catch (e) {
          // Path likely doesn't exist on this device variant
        }
      }

      return Array.from(discovered.values());
    } catch (e) {
      console.error('WhatsAppService: Fatal scan error', e);
      return [];
    }
  }

  /**
   * Permanently archives a temporary status file to app storage.
   */
  public static async savePermanently(id: string, nativePath: string): Promise<boolean> {
    if (!Capacitor.isNativePlatform() || !nativePath) return true;

    try {
      // Create Vault if missing
      try {
        await Filesystem.mkdir({
          path: this.VAULT_DIR,
          directory: Directory.Documents,
          recursive: true
        });
      } catch (e) {}

      // Check if already exists to prevent redundant IO
      try {
        const check = await Filesystem.stat({
          path: `${this.VAULT_DIR}/${id}`,
          directory: Directory.Documents
        });
        if (check) return true; 
      } catch (e) {}

      await Filesystem.copy({
        from: nativePath,
        to: `${this.VAULT_DIR}/${id}`,
        directory: Directory.External,
        toDirectory: Directory.Documents
      });

      analytics.logUserAction('save_success', id);
      return true;
    } catch (e) {
      console.error('WhatsAppService: Save failure', e);
      return false;
    }
  }

  /**
   * Returns a Capacitor-safe URI for an archived media file.
   */
  public static async getSavedMediaPath(id: string): Promise<string> {
    if (!Capacitor.isNativePlatform()) return '';
    try {
      const result = await Filesystem.getUri({
        path: `${this.VAULT_DIR}/${id}`,
        directory: Directory.Documents
      });
      return Capacitor.convertFileSrc(result.uri);
    } catch (e) {
      return '';
    }
  }

  /**
   * Deletes a file from the vault permanently.
   */
  public static async purgeFromVault(id: string): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true;
    try {
      await Filesystem.deleteFile({
        path: `${this.VAULT_DIR}/${id}`,
        directory: Directory.Documents
      });
      return true;
    } catch (e) {
      return false;
    }
  }
}
