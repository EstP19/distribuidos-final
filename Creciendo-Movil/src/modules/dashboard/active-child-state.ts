export type ActiveChildStatus =
  | 'none'
  | 'selecting'
  | 'active'
  | 'refreshing'
  | 'forbidden'
  | 'expired'
  | 'revoked'
  | 'switching';

export interface ActiveChildScope {
  guardianId: string;
  careSpaceId: string;
  childId: string;
  childFirstName: string;
  contextToken?: string;
  updatedAt: string;
}

export type ActiveChildState =
  | Readonly<{ status: 'none'; guardianId: string; careSpaceId: string }>
  | Readonly<{ status: 'selecting'; guardianId: string; careSpaceId: string }>
  | Readonly<{ status: 'active'; scope: Readonly<ActiveChildScope> }>
  | Readonly<{ status: 'refreshing'; scope: Readonly<ActiveChildScope> }>
  | Readonly<{ status: 'switching'; previousScope: Readonly<ActiveChildScope>; targetChildId: string }>
  | Readonly<{ status: 'forbidden'; guardianId: string; careSpaceId: string; reason: string }>
  | Readonly<{ status: 'expired'; guardianId: string; careSpaceId: string; expiredAt: string }>
  | Readonly<{ status: 'revoked'; guardianId: string; careSpaceId: string; revokedAt: string }>;

export class ActiveChildStateError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = 'ActiveChildStateError';
  }
}

type TransitionKind = 'selection' | 'refresh' | 'switch';

export interface ActiveChildTransition {
  readonly id: number;
  readonly kind: TransitionKind;
  readonly targetChildId?: string;
  readonly signal: AbortSignal;
  readonly previousScope?: Readonly<ActiveChildScope>;
}

export type ActiveChildTransitionResult =
  | Readonly<{ status: 'applied' }>
  | Readonly<{ status: 'cancelled'; state: ActiveChildState }>
  | Readonly<{ status: 'rejected'; code: 'INVALID_SCOPE' | 'SCOPE_MISMATCH' | 'TARGET_MISMATCH' }>
  | Readonly<{ status: 'stale' }>;

function freezeScope(scope: ActiveChildScope): Readonly<ActiveChildScope> {
  return Object.freeze({ ...scope });
}

function freezeState(state: ActiveChildState): ActiveChildState {
  if (state.status === 'active' || state.status === 'refreshing') {
    return Object.freeze({ ...state, scope: freezeScope(state.scope) });
  }
  if (state.status === 'switching') {
    return Object.freeze({ ...state, previousScope: freezeScope(state.previousScope) });
  }
  return Object.freeze({ ...state });
}

function freezeTransitionResult(result: ActiveChildTransitionResult): ActiveChildTransitionResult {
  return Object.freeze({ ...result }) as ActiveChildTransitionResult;
}

function validText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidScope(scope: ActiveChildScope): boolean {
  return Boolean(
    scope &&
      validText(scope.guardianId) &&
      validText(scope.careSpaceId) &&
      validText(scope.childId) &&
      validText(scope.childFirstName) &&
      validText(scope.updatedAt) &&
      !Number.isNaN(Date.parse(scope.updatedAt)) &&
      (scope.contextToken === undefined || validText(scope.contextToken)),
  );
}

function invalidScope(): never {
  throw new ActiveChildStateError('Active child scope is malformed.');
}

export class ActiveChildStateMachine {
  private readonly guardianId: string;
  private readonly careSpaceId: string;
  private currentState: ActiveChildState;
  private generation = 0;
  private pending: {
    id: number;
    controller: AbortController;
    kind: TransitionKind;
    targetChildId?: string;
    previousScope?: Readonly<ActiveChildScope>;
  } | null = null;

  public constructor(guardianId: string, careSpaceId: string) {
    if (!validText(guardianId) || !validText(careSpaceId)) {
      throw new ActiveChildStateError('ActiveChildStateMachine requires valid guardianId and careSpaceId.');
    }

    this.guardianId = guardianId;
    this.careSpaceId = careSpaceId;
    this.currentState = freezeState({ status: 'none', guardianId, careSpaceId });
  }

