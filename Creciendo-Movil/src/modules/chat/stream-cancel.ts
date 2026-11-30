export type CancelReason = 'user_requested' | 'child_switch' | 'logout' | 'timeout';

export interface CancelStreamPayload {
  conversationId: string;
  reason: CancelReason;
  idempotencyKey: string;
}

export function createCancelStreamPayload(
  conversationId: string,
  reason: CancelReason = 'user_requested'
): CancelStreamPayload {
  return {
    conversationId,
    reason,
    idempotencyKey: `cancel-${conversationId}-${Date.now()}`,
  };
}

export class StreamCancelController {
  private controllers = new Map<string, AbortController>();
  private cancelledSets = new Set<string>();

  public getSignal(conversationId: string): AbortSignal {
    let controller = this.controllers.get(conversationId);
    if (!controller) {
      controller = new AbortController();
      this.controllers.set(conversationId, controller);
    }
    return controller.signal;
  }

  public cancelStream(conversationId: string, _reason: CancelReason = 'user_requested'): void {
    const controller = this.controllers.get(conversationId);
    if (controller) {
      controller.abort();
      this.controllers.delete(conversationId);
    }
    this.cancelledSets.add(conversationId);
  }

  public isCancelled(conversationId: string): boolean {
    return this.cancelledSets.has(conversationId);
  }

  public reset(conversationId?: string): void {
    if (conversationId) {
      this.controllers.delete(conversationId);
      this.cancelledSets.delete(conversationId);
    } else {
      for (const ctrl of this.controllers.values()) {
        ctrl.abort();
      }
      this.controllers.clear();
      this.cancelledSets.clear();
    }
  }
}
