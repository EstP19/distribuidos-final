import type { ActiveChildScope } from './active-child-state';

export const INVALIDATION_CONTRACT_VERSION = 'creciendo.realtime-invalidation.v1';
export const PRIVATE_TOPIC_PREFIX = 'private-creciendo-v1';

export const DASHBOARD_RESOURCE_KINDS = [
  'child',
  'dashboard',
  'growth',
  'immunization',
  'medication',
  'development',
  'document',
  'conversation',
  'nutrition',
  'settings',
] as const;

export type DashboardResourceKind = (typeof DASHBOARD_RESOURCE_KINDS)[number];
export type DashboardResource = DashboardResourceKind;
export type RefetchReason = 'resource-version' | 'sequence-gap' | 'reconnect' | 'foreground';
export type DashboardRefetchErrorCode = 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND' | 'NETWORK_ERROR' | 'SERVICE_UNAVAILABLE' | 'CANCELLED' | 'STALE';

export interface DashboardInvalidationEvent {
  readonly contractVersion: typeof INVALIDATION_CONTRACT_VERSION;
  readonly resourceKind: DashboardResourceKind;
  readonly resourceId: string;
  readonly resourceVersion: number;
  readonly sequence: number;
  readonly sourceEventId: string;
}

export interface DashboardInvalidationSubscription {
  readonly scope: Readonly<ActiveChildScope>;
  readonly scopeVersion: string;
  readonly topic: string;
}

export interface DashboardInvalidationChannel {
  subscribe(
    subscription: DashboardInvalidationSubscription,
    onEvent: (event: unknown) => void,
  ): () => void;
}

export interface DashboardRefetchRequest {
  readonly scope: Readonly<ActiveChildScope>;
  readonly scopeVersion: string;
  readonly resourceKind: DashboardResourceKind;
  readonly resourceId: string;
  readonly reason: RefetchReason;
  readonly signal: AbortSignal;
}

export type DashboardRefetchResult =
  | Readonly<{ status: 'success' }>
  | Readonly<{ status: 'error'; code: DashboardRefetchErrorCode }>;

export interface DashboardInvalidationsConfig {
  readonly activeScope: Readonly<ActiveChildScope>;
  readonly scopeVersion: string;
  readonly channel: DashboardInvalidationChannel;
  readonly onRefetchRequired: (request: DashboardRefetchRequest) => void | DashboardRefetchResult | Promise<void | DashboardRefetchResult>;
  readonly onScopeInvalid?: (code: 'UNAUTHORIZED' | 'FORBIDDEN') => void;
  readonly onResourceUnavailable?: (request: DashboardRefetchRequest) => void;
}

export type InvalidationResult =
  | Readonly<{ status: 'accepted'; resourceKind: DashboardResourceKind; resourceId: string }>
  | Readonly<{ status: 'ignored'; reason: 'no-active-scope' }>
  | Readonly<{ status: 'invalid'; reason: 'malformed-event' }>
  | Readonly<{ status: 'stale'; reason: 'duplicate-or-old' }>;

type ResourceKey = `${DashboardResourceKind}:${string}`;
type PendingRefetch = { controller: AbortController; request: DashboardRefetchRequest };

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const CONTROL_PATTERN = /[\u0000-\u001f\u007f\p{Cf}\p{Cs}]/u;

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeText(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength && !CONTROL_PATTERN.test(value);
}

function exactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean {
  const actual = Object.keys(value).sort();
  const keys = [...expected].sort();
  return actual.length === keys.length && actual.every((key, index) => key === keys[index]);
}

function positiveSafeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function parseSignal(value: unknown): DashboardInvalidationEvent | null {
  const expected = ['contractVersion', 'resourceKind', 'resourceId', 'resourceVersion', 'sequence', 'sourceEventId'] as const;
  if (!record(value) || !exactKeys(value, expected)) return null;
  if (value.contractVersion !== INVALIDATION_CONTRACT_VERSION) return null;
  if (!DASHBOARD_RESOURCE_KINDS.includes(value.resourceKind as DashboardResourceKind)) return null;
  if (!UUID_PATTERN.test(String(value.resourceId)) || !UUID_PATTERN.test(String(value.sourceEventId))) return null;
  if (!positiveSafeInteger(value.resourceVersion) || !positiveSafeInteger(value.sequence)) return null;

  return Object.freeze({
    contractVersion: INVALIDATION_CONTRACT_VERSION,
    resourceKind: value.resourceKind as DashboardResourceKind,
    resourceId: value.resourceId as string,
    resourceVersion: value.resourceVersion as number,
    sequence: value.sequence as number,
    sourceEventId: value.sourceEventId as string,
  });
}

