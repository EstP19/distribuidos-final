import { CreciendoApiError } from './api-errors';
import { isChildQueryKey } from './query-keys';

export interface QueryPolicyConfig {
  staleTimeMs?: number;
  gcTimeMs?: number;
  maxRetries?: number;
}

export class CreciendoQueryCache {
  private cache = new Map<string, { data: unknown; timestamp: number; key: readonly unknown[] }>();
  private staleTimeMs: number;
  private gcTimeMs: number;
  private maxRetries: number;

  constructor(config: QueryPolicyConfig = {}) {
    this.staleTimeMs = config.staleTimeMs ?? 5 * 60 * 1000; // 5 mins
    this.gcTimeMs = config.gcTimeMs ?? 15 * 60 * 1000; // 15 mins
    this.maxRetries = config.maxRetries ?? 2;
  }

  public setQueryData(key: readonly unknown[], data: unknown): void {
    const serializedKey = JSON.stringify(key);
    this.cache.set(serializedKey, {
      data,
      timestamp: Date.now(),
      key,
    });
  }

  public getQueryData<T>(key: readonly unknown[]): T | undefined {
    const serializedKey = JSON.stringify(key);
    const entry = this.cache.get(serializedKey);
    if (!entry) return undefined;

    // Check if entry exceeds garbage collection time
    if (Date.now() - entry.timestamp > this.gcTimeMs) {
      this.cache.delete(serializedKey);
      return undefined;
    }

    return entry.data as T;
  }

  public isStale(key: readonly unknown[]): boolean {
    const serializedKey = JSON.stringify(key);
    const entry = this.cache.get(serializedKey);
    if (!entry) return true;

    return Date.now() - entry.timestamp > this.staleTimeMs;
  }

  public shouldRetry(error: unknown, attemptCount: number): boolean {
    if (attemptCount >= this.maxRetries) return false;

    if (error instanceof CreciendoApiError) {
      // Do not retry authorization, forbidden, or child scope mismatch errors
      if (
        error.code === 'UNAUTHORIZED' ||
        error.code === 'FORBIDDEN' ||
        error.code === 'CHILD_SCOPE_MISMATCH' ||
        error.code === 'CARE_SPACE_REVOKED'
      ) {
        return false;
      }
    }

    return true;
  }

  public clearChildScope(childId: string): void {
    const childTag = `child:${childId}`;
    for (const [serializedKey, entry] of this.cache.entries()) {
      if (isChildQueryKey(entry.key) && serializedKey.includes(childTag)) {
        this.cache.delete(serializedKey);
      }
    }
  }

  public clearAll(): void {
    this.cache.clear();
  }

  public size(): number {
    return this.cache.size;
  }
}
