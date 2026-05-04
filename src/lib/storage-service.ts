"use client"

import { Preferences } from '@capacitor/preferences';

/**
 * Enhanced Storage Service using Capacitor Preferences.
 * Provides a robust interface for persistent state management.
 */
export class StorageService {
  public static async set(key: string, value: any): Promise<void> {
    try {
      await Preferences.set({
        key,
        value: typeof value === 'string' ? value : JSON.stringify(value),
      });
    } catch (error) {
      console.error(`Storage set error for key ${key}:`, error);
    }
  }

  public static async get(key: string): Promise<any> {
    try {
      const { value } = await Preferences.get({ key });
      if (value === null) return null;
      
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      console.error(`Storage get error for key ${key}:`, error);
      return null;
    }
  }

  public static async remove(key: string): Promise<void> {
    try {
      await Preferences.remove({ key });
    } catch (error) {
      console.error(`Storage remove error for key ${key}:`, error);
    }
  }

  public static async clear(): Promise<void> {
    try {
      await Preferences.clear();
    } catch (error) {
      console.error('Storage clear error:', error);
    }
  }
}