function validScope(scope: Readonly<ActiveChildScope>): boolean {
  return Boolean(
    scope &&
      UUID_PATTERN.test(scope.guardianId) &&
      UUID_PATTERN.test(scope.careSpaceId) &&
      UUID_PATTERN.test(scope.childId),
  );
}

function resourceKey(resourceKind: DashboardResourceKind, resourceId: string): ResourceKey {
  return `${resourceKind}:${resourceId}`;
}

function isRefetchError(value: unknown): value is Readonly<{ status: 'error'; code: DashboardRefetchErrorCode }> {
  return record(value) && value.status === 'error' && typeof value.code === 'string' && [
    'UNAUTHORIZED', 'FORBIDDEN', 'NOT_FOUND', 'NETWORK_ERROR', 'SERVICE_UNAVAILABLE', 'CANCELLED', 'STALE',
  ].includes(value.code);
}

export function derivePrivateTopic(scope: Readonly<ActiveChildScope>): string {
  if (!validScope(scope)) throw new Error('Cannot derive a private topic from an invalid child scope.');
  return `${PRIVATE_TOPIC_PREFIX}:${scope.careSpaceId}:${scope.childId}`;
}

export class DashboardInvalidations {
  private unsubscribeChannel: (() => void) | null = null;
  private activeScope: Readonly<ActiveChildScope> | null = null;
  private scopeVersion: string | null = null;
  private onRefetchRequired: DashboardInvalidationsConfig['onRefetchRequired'] | null = null;
  private onScopeInvalid: DashboardInvalidationsConfig['onScopeInvalid'] | null = null;
  private onResourceUnavailable: DashboardInvalidationsConfig['onResourceUnavailable'] | null = null;
  private readonly highestSequence = new Map<string, number>();
  private readonly highestResourceVersions = new Map<ResourceKey, number>();
  private readonly staleResources = new Set<ResourceKey>();
  private readonly pendingRefetches = new Map<ResourceKey, PendingRefetch>();
  private readonly registeredResources = new Set<ResourceKey>();

  public subscribe(config: DashboardInvalidationsConfig): void {
    if (!validScope(config.activeScope) || !safeText(config.scopeVersion, 128)) {
      throw new Error('Dashboard invalidations require a valid authorized child scope.');
    }

    this.unsubscribe();
    const activeScope = Object.freeze({ ...config.activeScope });
    this.activeScope = activeScope;
    this.scopeVersion = config.scopeVersion;
    this.onRefetchRequired = config.onRefetchRequired;
    this.onScopeInvalid = config.onScopeInvalid;
    this.onResourceUnavailable = config.onResourceUnavailable;
    this.unsubscribeChannel = config.channel.subscribe(
      Object.freeze({ scope: activeScope, scopeVersion: config.scopeVersion, topic: derivePrivateTopic(activeScope) }),
      (rawEvent) => { void this.handleEvent(rawEvent); },
    );
  }

  public async handleEvent(rawEvent: unknown): Promise<InvalidationResult> {
    if (!this.activeScope || !this.scopeVersion) return { status: 'ignored', reason: 'no-active-scope' };
    const signal = parseSignal(rawEvent);
    if (!signal) return { status: 'invalid', reason: 'malformed-event' };

    const previousSequence = this.highestSequence.get(this.scopeVersion) ?? 0;
    const key = resourceKey(signal.resourceKind, signal.resourceId);
    const previousResourceVersion = this.highestResourceVersions.get(key) ?? 0;
    if (signal.sequence <= previousSequence || signal.resourceVersion <= previousResourceVersion) {
      return { status: 'stale', reason: 'duplicate-or-old' };
    }

    this.highestSequence.set(this.scopeVersion, signal.sequence);
    this.highestResourceVersions.set(key, signal.resourceVersion);
    this.staleResources.add(key);
    const reason: RefetchReason = signal.sequence > previousSequence + 1 ? 'sequence-gap' : 'resource-version';
    if (reason === 'sequence-gap') this.startSequenceGapReconciliation(signal.resourceKind, signal.resourceId);
    else this.startRefetch(signal.resourceKind, signal.resourceId, reason);
    return { status: 'accepted', resourceKind: signal.resourceKind, resourceId: signal.resourceId };
  }

