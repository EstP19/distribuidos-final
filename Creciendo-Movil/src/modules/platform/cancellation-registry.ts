export interface RegistrableTask {
  id: string;
  guardianId?: string;
  careSpaceId?: string;
  childId?: string;
  conversationId?: string;
  abortController: AbortController;
  onCancel?: (reason?: string) => void;
}

export class CancellationRegistry {
  private tasks = new Map<string, RegistrableTask>();

  public register(task: RegistrableTask): () => void {
    this.tasks.set(task.id, task);

    return () => {
      this.tasks.delete(task.id);
    };
  }

  public cancel(taskId: string, reason = 'Task explicitly cancelled'): boolean {
    const task = this.tasks.get(taskId);
    if (!task) return false;

    task.abortController.abort();
    task.onCancel?.(reason);
    this.tasks.delete(taskId);
    return true;
  }

  public cancelChildScope(childId: string, reason = 'Child scope changed'): number {
    let cancelledCount = 0;
    for (const [id, task] of Array.from(this.tasks.entries())) {
      if (task.childId === childId) {
        task.abortController.abort();
        task.onCancel?.(reason);
        this.tasks.delete(id);
        cancelledCount++;
      }
    }
    return cancelledCount;
  }

  public cancelGuardianScope(guardianId: string, reason = 'Guardian context changed'): number {
    let cancelledCount = 0;
    for (const [id, task] of Array.from(this.tasks.entries())) {
      if (task.guardianId === guardianId) {
        task.abortController.abort();
        task.onCancel?.(reason);
        this.tasks.delete(id);
        cancelledCount++;
      }
    }
    return cancelledCount;
  }

  public cancelAll(reason = 'Global cleanup / logout'): number {
    const count = this.tasks.size;
    for (const [id, task] of Array.from(this.tasks.entries())) {
      task.abortController.abort();
      task.onCancel?.(reason);
      this.tasks.delete(id);
    }
    return count;
  }

  public activeCount(): number {
    return this.tasks.size;
  }
}

let defaultRegistryInstance: CancellationRegistry | null = null;

export function getCancellationRegistry(): CancellationRegistry {
  if (!defaultRegistryInstance) {
    defaultRegistryInstance = new CancellationRegistry();
  }
  return defaultRegistryInstance;
}

export function resetCancellationRegistryInstance(): void {
  defaultRegistryInstance = null;
}
