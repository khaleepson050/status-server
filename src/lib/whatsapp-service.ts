"use client"

import { Filesystem, Directory } from '@capacitor/filesystem';
import { StorageService } from './storage-service';
import { Capacitor } from '@capacitor/core';

/**
 * Advanced WhatsApp Status Protocol.
 * Supports multi-path scanning for modern Android partitions and Business variants.
 */
export class WhatsAppService {
  private static WHATSAPP_PATHS = [
    'Android/media/com.whatsapp/WhatsApp/Media/.Statuses',
    'WhatsApp/Media/.Statuses',
    'Android/media/com.whatsapp.w4b/WhatsApp Business/Media/.Statuses',
    'WhatsApp Business/Media/.Statuses'
  ];
  private static VAULT_DIR = 'PreservedStatuses';

  public static async scanStatuses(): Promise<any[]> {
    if (!Capacitor.isNativePlatform()) {
      // Return empty or mock data for web
      return [];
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
            .filter(f => f.name.endsWith('.jpg') || f.name.endsWith('.mp4'))
            .map(f => ({
              id: f.name,
              name: f.name,
              isVideo: f.name.endsWith('.mp4'),
              fullPath: `${path}/${f.name}`,
              imageUrl: `/_capacitor_file_/${path}/${f.name}`, // Capacitor bridge URL
              imageHint: f.name.endsWith('.mp4') ? 'video status' : 'image status'
            }));
            
          discovered = [...discovered, ...filtered];
        } catch (e) {
          // Path likely doesn't exist for this device/variant
        }
      }

      const seen = await StorageService.get('seen_status_index_v3') || [];
      return discovered.filter(f => !seen.includes(f.id));
    } catch (e) {
      console.error('Neural Scan Error:', e);
      return [];
    }
  }

  public static async savePermanently(id: string, sourcePath: string): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true;

    try {
      // Ensure Vault Directory exists
      try {
        await Filesystem.mkdir({
          path: this.VAULT_DIR,
          directory: Directory.Documents,
          recursive: true
        });
      } catch (e) {}

      // Copy file from source to internal vault
      await Filesystem.copy({
        from: sourcePath,
        to: `${this.VAULT_DIR}/${id}`,
        directory: Directory.External,
        toDirectory: Directory.Documents
      });

      // Track that we've seen/saved this
      const seen = await StorageService.get('seen_status_index_v3') || [];
      if (!seen.includes(id)) {
        await StorageService.set('seen_status_index_v3', [...seen, id]);
      }
      return true;
    } catch (e) {
      console.error('Archival Failure:', e);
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
