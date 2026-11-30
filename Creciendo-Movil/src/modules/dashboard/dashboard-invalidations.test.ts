import {
  DashboardInvalidations,
  INVALIDATION_CONTRACT_VERSION,
  type DashboardInvalidationChannel,
  type DashboardRefetchRequest,
} from './dashboard-invalidations';
import type { ActiveChildScope } from './active-child-state';

const GUARDIAN = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const SPACE = '33333333-3333-4333-8333-333333333333';
const CHILD = '11111111-1111-4111-8111-111111111111';
const RESOURCE = '44444444-4444-4444-8444-444444444444';
const OTHER_RESOURCE = '55555555-5555-4555-8555-555555555555';
const scope: ActiveChildScope = {
  guardianId: GUARDIAN,
  careSpaceId: SPACE,
  childId: CHILD,
  childFirstName: 'Mateo',
  updatedAt: '2026-08-29T12:00:00.000Z',
};

function event(overrides: Record<string, unknown> = {}) {
  return {
    contractVersion: INVALIDATION_CONTRACT_VERSION,
    resourceKind: 'growth',
    resourceId: RESOURCE,
    resourceVersion: 1,
    sequence: 1,
    sourceEventId: '66666666-6666-4666-8666-666666666666',
    ...overrides,
  };
}

function channel(): {
  channel: DashboardInvalidationChannel;
  emit: (value: unknown) => void;
  unsubscribe: jest.Mock;
  subscribe: jest.Mock;
} {
  let listener: ((value: unknown) => void) | undefined;
  const unsubscribe = jest.fn(() => { listener = undefined; });
  const subscribe = jest.fn(({ topic, scope: subscribedScope }, onEvent) => {
    expect(topic).toBe(`private-creciendo-v1:${SPACE}:${subscribedScope.childId}`);
    expect(subscribedScope.careSpaceId).toBe(SPACE);
    listener = onEvent;
    return unsubscribe;
  });
  return {
    channel: { subscribe },
    emit: (value) => listener?.(value),
    unsubscribe,
    subscribe,
  };
}

