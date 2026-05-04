"use client"

import { Filesystem, Directory, PermissionStatus } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { PlaceHolderImages } from './placeholder-images';
import { analytics } from './analytics-service';

/**
 * Enhanced WhatsApp Status Service.
 * Implements safe scanning, path validation, and reliable archiving for Android 10-14+.
 */
export class WhatsAppService {
  private static WHATSAPP_PATHS = [
    // Standard WhatsApp (New Android Media Path)
    'Android/media/com.whatsapp/WhatsApp/Media/.Statuses',
    // Standard WhatsApp (Legacy Path)
    'WhatsApp/Media/.Statuses',
    // WhatsApp Business (New Path)
    'Android/media/com.whatsapp.w4b/WhatsApp Business/Media/.Statuses',
    // WhatsApp Business (Legacy Path)
    'WhatsApp Business/Media/.Statuses',
    // GB WhatsApp
    'Android/media/com.gbwhatsapp/GBWhatsApp/Media/.Statuses',
    'GBWhatsApp/Media/.Statuses',
    // FM WhatsApp & Others
    'Android/media/com.fmwhatsapp/FMWhatsApp/Media/.Statuses',
    'Android/media/com.yowhatsapp/YoWhatsApp/Media/.Statuses'
  ];
  
  private static VAULT_DIR = 'StatusServer_Archive';

  /**
   * Requests necessary storage permissions based on Android version.
   */
  public static async requestStoragePermissions(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return true;
    
    try {
      const status = await Filesystem.requestPermissions();
      return status.publicStorage === 'granted';
    } catch (e) {
      console.error('Permission Request Failed:', e);
      return false;
    }
  }

  /**
   * Scans filesystem for WhatsApp statuses across all variants.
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
                name: f.name,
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
      } catch (e) {
        // Silence errors for paths that don't exist
      }
    }

    // Sort by name (usually implies date for WhatsApp files)
    return Array.from(discovered.values()).reverse();
  }

  /**
   * Permanently archives a temporary status file to app storage.
   */
  public static async savePermanently(id: string, nativePath: string): Promise<boolean> {
    if (!Capacitor.isNativePlatform() || !nativePath) return true;

    try {
      // Ensure Vault Directory Exists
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
        await Filesystem.stat({
          path: targetPath,
          directory: Directory.Documents
        });
        return true; 
      } catch (e) {}

      // Copy from temporary status folder to permanent app vault
      await Filesystem.copy({
        from: nativePath,
        to: targetPath,
        directory: Directory.External,
        toDirectory: Directory.Documents
      });

      analytics.logUserAction('save_success', { id, type: id.endsWith('.mp4') ? 'video' : 'image' });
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
      analytics.logUserAction('delete_success', id);
      return true;
    } catch (e) {
      return false;
    }
  }
}