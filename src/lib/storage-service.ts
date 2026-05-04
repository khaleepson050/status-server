"use client"

import { Preferences } from '@capacitor/preferences';

/**
 * Enhanced Storage Service using Capacitor Preferences.
 * Provides a robust interface for persistent state management with robust error handling.
 */
export class StorageService {
  public static async set(key: string, value: any): Promise<void> {
    try {
      const serializedValue = typeof value === 'string' ? value : JSON.stringify(value);
      await Preferences.set({
        key,
        value: serializedValue,
      });
    } catch (error) {
      console.error(`Storage protocol error [SET] for key ${key}:`, error);
    }
  }

  public static async get(key: string): Promise<any> {
    try {
      const { value } = await Preferences.get({ key });
      if (value === null) return null;
      
      try {
        // Attempt to parse JSON, return raw value if parsing fails (likely a simple string)
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      console.error(`Storage protocol error [GET] for key ${key}:`, error);
      return null;
    }
  }

  public static async remove(key: string): Promise<void> {
    try {
      await Preferences.remove({ key });
    } catch (error) {
      console.error(`Storage protocol error [REMOVE] for key ${key}:`, error);
    }
  }

  public static async clear(): Promise<void> {
    try {
      await Preferences.clear();
    } catch (error) {
      console.error('Storage protocol error [CLEAR]:', error);
    }
  }

  /**
   * Helper to check if a key exists
   */
  public static async exists(key: string): Promise<boolean> {
    const keys = await Preferences.keys();
    return keys.keys.includes(key);
  }
}
