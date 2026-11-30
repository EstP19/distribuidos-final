import { ActiveChildScope, ActiveChildStateMachine } from './active-child-state';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

export interface ScopeSwitchRequest {
  readonly targetChild: Readonly<{ childId: string; childFirstName: string }>;
  readonly guardianId: string;
  readonly careSpaceId: string;
  readonly signal?: AbortSignal;
}

export interface ChildContextAcquirer {
  acquireChildContext(request: {
    guardianId: string;
    careSpaceId: string;
    childId: string;
    signal?: AbortSignal;
  }): Promise<Readonly<{ status: 'success'; scope: Readonly<ActiveChildScope> }> | Readonly<{ status: 'error'; code: string; message: string }> >;
}

export interface ScopeCleanup {
  cancelRequests?: (scope: Readonly<ActiveChildScope>) => void | Promise<void>;
  cancelStreams?: (scope: Readonly<ActiveChildScope>) => void | Promise<void>;
  clearForms?: (scope: Readonly<ActiveChildScope>) => void | Promise<void>;
  clearMutations?: (scope: Readonly<ActiveChildScope>) => void | Promise<void>;
  clearQueries?: (scope: Readonly<ActiveChildScope>) => void | Promise<void>;
  unsubscribeRealtime?: (scope: Readonly<ActiveChildScope>) => void | Promise<void>;
  clearWidgets?: (scope: Readonly<ActiveChildScope>) => void | Promise<void>;
  clearDrafts?: (scope: Readonly<ActiveChildScope>) => void | Promise<void>;
}

export type ScopeSwitchErrorCode = 'INVALID_TARGET' | 'SAME_CHILD' | 'UNAUTHORIZED' | 'CONTEXT_UNAVAILABLE' | 'CANCELLED' | 'STALE' | 'CLEANUP_FAILED';

export type ScopeSwitchResult =
  | Readonly<{ status: 'success'; newScope: Readonly<ActiveChildScope>; clearedChildId: string | null }>
  | Readonly<{ status: 'error'; code: ScopeSwitchErrorCode; message: string }>;

function safeText(value: unknown, maxLength = 160): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;
}

function validTarget(target: ScopeSwitchRequest['targetChild']): boolean {
  return Boolean(target && UUID_PATTERN.test(target.childId) && safeText(target.childFirstName));
}

function mapContextError(code: string): ScopeSwitchErrorCode {
  if (code === 'UNAUTHORIZED' || code === 'FORBIDDEN' || code === 'REVOKED' || code === 'EXPIRED') return 'UNAUTHORIZED';
  if (code === 'CANCELLED') return 'CANCELLED';
  if (code === 'STALE') return 'STALE';
  return 'CONTEXT_UNAVAILABLE';
}

async function runCleanup(cleanup: ScopeCleanup, scope: Readonly<ActiveChildScope>): Promise<void> {
  for (const action of [cleanup.cancelRequests, cleanup.cancelStreams, cleanup.clearForms, cleanup.clearMutations, cleanup.clearQueries, cleanup.unsubscribeRealtime, cleanup.clearWidgets, cleanup.clearDrafts]) {
    if (action) await action(scope);
  }
}

export class ScopeSwitchTransaction {
  public constructor(
    private readonly stateMachine: ActiveChildStateMachine,
    private readonly contextAcquirer: ChildContextAcquirer,
    private readonly cleanup: ScopeCleanup = {},
  ) {}

  public async switchScope(request: ScopeSwitchRequest): Promise<ScopeSwitchResult> {
    if (!safeText(request.guardianId) || !safeText(request.careSpaceId) || !validTarget(request.targetChild)) {
      return { status: 'error', code: 'INVALID_TARGET', message: 'El expediente seleccionado no es válido.' };
    }

    const state = this.stateMachine.getState();
    if (state.status === 'switching') {
      return { status: 'error', code: 'STALE', message: 'Ya hay un cambio de expediente en curso.' };
    }
    const currentScope = state.status === 'active' || state.status === 'refreshing' ? state.scope : null;
    const owner = state.status === 'none' || state.status === 'selecting' ? state : null;
    if ((currentScope && (currentScope.guardianId !== request.guardianId || currentScope.careSpaceId !== request.careSpaceId)) || (owner && (owner.guardianId !== request.guardianId || owner.careSpaceId !== request.careSpaceId))) {
      return { status: 'error', code: 'UNAUTHORIZED', message: 'El expediente seleccionado no está disponible.' };
    }
    if (currentScope?.childId === request.targetChild.childId) {
      return { status: 'error', code: 'SAME_CHILD', message: 'Ese expediente ya está activo.' };
    }

    const transition = currentScope
      ? this.stateMachine.beginSwitching(request.targetChild.childId)
      : this.stateMachine.beginSelection();
    if (!transition) return { status: 'error', code: 'UNAUTHORIZED', message: 'No hay un expediente disponible para activar.' };

    try {
      if (currentScope) await runCleanup(this.cleanup, currentScope);
    } catch {
      this.stateMachine.clear();
      return { status: 'error', code: 'CLEANUP_FAILED', message: 'No se pudo limpiar el expediente anterior.' };
    }

    if (request.signal?.aborted) {
      this.stateMachine.cancel(transition);
      this.stateMachine.clear();
      return { status: 'error', code: 'CANCELLED', message: 'El cambio de expediente fue cancelado.' };
    }

    let contextResult: Awaited<ReturnType<ChildContextAcquirer['acquireChildContext']>>;
    try {
      contextResult = await this.contextAcquirer.acquireChildContext({ guardianId: request.guardianId, careSpaceId: request.careSpaceId, childId: request.targetChild.childId, signal: request.signal });
    } catch {
      this.stateMachine.clear();
      return { status: 'error', code: 'CONTEXT_UNAVAILABLE', message: 'No se pudo verificar el expediente seleccionado.' };
    }
    if (contextResult.status !== 'success') {
      if (contextResult.code === 'CANCELLED' || contextResult.code === 'STALE') this.stateMachine.cancel(transition);
      else this.stateMachine.clear();
      return { status: 'error', code: mapContextError(contextResult.code), message: contextResult.message };
    }

    const completion = transition.kind === 'switch'
      ? this.stateMachine.completeSwitching(transition, contextResult.scope)
      : this.stateMachine.completeSelection(transition, contextResult.scope);
    if (completion.status !== 'applied') {
      this.stateMachine.clear();
      return { status: 'error', code: completion.status === 'stale' ? 'STALE' : 'UNAUTHORIZED', message: 'El cambio de expediente ya no es válido.' };
    }

    return { status: 'success', newScope: contextResult.scope, clearedChildId: currentScope?.childId ?? null };
  }
}
