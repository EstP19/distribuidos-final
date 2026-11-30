import {
  ActiveChildScope,
  ActiveChildState,
  ActiveChildStateError,
  ActiveChildStateMachine,
} from './active-child-state';

const guardianId = 'g_123';
const careSpaceId = 'cs_456';

const validScope: ActiveChildScope = {
  guardianId,
  careSpaceId,
  childId: 'ch_789',
  childFirstName: 'Mateo',
  contextToken: 'ctx_abc',
  updatedAt: '2026-08-29T12:00:00.000Z',
};

function scope(overrides: Partial<ActiveChildScope> = {}): ActiveChildScope {
  return { ...validScope, ...overrides };
}

function stateOf(machine: ActiveChildStateMachine, status: ActiveChildState['status']): ActiveChildState {
  const state = machine.getState();
  expect(state.status).toBe(status);
  return state;
}

describe('active-child-state module', () => {
  test('starts in an immutable none state scoped to the guardian and care space', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);

    expect(machine.getState()).toEqual({
      status: 'none',
      guardianId,
      careSpaceId,
    });
    expect(Object.isFrozen(machine.getState())).toBe(true);
  });

  test('rejects an empty or whitespace-only machine scope', () => {
    expect(() => new ActiveChildStateMachine('', careSpaceId)).toThrow(ActiveChildStateError);
    expect(() => new ActiveChildStateMachine(guardianId, '   ')).toThrow(ActiveChildStateError);
  });

  test('enters selecting without exposing a child scope', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);

    expect(machine.startSelecting()).toEqual({
      status: 'selecting',
      guardianId,
      careSpaceId,
    });
    expect(machine.getActiveScope()).toBeNull();
  });

  test('selects a matching child and clones the scope into an immutable active snapshot', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);
    const input = scope();
    const state = machine.selectChild(input);

    expect(state).toEqual({ status: 'active', scope: input });
    expect(Object.isFrozen(state)).toBe(true);
    expect(state.status === 'active' && Object.isFrozen(state.scope)).toBe(true);

    input.childFirstName = 'Sofia';
    expect(machine.getActiveScope()?.childFirstName).toBe('Mateo');

    const activeScope = machine.getActiveScope();
    expect(activeScope).not.toBeNull();
    expect(Reflect.set(activeScope as object, 'childFirstName', 'Sofia')).toBe(false);
    expect(machine.getActiveScope()?.childFirstName).toBe('Mateo');
  });

  test('covers refreshing, switching, expired, revoked, and clear states without retaining a scope', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);
    machine.selectChild(scope());

    expect(machine.startRefreshing()).toMatchObject({ status: 'refreshing' });
    expect(machine.startSwitching('ch_999')).toEqual({
      status: 'switching',
      previousScope: validScope,
      targetChildId: 'ch_999',
    });
    expect(machine.getActiveScope()).toBeNull();

    expect(machine.expire('2026-08-29T12:01:00.000Z')).toEqual({
      status: 'expired',
      guardianId,
      careSpaceId,
      expiredAt: '2026-08-29T12:01:00.000Z',
    });
    expect(machine.revoke('2026-08-29T12:02:00.000Z')).toEqual({
      status: 'revoked',
      guardianId,
      careSpaceId,
      revokedAt: '2026-08-29T12:02:00.000Z',
    });
    expect(machine.clear()).toEqual({ status: 'none', guardianId, careSpaceId });
    expect(machine.getActiveScope()).toBeNull();
  });

  test('turns a valid foreign guardian or care-space scope into a generic forbidden state', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);

    const foreignGuardian = machine.selectChild(scope({ guardianId: 'g_foreign' }));
    expect(foreignGuardian.status).toBe('forbidden');
    expect(JSON.stringify(foreignGuardian)).not.toMatch(/g_foreign|ctx_abc|Mateo/u);

    const foreignCareSpace = machine.selectChild(scope({ careSpaceId: 'cs_foreign' }));
    expect(foreignCareSpace.status).toBe('forbidden');
    expect(JSON.stringify(foreignCareSpace)).not.toMatch(/cs_foreign|ctx_abc|Mateo/u);
    expect(machine.getActiveScope()).toBeNull();
  });

  test('rejects malformed scopes before mutating state', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);
    const before = machine.getState();

    expect(() => machine.selectChild(scope({ childId: '' }))).toThrow(ActiveChildStateError);
    expect(() => machine.selectChild(scope({ updatedAt: 'not-a-date' }))).toThrow(ActiveChildStateError);
    expect(machine.getState()).toBe(before);
  });

  test('rejects malformed switch targets before mutating state', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);
    const before = machine.getState();

    expect(() => machine.startSwitching('   ')).toThrow(ActiveChildStateError);
    expect(machine.getState()).toBe(before);
  });

  test('applies selection and refresh operations only for their current immutable transition', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);

    const selection = machine.beginSelection();
    expect(selection.kind).toBe('selection');
    stateOf(machine, 'selecting');

    const malformed = machine.completeSelection(selection, scope({ updatedAt: 'invalid' }));
    expect(malformed).toMatchObject({ status: 'rejected', code: 'INVALID_SCOPE' });
    stateOf(machine, 'selecting');

    const applied = machine.completeSelection(selection, scope());
    expect(applied.status).toBe('applied');
    stateOf(machine, 'active');

    const refresh = machine.beginRefreshing();
    expect(refresh).not.toBeNull();
    stateOf(machine, 'refreshing');

    const refreshed = machine.completeRefreshing(refresh!, scope({ updatedAt: '2026-08-29T12:03:00.000Z' }));
    expect(refreshed.status).toBe('applied');
    expect(machine.getActiveScope()?.updatedAt).toBe('2026-08-29T12:03:00.000Z');
  });

  test('commits a switch only for the requested child', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);
    machine.selectChild(scope());

    const transition = machine.beginSwitching('ch_999');
    expect(transition).not.toBeNull();
    stateOf(machine, 'switching');

    const wrongChild = machine.completeSwitching(transition!, scope({ childId: 'ch_other' }));
    expect(wrongChild).toMatchObject({ status: 'rejected', code: 'TARGET_MISMATCH' });
    stateOf(machine, 'switching');

    const switched = machine.completeSwitching(transition!, scope({ childId: 'ch_999', childFirstName: 'Sofia' }));
    expect(switched.status).toBe('applied');
    expect(machine.getActiveScope()).toMatchObject({ childId: 'ch_999', childFirstName: 'Sofia' });
  });

  test('rejects foreign operation results and clears protected state without accepting a late retry', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);
    machine.selectChild(scope());
    const refresh = machine.beginRefreshing();

    const result = machine.completeRefreshing(refresh!, scope({ guardianId: 'g_foreign' }));
    expect(result).toMatchObject({ status: 'rejected', code: 'SCOPE_MISMATCH' });
    expect(machine.getState().status).toBe('forbidden');
    expect(machine.getActiveScope()).toBeNull();

    const late = machine.completeRefreshing(refresh!, scope({ updatedAt: '2026-08-29T12:04:00.000Z' }));
    expect(late).toMatchObject({ status: 'stale' });
    expect(machine.getState().status).toBe('forbidden');
  });

  test('cancels a switch, restores only the prior safe snapshot, and rejects its late completion', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);
    machine.selectChild(scope());
    const transition = machine.beginSwitching('ch_999');

    const cancelled = machine.cancel(transition!);
    expect(cancelled).toMatchObject({ status: 'cancelled', state: { status: 'active' } });
    expect(transition!.signal.aborted).toBe(true);
    expect(machine.getActiveScope()?.childId).toBe('ch_789');

    const late = machine.completeSwitching(transition!, scope({ childId: 'ch_999' }));
    expect(late).toMatchObject({ status: 'stale' });
    expect(machine.getActiveScope()?.childId).toBe('ch_789');
  });

  test('cancels selection to none and rejects its late completion', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);
    const transition = machine.beginSelection();

    const cancelled = machine.cancel(transition);

    expect(cancelled).toEqual({
      status: 'cancelled',
      state: { status: 'none', guardianId, careSpaceId },
    });
    expect(machine.getState()).toEqual({ status: 'none', guardianId, careSpaceId });
    expect(machine.getActiveScope()).toBeNull();
    expect(machine.completeSelection(transition, scope())).toEqual({ status: 'stale' });
  });

  test('cancels refresh to its active scope and rejects its late completion', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);
    machine.selectChild(scope());
    const transition = machine.beginRefreshing();

    const cancelled = machine.cancel(transition!);

    expect(cancelled).toEqual({
      status: 'cancelled',
      state: { status: 'active', scope: validScope },
    });
    expect(machine.getState()).toEqual({ status: 'active', scope: validScope });
    expect(machine.getActiveScope()?.childId).toBe('ch_789');
    expect(machine.completeRefreshing(transition!, scope({ updatedAt: '2026-08-29T12:05:00.000Z' }))).toEqual({
      status: 'stale',
    });
  });

  test('freezes each transition result at runtime', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);
    const selection = machine.beginSelection();
    const invalid = machine.completeSelection(selection, scope({ updatedAt: 'invalid' }));
    const applied = machine.completeSelection(selection, scope());
    const refresh = machine.beginRefreshing();
    const cancelled = machine.cancel(refresh!);
    const stale = machine.completeRefreshing(refresh!, scope());

    expect(Object.isFrozen(invalid)).toBe(true);
    expect(Object.isFrozen(applied)).toBe(true);
    expect(Object.isFrozen(cancelled)).toBe(true);
    expect(Object.isFrozen(stale)).toBe(true);
  });

  test('discards an older selection when a newer action supersedes it', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);
    const first = machine.beginSelection();
    const second = machine.beginSelection();

    const stale = machine.completeSelection(first, scope({ childId: 'ch_first' }));
    expect(stale).toMatchObject({ status: 'stale' });
    stateOf(machine, 'selecting');

    const applied = machine.completeSelection(second, scope({ childId: 'ch_second' }));
    expect(applied.status).toBe('applied');
    expect(machine.getActiveScope()?.childId).toBe('ch_second');
  });

  test('supports retry after cancellation and makes repeated actions idempotent', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);
    const first = machine.beginSelection();
    expect(machine.cancel(first)).toMatchObject({ status: 'cancelled' });

    const retry = machine.beginSelection();
    expect(machine.completeSelection(retry, scope()).status).toBe('applied');

    const refreshing = machine.startRefreshing();
    expect(machine.startRefreshing()).toBe(refreshing);

    const switching = machine.startSwitching('ch_999');
    expect(machine.startSwitching('ch_999')).toBe(switching);
  });

  test('cleanup clears the active scope and token, aborts pending refresh, and rejects its late completion', () => {
    const machine = new ActiveChildStateMachine(guardianId, careSpaceId);
    machine.selectChild(scope());
    const transition = machine.beginRefreshing();

    const cleaned = machine.cleanup();
    expect(cleaned).toEqual({ status: 'none', guardianId, careSpaceId });
    expect(transition!.signal.aborted).toBe(true);
    expect(machine.getActiveScope()).toBeNull();
    expect(JSON.stringify(machine.getState())).not.toContain('ctx_abc');

    const late = machine.completeRefreshing(transition!, scope({ updatedAt: '2026-08-29T12:06:00.000Z' }));
    expect(late).toMatchObject({ status: 'stale' });
    expect(machine.getState()).toEqual({ status: 'none', guardianId, careSpaceId });
  });
});
