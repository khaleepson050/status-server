"use client"

import { Filesystem, Directory } from '@capacitor/filesystem';
import { StorageService } from './storage-service';
import { Capacitor } from '@capacitor/core';

/**
 * Optimized WhatsApp Status Service.
 * Handles filesystem operations for scanning and preserving media across different Android versions.
 */
export class WhatsAppService {
  private static WHATSAPP_PATHS = [
    'Android/media/com.whatsapp/WhatsApp/Media/.Statuses',
    'WhatsApp/Media/.Statuses',
    'Android/media/com.whatsapp.w4b/WhatsApp Business/Media/.Statuses',
    'WhatsApp Business/Media/.Statuses'
  ];
  private static ARCHIVE_FOLDER = 'StatusArchive';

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
          // Map files with their full path for easier copying later
          const mappedFiles = result.files.map(f => ({
            ...f,
            fullSourcePath: `${path}/${f.name}`
          }));
          allFiles = [...allFiles, ...mappedFiles];
        } catch (e) {
          // Path might not exist on this specific device or WhatsApp version
        }
      }

      const seenStatuses = await StorageService.get('seen_statuses_archive') || [];
      return allFiles
        .filter(f => (f.name.endsWith('.jpg') || f.name.endsWith('.mp4')) && !seenStatuses.includes(f.name))
        .map(f => ({
          id: f.name,
          name: f.name,
          isVideo: f.name.endsWith('.mp4'),
          sourcePath: f.fullSourcePath
        }));
    } catch (e) {
      console.error('Scan protocol failure:', e);
      return [];
    }
  }

  public static async savePermanently(id: string, sourcePath: string): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true;

    try {
      // Ensure the archive directory exists
      try {
        await Filesystem.mkdir({
          path: this.ARCHIVE_FOLDER,
          directory: Directory.Documents,
          recursive: true
        });
      } catch (e) {}

      await Filesystem.copy({
        from: sourcePath,
        to: `${this.ARCHIVE_FOLDER}/${id}`,
        directory: Directory.External,
        toDirectory: Directory.Documents
      });

      const seen = await StorageService.get('seen_statuses_archive') || [];
      if (!seen.includes(id)) {
        await StorageService.set('seen_statuses_archive', [...seen, id]);
      }
      return true;
    } catch (e) {
      console.error('Save operation failed:', e);
      return false;
    }
  }

  public static async markAsSeen(ids: string[]): Promise<void> {
    const seen = await StorageService.get('seen_statuses_archive') || [];
    await StorageService.set('seen_statuses_archive', Array.from(new Set([...seen, ...ids])));
  }
}
