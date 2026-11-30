export interface SecureStoreAdapter {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}

export class InMemorySecureStoreAdapter implements SecureStoreAdapter {
  private store = new Map<string, string>();

  public async getItemAsync(key: string): Promise<string | null> {
    return this.store.get(key) ?? null;
  }

  public async setItemAsync(key: string, value: string): Promise<void> {
    this.store.set(key, value);
  }

  public async deleteItemAsync(key: string): Promise<void> {
    this.store.delete(key);
  }

  public clearAll(): void {
    this.store.clear();
  }
}

export class CreciendoSecureKeyValue {
  private adapter: SecureStoreAdapter;
  private namespacePrefix = 'creciendo.secure';

  constructor(adapterOverride?: SecureStoreAdapter) {
    this.adapter = adapterOverride || new InMemorySecureStoreAdapter();
  }

  private buildKey(guardianId: string, key: string): string {
    return `${this.namespacePrefix}.${guardianId}.${key}`;
  }

  public async getItem(guardianId: string, key: string): Promise<string | null> {
    if (!guardianId || !key) return null;
    try {
      const fullKey = this.buildKey(guardianId, key);
      return await this.adapter.getItemAsync(fullKey);
    } catch {
      return null;
    }
  }

  public async setItem(guardianId: string, key: string, value: string): Promise<boolean> {
    if (!guardianId || !key) return false;
    try {
      const fullKey = this.buildKey(guardianId, key);
      await this.adapter.setItemAsync(fullKey, value);
      return true;
    } catch {
      return false;
    }
  }

  public async deleteItem(guardianId: string, key: string): Promise<boolean> {
    if (!guardianId || !key) return false;
    try {
      const fullKey = this.buildKey(guardianId, key);
      await this.adapter.deleteItemAsync(fullKey);
      return true;
    } catch {
      return false;
    }
  }
}

let defaultSecureStoreInstance: CreciendoSecureKeyValue | null = null;

export function getSecureKeyValue(): CreciendoSecureKeyValue {
  if (!defaultSecureStoreInstance) {
    defaultSecureStoreInstance = new CreciendoSecureKeyValue();
  }
  return defaultSecureStoreInstance;
}

export function resetSecureKeyValueInstance(): void {
  defaultSecureStoreInstance = null;
}