describe('DashboardInvalidations', () => {
  test('accepts an opaque current-scope event and requests a scoped refetch', async () => {
    const transport = channel();
    const refetch = jest.fn<Promise<void>, [DashboardRefetchRequest]>(() => Promise.resolve());
    const manager = new DashboardInvalidations();
    manager.subscribe({ activeScope: scope, scopeVersion: 'scope-1', channel: transport.channel, onRefetchRequired: refetch });

    expect(await manager.handleEvent(event())).toEqual({ status: 'accepted', resourceKind: 'growth', resourceId: RESOURCE });
    expect(refetch).toHaveBeenCalledWith(expect.objectContaining({
      resourceKind: 'growth',
      resourceId: RESOURCE,
      reason: 'resource-version',
      scope,
      scopeVersion: 'scope-1',
      signal: expect.any(AbortSignal),
    }));
    expect(transport.subscribe).toHaveBeenCalledTimes(1);
  });

  test('rejects malformed and unknown events before state mutation', async () => {
    const transport = channel();
    const refetch = jest.fn<Promise<void>, [DashboardRefetchRequest]>(() => Promise.resolve());
    const manager = new DashboardInvalidations();
    manager.subscribe({ activeScope: scope, scopeVersion: 'scope-1', channel: transport.channel, onRefetchRequired: refetch });

    expect(await manager.handleEvent({})).toEqual({ status: 'invalid', reason: 'malformed-event' });
    expect(await manager.handleEvent(event({ unknown: true }))).toEqual({ status: 'invalid', reason: 'malformed-event' });
    expect(await manager.handleEvent(event({ resourceKind: 'child' }))).toEqual({ status: 'accepted', resourceKind: 'child', resourceId: RESOURCE });
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  test('discards duplicate, old resource versions, and old sequences', async () => {
    const transport = channel();
    const refetch = jest.fn<Promise<void>, [DashboardRefetchRequest]>(() => Promise.resolve());
    const manager = new DashboardInvalidations();
    manager.subscribe({ activeScope: scope, scopeVersion: 'scope-1', channel: transport.channel, onRefetchRequired: refetch });

    expect(await manager.handleEvent(event())).toMatchObject({ status: 'accepted' });
    expect(await manager.handleEvent(event({ sourceEventId: '77777777-7777-4777-8777-777777777777' }))).toMatchObject({ status: 'stale', reason: 'duplicate-or-old' });
    expect(await manager.handleEvent(event({ sequence: 2, resourceVersion: 1, sourceEventId: '88888888-8888-4888-8888-888888888888' }))).toMatchObject({ status: 'stale', reason: 'duplicate-or-old' });
    expect(await manager.handleEvent(event({ sequence: 3, resourceVersion: 3, sourceEventId: '99999999-9999-4999-8999-999999999999' }))).toMatchObject({ status: 'accepted' });
    expect(refetch).toHaveBeenCalledTimes(2);
  });

  test('marks a sequence gap and asks for full authorized reconciliation', async () => {
    const transport = channel();
    const refetch = jest.fn<Promise<void>, [DashboardRefetchRequest]>(() => Promise.resolve());
    const manager = new DashboardInvalidations();
    manager.subscribe({ activeScope: scope, scopeVersion: 'scope-1', channel: transport.channel, onRefetchRequired: refetch });
    manager.registerResource('dashboard', OTHER_RESOURCE);

    expect(await manager.handleEvent(event({ sequence: 4 }))).toEqual({ status: 'accepted', resourceKind: 'growth', resourceId: RESOURCE });
    expect(refetch).toHaveBeenCalledTimes(2);
    expect(refetch).toHaveBeenCalledWith(expect.objectContaining({ reason: 'sequence-gap', resourceKind: 'growth', resourceId: RESOURCE }));
    expect(refetch).toHaveBeenCalledWith(expect.objectContaining({ reason: 'sequence-gap', resourceKind: 'dashboard', resourceId: OTHER_RESOURCE }));
  });

  test('cancels the previous refetch and ignores late work after a scope switch', async () => {
    const transport = channel();
    const requests: DashboardRefetchRequest[] = [];
    const refetch = jest.fn<Promise<void>, [DashboardRefetchRequest]>((request) => {
      requests.push(request);
      return new Promise<void>(() => undefined);
    });
    const manager = new DashboardInvalidations();
    manager.subscribe({ activeScope: scope, scopeVersion: 'scope-1', channel: transport.channel, onRefetchRequired: refetch });
    void manager.handleEvent(event());
    await Promise.resolve();
    expect(requests[0]?.signal.aborted).toBe(false);

    const nextScope = { ...scope, childId: OTHER_RESOURCE, childFirstName: 'Lucía' };
    manager.subscribe({ activeScope: nextScope, scopeVersion: 'scope-2', channel: transport.channel, onRefetchRequired: refetch });

    expect(requests[0]?.signal.aborted).toBe(true);
    expect(await manager.handleEvent(event())).toEqual({ status: 'accepted', resourceKind: 'growth', resourceId: RESOURCE });
    expect(refetch).toHaveBeenCalledTimes(2);
  });

  test('clears the private channel and version state on cleanup', async () => {
    const transport = channel();
    const manager = new DashboardInvalidations();
    manager.subscribe({ activeScope: scope, scopeVersion: 'scope-1', channel: transport.channel, onRefetchRequired: jest.fn() });
    manager.cleanup();

    expect(transport.unsubscribe).toHaveBeenCalledTimes(1);
    expect(await manager.handleEvent(event())).toEqual({ status: 'ignored', reason: 'no-active-scope' });
  });

  test('reports authorization failures without retaining a protected subscription', async () => {
    const transport = channel();
    const refetch = jest.fn<Promise<{ status: 'error'; code: 'FORBIDDEN' }>, [DashboardRefetchRequest]>(() => Promise.resolve({ status: 'error', code: 'FORBIDDEN' }));
    const onScopeInvalid = jest.fn();
    const manager = new DashboardInvalidations();
    manager.subscribe({ activeScope: scope, scopeVersion: 'scope-1', channel: transport.channel, onRefetchRequired: refetch, onScopeInvalid });

    await manager.handleEvent(event());
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(onScopeInvalid).toHaveBeenCalledWith('FORBIDDEN');
    expect(transport.unsubscribe).toHaveBeenCalledTimes(1);
    expect(await manager.handleEvent(event({ sequence: 2, resourceVersion: 2 }))).toEqual({ status: 'ignored', reason: 'no-active-scope' });
  });

  test('keeps a network-failed resource stale and clears a not-found resource', async () => {
    const transport = channel();
    const unavailable = jest.fn();
    const results: { status: 'error'; code: 'NETWORK_ERROR' | 'NOT_FOUND' }[] = [
      { status: 'error', code: 'NETWORK_ERROR' },
      { status: 'error', code: 'NOT_FOUND' },
    ];
    const refetch = jest.fn<Promise<{ status: 'error'; code: 'NETWORK_ERROR' | 'NOT_FOUND' }>, [DashboardRefetchRequest]>(() => Promise.resolve(results.shift()!));
    const manager = new DashboardInvalidations();
    manager.subscribe({ activeScope: scope, scopeVersion: 'scope-1', channel: transport.channel, onRefetchRequired: refetch, onResourceUnavailable: unavailable });

    await manager.handleEvent(event());
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(manager.isResourceStale('growth', RESOURCE)).toBe(true);

    await manager.handleEvent(event({ sequence: 2, resourceVersion: 2, sourceEventId: '77777777-7777-4777-8777-777777777777' }));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(manager.isResourceStale('growth', RESOURCE)).toBe(false);
    expect(unavailable).toHaveBeenCalledTimes(1);
  });

  test('registers resources for reconnect reconciliation without consuming event payloads', async () => {
    const transport = channel();
    const refetch = jest.fn<Promise<void>, [DashboardRefetchRequest]>(() => Promise.resolve());
    const manager = new DashboardInvalidations();
    manager.subscribe({ activeScope: scope, scopeVersion: 'scope-1', channel: transport.channel, onRefetchRequired: refetch });
    manager.registerResource('dashboard', RESOURCE);
    manager.registerResource('settings', OTHER_RESOURCE);

    await manager.reconcile('reconnect');

    expect(refetch).toHaveBeenCalledTimes(2);
    expect(refetch).toHaveBeenNthCalledWith(1, expect.objectContaining({ resourceKind: 'dashboard', resourceId: RESOURCE, reason: 'reconnect' }));
    expect(refetch).toHaveBeenNthCalledWith(2, expect.objectContaining({ resourceKind: 'settings', resourceId: OTHER_RESOURCE, reason: 'reconnect' }));
  });
});
