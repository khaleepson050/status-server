
"use client"

import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { PlaceHolderImages } from './placeholder-images';
import { analytics } from './analytics-service';

/**
 * Robust WhatsApp Status Service.
 * Handles permissions, multiple storage paths, and safe file operations.
 */
export class WhatsAppService {
  private static WHATSAPP_PATHS = [
    'Android/media/com.whatsapp/WhatsApp/Media/.Statuses',
    'WhatsApp/Media/.Statuses',
    'Android/media/com.whatsapp.w4b/WhatsApp Business/Media/.Statuses',
    'WhatsApp Business/Media/.Statuses',
    'Android/media/com.gbwhatsapp/GBWhatsApp/Media/.Statuses'
  ];
  private static VAULT_DIR = 'StatusServer_Archive';

  public static async scanStatuses(): Promise<any[]> {
    if (!Capacitor.isNativePlatform()) {
      return PlaceHolderImages.map(item => ({
        ...item,
        nativePath: '',
        type: item.imageUrl.includes('.mp4') ? 'video' : 'image'
      }));
    }

    try {
      const perms = await Filesystem.requestPermissions();
      if (perms.publicStorage !== 'granted') return [];

      let discovered: any[] = [];
      
      for (const path of this.WHATSAPP_PATHS) {
        try {
          const result = await Filesystem.readdir({
            path,
            directory: Directory.External
          });
          
          const filtered = result.files
            .filter(f => f.name.endsWith('.jpg') || f.name.endsWith('.mp4') || f.name.endsWith('.png'))
            .map(f => {
              const fullPath = `${path}/${f.name}`;
              return {
                id: f.name,
                name: f.name,
                imageUrl: Capacitor.convertFileSrc(fullPath),
                nativePath: fullPath,
                type: f.name.endsWith('.mp4') ? 'video' : 'image',
                imageHint: 'status media'
              };
            });
            
          discovered = [...discovered, ...filtered];
        } catch (e) {
          // Path likely doesn't exist, skip safely
        }
      }

      // Deduplicate by name
      return Array.from(new Map(discovered.map(item => [item.id, item])).values());
    } catch (e) {
      console.error('WhatsAppService: Scan failure', e);
      return [];
    }
  }

  public static async savePermanently(id: string, nativePath: string): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true;

    try {
      // Ensure directory exists
      try {
        await Filesystem.mkdir({
          path: this.VAULT_DIR,
          directory: Directory.Documents,
          recursive: true
        });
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
      console.error('WhatsAppService: Copy failure', e);
      return false;
    }
  }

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
}
