
"use client"

import { Filesystem, Directory } from '@capacitor/filesystem';
import { StorageService } from './storage-service';
import { Capacitor } from '@capacitor/core';

/**
 * Service to handle WhatsApp status scanning and processing.
 * - Scans typical WhatsApp status directories.
 * - Filters for images and videos.
 * - Saves to permanent storage.
 */
export class WhatsAppService {
  private static WHATSAPP_PATH = 'Android/media/com.whatsapp/WhatsApp/Media/.Statuses';
  private static APP_STORAGE_FOLDER = 'Status Downloader';

  /**
   * Scans the WhatsApp status directory and processes new items.
   */
  public static async scanStatuses(): Promise<any[]> {
    if (!Capacitor.isNativePlatform()) {
      console.log('Scanning simulation: Environment is not native.');
      return [];
    }

    try {
      // 1. Ensure permissions
      const perms = await Filesystem.requestPermissions();
      if (perms.publicStorage !== 'granted') {
        throw new Error('Storage permission not granted');
      }

      // 2. Ensure permanent directory exists
      try {
        await Filesystem.mkdir({
          path: this.APP_STORAGE_FOLDER,
          directory: Directory.Documents,
          recursive: true
        });
      } catch (e) {
        // Directory likely already exists
      }

      // 3. Read the WhatsApp statuses directory
      // Note: In real Android, accessing this requires specific SAF permissions on Android 11+
      // This is the implementation logic for the scanner
      const result = await Filesystem.readdir({
        path: this.WHATSAPP_PATH,
        directory: Directory.External
      });

      const processedItems = [];
      const seenStatuses = await StorageService.get('seen_statuses') || [];

      for (const file of result.files) {
        const isMedia = file.name.endsWith('.jpg') || file.name.endsWith('.mp4') || file.name.endsWith('.webp');
        
        if (isMedia && !seenStatuses.includes(file.name)) {
          // Process new media
          processedItems.push({
            id: file.name,
            name: file.name,
            path: `${this.WHATSAPP_PATH}/${file.name}`,
            isVideo: file.name.endsWith('.mp4')
          });
        }
      }

      return processedItems;
    } catch (e) {
      console.error('Scan failed:', e);
      return [];
    }
  }

  /**
   * Saves a status permanently to the app folder.
   */
  public static async savePermanently(fileName: string, sourcePath: string): Promise<boolean> {
    try {
      await Filesystem.copy({
        from: sourcePath,
        to: `${this.APP_STORAGE_FOLDER}/${fileName}`,
        directory: Directory.Documents,
        toDirectory: Directory.Documents
      });

      // Update seen statuses
      const seen = await StorageService.get('seen_statuses') || [];
      if (!seen.includes(fileName)) {
        await StorageService.set('seen_statuses', [...seen, fileName]);
      }

      return true;
    } catch (e) {
      console.error('Save permanent failed:', e);
      return false;
    }
  }

  /**
   * Marks a batch of statuses as seen.
   */
  public static async markAsSeen(ids: string[]): Promise<void> {
    const seen = await StorageService.get('seen_statuses') || [];
    const updated = Array.from(new Set([...seen, ...ids]));
    await StorageService.set('seen_statuses', updated);
  }
}
