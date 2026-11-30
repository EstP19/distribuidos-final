import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const PREFIX = '@creciendo:';
const memoryStore = new Map<string, string>();

function isStorageAvailable(): boolean {
  if (Platform.OS === 'web' && typeof window === 'undefined') {
    return false;
  }
  return true;
}

export const StorageService = {
  async getItem<T = string>(key: string): Promise<T | null> {
    if (!isStorageAvailable()) {
      const mem = memoryStore.get(key);
      if (!mem) return null;
      try { return JSON.parse(mem) as T; } catch { return mem as unknown as T; }
    }
    try {
      const val = await AsyncStorage.getItem(`${PREFIX}${key}`);
      if (!val) {
        const mem = memoryStore.get(key);
        if (!mem) return null;
        try { return JSON.parse(mem) as T; } catch { return mem as unknown as T; }
      }
      try {
        return JSON.parse(val) as T;
      } catch {
        return val as unknown as T;
      }
    } catch {
      const mem = memoryStore.get(key);
      if (!mem) return null;
      try { return JSON.parse(mem) as T; } catch { return mem as unknown as T; }
    }
  },

  async setItem<T>(key: string, value: T): Promise<boolean> {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    memoryStore.set(key, serialized);
    if (!isStorageAvailable()) return true;
    try {
      await AsyncStorage.setItem(`${PREFIX}${key}`, serialized);
      return true;
    } catch {
      return true;
    }
  },

  async removeItem(key: string): Promise<boolean> {
    memoryStore.delete(key);
    if (!isStorageAvailable()) return true;
    try {
      await AsyncStorage.removeItem(`${PREFIX}${key}`);
      return true;
    } catch {
      return true;
    }
  },

  async clear(isCurrent: () => boolean = () => true): Promise<boolean> {
    if (!isCurrent()) return false;
    memoryStore.clear();
    if (!isStorageAvailable()) return true;
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      if (!isCurrent()) return false;
      const appKeys = allKeys.filter((k) => k.startsWith(PREFIX));
      if (appKeys.length > 0) {
        await AsyncStorage.multiRemove(appKeys);
      }
      return true;
    } catch {
      return true;
    }
  },
};
