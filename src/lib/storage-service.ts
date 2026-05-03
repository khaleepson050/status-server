
"use client"

import { Preferences } from '@capacitor/preferences';

/**
 * Professional storage service using Capacitor Preferences.
 * Replaces standard localStorage for better native performance and stability.
 */
export class StorageService {
  public static async set(key: string, value: any): Promise<void> {
    await Preferences.set({
      key,
      value: JSON.stringify(value),
    });
  }

  public static async get(key: string): Promise<any> {
    const { value } = await Preferences.get({ key });
    if (!value) return null;
    try {
      return JSON.parse(value);
    } catch (e) {
      return value;
    }
  }

  public static async remove(key: string): Promise<void> {
    await Preferences.remove({ key });
  }

  public static async clear(): Promise<void> {
    await Preferences.clear();
  }
}
