import { SecureStoreAdapter } from '../platform/secure-key-value';

export interface LargeSessionStorageOptions {
  chunkSize?: number;
  secureStoreAdapter?: SecureStoreAdapter;
}

export class CreciendoLargeSessionStorage {
  private chunkSize: number;
  private memoryStore = new Map<string, string>();
  private secureAdapter?: SecureStoreAdapter;

  constructor(options: LargeSessionStorageOptions = {}) {
    this.chunkSize = options.chunkSize || 1024; // 1KB per chunk limit
    this.secureAdapter = options.secureStoreAdapter;
  }

  public async getItem(key: string): Promise<string | null> {
    if (!key) return null;

    if (this.secureAdapter) {
      try {
        const countStr = await this.secureAdapter.getItemAsync(`${key}_count`);
        if (!countStr) {
          return await this.secureAdapter.getItemAsync(key);
        }

        const count = parseInt(countStr, 10);
        if (isNaN(count) || count <= 0) return null;

        const chunks: string[] = [];
        for (let i = 0; i < count; i++) {
          const chunk = await this.secureAdapter.getItemAsync(`${key}_chunk_${i}`);
          if (chunk === null) return null; // Corrupted / missing chunk
          chunks.push(chunk);
        }
        return chunks.join('');
      } catch {
        return null;
      }
    }

    return this.memoryStore.get(key) ?? null;
  }

  public async setItem(key: string, value: string): Promise<void> {
    if (!key || value === undefined) return;

    if (this.secureAdapter) {
      await this.removeItem(key);

      if (value.length <= this.chunkSize) {
        await this.secureAdapter.setItemAsync(key, value);
        return;
      }

      const chunkCount = Math.ceil(value.length / this.chunkSize);
      await this.secureAdapter.setItemAsync(`${key}_count`, String(chunkCount));

      for (let i = 0; i < chunkCount; i++) {
        const chunk = value.substring(i * this.chunkSize, (i + 1) * this.chunkSize);
        await this.secureAdapter.setItemAsync(`${key}_chunk_${i}`, chunk);
      }
      return;
    }

    this.memoryStore.set(key, value);
  }

  public async removeItem(key: string): Promise<void> {
    if (!key) return;

    if (this.secureAdapter) {
      try {
        const countStr = await this.secureAdapter.getItemAsync(`${key}_count`);
        if (countStr) {
          const count = parseInt(countStr, 10);
          for (let i = 0; i < count; i++) {
            await this.secureAdapter.deleteItemAsync(`${key}_chunk_${i}`);
          }
          await this.secureAdapter.deleteItemAsync(`${key}_count`);
        }
        await this.secureAdapter.deleteItemAsync(key);
      } catch {
        // Safe fail
      }
      return;
    }

    this.memoryStore.delete(key);
  }

  public clearAllMemory(): void {
    this.memoryStore.clear();
  }
}