  public getState(): ActiveChildState {
    return this.currentState;
  }

  public getActiveScope(): Readonly<ActiveChildScope> | null {
    if (this.currentState.status === 'active' || this.currentState.status === 'refreshing') {
      return this.currentState.scope;
    }
    return null;
  }

  public startSelecting(): ActiveChildState {
    this.abortPending();
    this.currentState = freezeState({ status: 'selecting', guardianId: this.guardianId, careSpaceId: this.careSpaceId });
    return this.currentState;
  }

  public beginSelection(): ActiveChildTransition {
    this.startSelecting();
    return this.begin('selection');
  }

  public completeSelection(transition: ActiveChildTransition, scope: ActiveChildScope): ActiveChildTransitionResult {
    const freshness = this.checkTransition(transition, 'selection');
    if (freshness) return freshness;
    if (!isValidScope(scope)) return freezeTransitionResult({ status: 'rejected', code: 'INVALID_SCOPE' });
    if (!this.matchesOwner(scope)) return this.forbid('SCOPE_MISMATCH');

    this.currentState = freezeState({ status: 'active', scope });
    this.clearPending(transition);
    return freezeTransitionResult({ status: 'applied' });
  }

  public selectChild(scope: ActiveChildScope): ActiveChildState {
    if (!isValidScope(scope)) invalidScope();
    if (!this.matchesOwner(scope)) {
      this.abortPending();
      return this.forbidState();
    }

    this.abortPending();
    this.currentState = freezeState({ status: 'active', scope });
    return this.currentState;
  }

  public beginRefreshing(): ActiveChildTransition | null {
    if (this.currentState.status === 'refreshing') return this.pendingTransition();
    if (this.currentState.status !== 'active') return null;

    this.abortPending();
    this.currentState = freezeState({ status: 'refreshing', scope: this.currentState.scope });
    return this.begin('refresh');
  }

  public completeRefreshing(transition: ActiveChildTransition, scope: ActiveChildScope): ActiveChildTransitionResult {
    const freshness = this.checkTransition(transition, 'refresh');
    if (freshness) return freshness;
    if (!isValidScope(scope)) return freezeTransitionResult({ status: 'rejected', code: 'INVALID_SCOPE' });
    if (!this.matchesOwner(scope)) return this.forbid('SCOPE_MISMATCH');

    this.currentState = freezeState({ status: 'active', scope });
    this.clearPending(transition);
    return freezeTransitionResult({ status: 'applied' });
  }

  public startRefreshing(): ActiveChildState {
    if (this.currentState.status === 'refreshing') return this.currentState;
    this.beginRefreshing();
    return this.currentState;
  }

  public beginSwitching(targetChildId: string): ActiveChildTransition | null {
    if (!validText(targetChildId)) throw new ActiveChildStateError('A target child is required.');
    if (this.currentState.status === 'switching' && this.currentState.targetChildId === targetChildId) {
      return this.pendingTransition();
    }
    if (this.currentState.status !== 'active' && this.currentState.status !== 'refreshing') return null;

    this.abortPending();
    const previousScope = this.currentState.scope;
    this.currentState = freezeState({ status: 'switching', previousScope, targetChildId });
    return this.begin('switch', targetChildId, previousScope);
  }

  public completeSwitching(transition: ActiveChildTransition, scope: ActiveChildScope): ActiveChildTransitionResult {
    const freshness = this.checkTransition(transition, 'switch');
    if (freshness) return freshness;
    if (!isValidScope(scope)) return freezeTransitionResult({ status: 'rejected', code: 'INVALID_SCOPE' });
    if (transition.targetChildId !== scope.childId) {
      return freezeTransitionResult({ status: 'rejected', code: 'TARGET_MISMATCH' });
    }
    if (!this.matchesOwner(scope)) return this.forbid('SCOPE_MISMATCH');

    this.currentState = freezeState({ status: 'active', scope });
    this.clearPending(transition);
    return freezeTransitionResult({ status: 'applied' });
  }

