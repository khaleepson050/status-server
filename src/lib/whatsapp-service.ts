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

  /**
   * Smart Scan Feature: Automatically checks multiple potential paths for statuses.
   */
  public static async scanStatuses(): Promise<any[]> {
    if (!Capacitor.isNativePlatform()) {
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
              description: `Status from ${path.includes('w4b') ? 'Business' : 'WhatsApp'}`,
              imageUrl: Capacitor.convertFileSrc(`${path}/${f.name}`),
              imageHint: f.name.endsWith('.mp4') ? 'video status' : 'image status'
            }));
            
          discovered = [...discovered, ...filtered];
        } catch (e) {
          // Path likely doesn't exist on this device partition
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
      try {
        await Filesystem.mkdir({
          path: this.VAULT_DIR,
          directory: Directory.Documents,
          recursive: true
        });
      } catch (e) {}

      await Filesystem.copy({
        from: sourcePath,
        to: `${this.VAULT_DIR}/${id}`,
        directory: Directory.External,
        toDirectory: Directory.Documents
      });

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
