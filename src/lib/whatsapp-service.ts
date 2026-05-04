"use client"

import { Filesystem, Directory } from '@capacitor/filesystem';
import { StorageService } from './storage-service';
import { Capacitor } from '@capacitor/core';

/**
 * Optimized WhatsApp Status Service.
 * Handles filesystem operations for scanning and preserving media.
 */
export class WhatsAppService {
  private static WHATSAPP_PATHS = [
    'Android/media/com.whatsapp/WhatsApp/Media/.Statuses',
    'WhatsApp/Media/.Statuses'
  ];
  private static APP_FOLDER = 'StatusArchive';

  public static async scanStatuses(): Promise<any[]> {
    if (!Capacitor.isNativePlatform()) return [];

    try {
      const perms = await Filesystem.requestPermissions();
      if (perms.publicStorage !== 'granted') return [];

      let allFiles: any[] = [];
      
      for (const path of this.WHATSAPP_PATHS) {
        try {
          const result = await Filesystem.readdir({
            path,
            directory: Directory.External
          });
          allFiles = [...allFiles, ...result.files];
        } catch (e) {
          // Path might not exist on this device version
        }
      }

      const seenStatuses = await StorageService.get('seen_statuses') || [];
      return allFiles
        .filter(f => (f.name.endsWith('.jpg') || f.name.endsWith('.mp4')) && !seenStatuses.includes(f.name))
        .map(f => ({
          id: f.name,
          name: f.name,
          isVideo: f.name.endsWith('.mp4')
        }));
    } catch (e) {
      console.error('Scan protocol failure:', e);
      return [];
    }
  }

  public static async savePermanently(id: string, url: string): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true;

    try {
      await Filesystem.copy({
        from: url,
        to: `${this.APP_FOLDER}/${id}`,
        directory: Directory.Documents,
        toDirectory: Directory.Documents
      });

      const seen = await StorageService.get('seen_statuses') || [];
      if (!seen.includes(id)) {
        await StorageService.set('seen_statuses', [...seen, id]);
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  public static async markAsSeen(ids: string[]): Promise<void> {
    const seen = await StorageService.get('seen_statuses') || [];
    await StorageService.set('seen_statuses', Array.from(new Set([...seen, ...ids])));
  }
}