  public startSwitching(targetChildId: string): ActiveChildState {
    const transition = this.beginSwitching(targetChildId);
    if (!transition) return this.startSelecting();
    return this.currentState;
  }

  public cancel(transition: ActiveChildTransition): ActiveChildTransitionResult {
    if (!this.isCurrent(transition)) return freezeTransitionResult({ status: 'stale' });
    this.pending?.controller.abort();
    this.pending = null;
    this.generation += 1;

    if (transition.kind === 'refresh' && this.currentState.status === 'refreshing') {
      this.currentState = freezeState({ status: 'active', scope: this.currentState.scope });
    } else if (transition.previousScope) {
      this.currentState = freezeState({ status: 'active', scope: transition.previousScope });
    } else {
      this.currentState = freezeState({ status: 'none', guardianId: this.guardianId, careSpaceId: this.careSpaceId });
    }
    return freezeTransitionResult({ status: 'cancelled', state: this.currentState });
  }

  public expire(expiredAt = new Date().toISOString()): ActiveChildState {
    this.abortPending();
    this.currentState = freezeState({ status: 'expired', guardianId: this.guardianId, careSpaceId: this.careSpaceId, expiredAt });
    return this.currentState;
  }

  public revoke(revokedAt = new Date().toISOString()): ActiveChildState {
    this.abortPending();
    this.currentState = freezeState({ status: 'revoked', guardianId: this.guardianId, careSpaceId: this.careSpaceId, revokedAt });
    return this.currentState;
  }

  public clear(): ActiveChildState {
    this.abortPending();
    this.currentState = freezeState({ status: 'none', guardianId: this.guardianId, careSpaceId: this.careSpaceId });
    return this.currentState;
  }

  public cleanup(): ActiveChildState {
    return this.clear();
  }

  private begin(kind: TransitionKind, targetChildId?: string, previousScope?: Readonly<ActiveChildScope>): ActiveChildTransition {
    const controller = new AbortController();
    const id = ++this.generation;
    this.pending = { id, controller, kind, targetChildId, previousScope };
    return Object.freeze({ id, kind, targetChildId, previousScope, signal: controller.signal });
  }

  private pendingTransition(): ActiveChildTransition | null {
    if (!this.pending) return null;
    return Object.freeze({
      id: this.pending.id,
      kind: this.pending.kind,
      targetChildId: this.pending.targetChildId,
      previousScope: this.pending.previousScope,
      signal: this.pending.controller.signal,
    });
  }

  private checkTransition(transition: ActiveChildTransition, kind: TransitionKind): ActiveChildTransitionResult | null {
    if (transition.kind !== kind || !this.isCurrent(transition)) {
      return freezeTransitionResult({ status: 'stale' });
    }
    return null;
  }

  private isCurrent(transition: ActiveChildTransition): boolean {
    return this.pending?.id === transition.id && !transition.signal.aborted;
  }

  private clearPending(transition: ActiveChildTransition): void {
    if (this.isCurrent(transition)) this.pending = null;
  }

  private abortPending(): void {
    this.pending?.controller.abort();
    this.pending = null;
    this.generation += 1;
  }

  private matchesOwner(scope: ActiveChildScope): boolean {
    return scope.guardianId === this.guardianId && scope.careSpaceId === this.careSpaceId;
  }

  private forbid(code: 'SCOPE_MISMATCH'): ActiveChildTransitionResult {
    this.abortPending();
    this.currentState = this.forbidState();
    return freezeTransitionResult({ status: 'rejected', code });
  }

  private forbidState(): ActiveChildState {
    return (this.currentState = freezeState({
      status: 'forbidden',
      guardianId: this.guardianId,
      careSpaceId: this.careSpaceId,
      reason: 'Active child scope is not available.',
    }));
  }
}