  public registerResource(resourceKind: DashboardResourceKind, resourceId: string): () => void {
    if (!DASHBOARD_RESOURCE_KINDS.includes(resourceKind) || !UUID_PATTERN.test(resourceId)) {
      throw new Error('Cannot register an invalid dashboard resource.');
    }
    const key = resourceKey(resourceKind, resourceId);
    this.registeredResources.add(key);
    return () => this.registeredResources.delete(key);
  }

  public async reconcile(reason: 'reconnect' | 'foreground' = 'reconnect'): Promise<void> {
    if (!this.activeScope || !this.scopeVersion) return;
    const resources = [...this.registeredResources];
    await Promise.all(resources.map((key) => {
      const separator = key.indexOf(':');
      const resourceKind = key.slice(0, separator) as DashboardResourceKind;
      const resourceId = key.slice(separator + 1);
      return this.startRefetch(resourceKind, resourceId, reason);
    }));
  }

  public isResourceStale(resourceKind: DashboardResourceKind, resourceId: string): boolean {
    return this.staleResources.has(resourceKey(resourceKind, resourceId));
  }

  public unsubscribe(): void {
    this.unsubscribeChannel?.();
    this.unsubscribeChannel = null;
    for (const pending of this.pendingRefetches.values()) pending.controller.abort();
    this.pendingRefetches.clear();
    this.activeScope = null;
    this.scopeVersion = null;
    this.onRefetchRequired = null;
    this.onScopeInvalid = null;
    this.onResourceUnavailable = null;
    this.highestSequence.clear();
    this.highestResourceVersions.clear();
    this.staleResources.clear();
    this.registeredResources.clear();
  }

  public cleanup(): void {
    this.unsubscribe();
  }

  private startRefetch(
    resourceKind: DashboardResourceKind,
    resourceId: string,
    reason: RefetchReason,
  ): Promise<void> {
    const scope = this.activeScope;
    const scopeVersion = this.scopeVersion;
    const onRefetchRequired = this.onRefetchRequired;
    if (!scope || !scopeVersion || !onRefetchRequired) return Promise.resolve();

    const key = resourceKey(resourceKind, resourceId);
    this.pendingRefetches.get(key)?.controller.abort();
    const controller = new AbortController();
    const request = Object.freeze({ scope, scopeVersion, resourceKind, resourceId, reason, signal: controller.signal });
    const pending: PendingRefetch = { controller, request };
    this.pendingRefetches.set(key, pending);

    return Promise.resolve()
      .then(() => onRefetchRequired(request))
      .then((result) => {
        const current = this.pendingRefetches.get(key);
        if (!current || current !== pending || this.activeScope !== scope || this.scopeVersion !== scopeVersion || controller.signal.aborted) return;
        this.pendingRefetches.delete(key);
        if (!isRefetchError(result)) {
          this.staleResources.delete(key);
          return;
        }
        if (result.code === 'UNAUTHORIZED' || result.code === 'FORBIDDEN') {
          const onScopeInvalid = this.onScopeInvalid;
          this.unsubscribe();
          onScopeInvalid?.(result.code);
        } else if (result.code === 'NOT_FOUND') {
          this.staleResources.delete(key);
          this.onResourceUnavailable?.(request);
        }
      })
      .catch(() => {
        const current = this.pendingRefetches.get(key);
        if (current === pending) this.pendingRefetches.delete(key);
      });
  }

  private startSequenceGapReconciliation(resourceKind: DashboardResourceKind, resourceId: string): void {
    const resources = new Set(this.registeredResources);
    resources.add(resourceKey(resourceKind, resourceId));
    for (const key of resources) {
      const separator = key.indexOf(':');
      void this.startRefetch(
        key.slice(0, separator) as DashboardResourceKind,
        key.slice(separator + 1),
        'sequence-gap',
      );
    }
  }
}

export { parseSignal as parseDashboardInvalidation };
