"use client"

import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { PlaceHolderImages } from './placeholder-images';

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
  private static VAULT_DIR = 'StatusServer_Vault';

  public static async scanStatuses(): Promise<any[]> {
    // Tabbatar cewa preview yana aiki a browser
    if (!Capacitor.isNativePlatform()) {
      return PlaceHolderImages.map(item => ({
        ...item,
        nativePath: '',
        description: 'Web Preview Simulator',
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
                description: `Discovered in ${path.includes('w4b') ? 'WhatsApp Business' : 'WhatsApp'}`,
                imageUrl: Capacitor.convertFileSrc(fullPath),
                nativePath: fullPath,
                type: f.name.endsWith('.mp4') ? 'video' : 'image',
                imageHint: f.name.endsWith('.mp4') ? 'video status' : 'image status'
              };
            });
            
          discovered = [...discovered, ...filtered];
        } catch (e) {
          // Path likely doesn't exist on this device
        }
      }

      return discovered;
    } catch (e) {
      console.error('Scan Protocol Error:', e);
      return [];
    }
  }

  public static async savePermanently(id: string, nativePath: string): Promise<boolean> {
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
        from: nativePath,
        to: `${this.VAULT_DIR}/${id}`,
        directory: Directory.External,
        toDirectory: Directory.Documents
      });

      return true;
    } catch (e) {
      console.error('Vault Archival Failure:', e);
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
