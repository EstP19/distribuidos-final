import { CreciendoQueryCache } from './query-client';

export interface InvalidationEvent {
  resource: string;
  careSpaceId: string;
  childId: string;
  version: number;
  timestamp?: number;
}

export type InvalidationHandler = (event: InvalidationEvent) => void;

export class RealtimeInvalidations {
  private queryCache?: CreciendoQueryCache;
  private recentEvents = new Map<string, number>();
  private handlers = new Set<InvalidationHandler>();
  private dedupWindowMs: number;

  constructor(queryCache?: CreciendoQueryCache, dedupWindowMs = 500) {
    this.queryCache = queryCache;
    this.dedupWindowMs = dedupWindowMs;
  }

  public onInvalidation(handler: InvalidationHandler): () => void {
    this.handlers.add(handler);
    return () => {
      this.handlers.delete(handler);
    };
  }

  public handleInvalidationEvent(event: InvalidationEvent): boolean {
    if (!event || !event.resource || !event.childId) {
      return false;
    }

    const eventKey = `${event.careSpaceId}:${event.childId}:${event.resource}:${event.version}`;
    const now = Date.now();
    const lastSeen = this.recentEvents.get(eventKey);

    // Deduplicate rapid identical events within dedupWindowMs
    if (lastSeen && now - lastSeen < this.dedupWindowMs) {
      return false;
    }

    this.recentEvents.set(eventKey, now);
    this.cleanStaleDeduplicationKeys(now);

    // Invalidate child cache in queryCache
    if (this.queryCache) {
      this.queryCache.clearChildScope(event.childId);
    }

    // Notify registered handlers
    this.handlers.forEach((handler) => {
      try {
        handler(event);
      } catch (err) {
        console.error('[RealtimeInvalidations] Handler error:', err);
      }
    });

    return true;
  }

  private cleanStaleDeduplicationKeys(now: number): void {
    for (const [key, timestamp] of this.recentEvents.entries()) {
      if (now - timestamp > this.dedupWindowMs * 2) {
        this.recentEvents.delete(key);
      }
    }
  }

  public reset(): void {
    this.recentEvents.clear();
  }
}
