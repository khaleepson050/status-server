
"use client"

import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { PlaceHolderImages } from './placeholder-images';
import { analytics } from './analytics-service';

/**
 * Robust WhatsApp Status Service for Android 10-14+.
 * Handles permissions, scanning, and permanent archival.
 */
export class WhatsAppService {
  private static WHATSAPP_PATHS = [
    // Modern Android (Android 11+)
    'Android/media/com.whatsapp/WhatsApp/Media/.Statuses',
    'Android/media/com.whatsapp.w4b/WhatsApp Business/Media/.Statuses',
    'Android/media/com.gbwhatsapp/GBWhatsApp/Media/.Statuses',
    // Legacy Android
    'WhatsApp/Media/.Statuses',
    'WhatsApp Business/Media/.Statuses',
    'GBWhatsApp/Media/.Statuses'
  ];
  
  private static VAULT_DIR = 'StatusServer_Archive';

  public static async requestStoragePermissions(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true;
    try {
      const status = await Filesystem.requestPermissions();
      return status.publicStorage === 'granted';
    } catch (e) {
      return false;
    }
  }

  public static async scanStatuses(): Promise<any[]> {
    if (!Capacitor.isNativePlatform()) {
      return PlaceHolderImages.map(item => ({
        ...item,
        nativePath: '',
        type: item.imageUrl.includes('.mp4') ? 'video' : 'image',
        source: 'Simulator'
      }));
    }

    const hasPermission = await this.requestStoragePermissions();
    if (!hasPermission) return [];

    let discovered: Map<string, any> = new Map();
    
    for (const basePath of this.WHATSAPP_PATHS) {
      try {
        const result = await Filesystem.readdir({
          path: basePath,
          directory: Directory.External
        });
        
        if (result && result.files) {
          result.files.forEach(f => {
            const fileName = f.name.toLowerCase();
            const isMedia = fileName.endsWith('.jpg') || 
                            fileName.endsWith('.mp4') || 
                            fileName.endsWith('.png') || 
                            fileName.endsWith('.gif') ||
                            fileName.endsWith('.jpeg');

            if (isMedia && !discovered.has(f.name)) {
              const fullPath = `${basePath}/${f.name}`;
              discovered.set(f.name, {
                id: f.name,
                imageUrl: Capacitor.convertFileSrc(fullPath),
                nativePath: fullPath,
                type: fileName.endsWith('.mp4') ? 'video' : 'image',
                imageHint: 'status media',
                source: basePath.toLowerCase().includes('w4b') ? 'Business' : 
                        basePath.toLowerCase().includes('gb') ? 'GB' : 'WhatsApp'
              });
            }
          });
        }
      } catch (e) {}
    }

    return Array.from(discovered.values()).reverse();
  }

  public static async savePermanently(id: string, nativePath: string): Promise<boolean> {
    if (!Capacitor.isNativePlatform() || !nativePath) return true;

    try {
      try {
        await Filesystem.mkdir({
          path: this.VAULT_DIR,
          directory: Directory.Documents,
          recursive: true
        });
      } catch (e) {}

      const targetPath = `${this.VAULT_DIR}/${id}`;

      // Check if already archived
      try {
        await Filesystem.stat({ path: targetPath, directory: Directory.Documents });
        return true; 
      } catch (e) {}

      await Filesystem.copy({
        from: nativePath,
        to: targetPath,
        directory: Directory.External,
        toDirectory: Directory.Documents
      });

      analytics.logUserAction('save_success', { id, type: id.endsWith('.mp4') ? 'video' : 'image' });
      return true;
    } catch (e) {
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

  public static async purgeFromVault(id: string): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true;
    try {
      await Filesystem.deleteFile({
        path: `${this.VAULT_DIR}/${id}`,
        directory: Directory.Documents
      });
      analytics.logUserAction('delete_success', id);
      return true;
    } catch (e) {
      return false;
    }
  }
}
