"use client"

import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export interface DiscoveredMedia {
  id: string;
  name: string;
  imageUrl: string;
  nativePath: string;
  type: 'image' | 'video';
  source: 'WhatsApp' | 'Business' | 'GBWhatsApp' | 'Simulator';
}

/**
 * High-performance WhatsApp Status Scanner.
 * Targets standard, business, and GB variants across Android versions.
 */
export class StatusScanner {
  private static PATH_CONFIGS = [
    { path: 'Android/media/com.whatsapp/WhatsApp/Media/.Statuses', source: 'WhatsApp' },
    { path: 'WhatsApp/Media/.Statuses', source: 'WhatsApp' },
    { path: 'Android/media/com.whatsapp.w4b/WhatsApp Business/Media/.Statuses', source: 'Business' },
    { path: 'WhatsApp Business/Media/.Statuses', source: 'Business' },
    { path: 'Android/media/com.gbwhatsapp/GBWhatsApp/Media/.Statuses', source: 'GBWhatsApp' },
    { path: 'GBWhatsApp/Media/.Statuses', source: 'GBWhatsApp' },
  ];

  public static async scan(): Promise<DiscoveredMedia[]> {
    if (!Capacitor.isNativePlatform()) {
      return PlaceHolderImages.map(item => ({
        id: item.id,
        name: item.id,
        imageUrl: item.imageUrl,
        nativePath: '',
        type: item.imageUrl.includes('.mp4') ? 'video' : 'image',
        source: 'Simulator'
      }));
    }

    try {
      const perms = await Filesystem.requestPermissions();
      if (perms.publicStorage !== 'granted') return [];

      let allMedia: DiscoveredMedia[] = [];

      for (const config of this.PATH_CONFIGS) {
        try {
          const result = await Filesystem.readdir({
            path: config.path,
            directory: Directory.External
          });

          const media = result.files
            .filter(f => f.name.endsWith('.jpg') || f.name.endsWith('.mp4') || f.name.endsWith('.png'))
            .map(f => ({
              id: f.name,
              name: f.name,
              imageUrl: Capacitor.convertFileSrc(`${config.path}/${f.name}`),
              nativePath: `${config.path}/${f.name}`,
              type: f.name.endsWith('.mp4') ? 'video' : 'image' as any,
              source: config.source as any
            }));

          allMedia = [...allMedia, ...media];
        } catch (e) {
          // Path not found, continue to next
        }
      }

      // De-duplicate by filename
      return Array.from(new Map(allMedia.map(item => [item.id, item])).values());
    } catch (error) {
      console.error('Scan protocol failure:', error);
      return [];
    }
  }
}
