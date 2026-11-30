import { CancellationRegistry, getCancellationRegistry, resetCancellationRegistryInstance } from './cancellation-registry';

describe('Scope Cancellation Registry Module', () => {
  beforeEach(() => {
    resetCancellationRegistryInstance();
  });

  test('provides a singleton instance via getCancellationRegistry', () => {
    const instance1 = getCancellationRegistry();
    const instance2 = getCancellationRegistry();
    expect(instance1).toBe(instance2);
  });

  test('registers and cancels single task by id', () => {
    const registry = new CancellationRegistry();
    const controller = new AbortController();
    const onCancelMock = jest.fn();

    registry.register({
      id: 'task-1',
      abortController: controller,
      onCancel: onCancelMock,
    });

    expect(registry.activeCount()).toBe(1);

    const cancelled = registry.cancel('task-1', 'User manually cancelled');
    expect(cancelled).toBe(true);
    expect(controller.signal.aborted).toBe(true);
    expect(onCancelMock).toHaveBeenCalledWith('User manually cancelled');
    expect(registry.activeCount()).toBe(0);
  });

  test('cancels all tasks matching childId when child scope changes', () => {
    const registry = new CancellationRegistry();
    const c1 = new AbortController();
    const c2 = new AbortController();

    registry.register({
      id: 'req-child1-stream',
      childId: 'child-1',
      guardianId: 'g-1',
      abortController: c1,
    });

    registry.register({
      id: 'req-child2-stream',
      childId: 'child-2',
      guardianId: 'g-1',
      abortController: c2,
    });

    expect(registry.activeCount()).toBe(2);

    const cancelledCount = registry.cancelChildScope('child-1', 'Switched active child');
    expect(cancelledCount).toBe(1);
    expect(c1.signal.aborted).toBe(true);
    expect(c2.signal.aborted).toBe(false);
    expect(registry.activeCount()).toBe(1);
  });

  test('cancelAll aborts every registered task on logout', () => {
    const registry = new CancellationRegistry();
    const c1 = new AbortController();
    const c2 = new AbortController();

    registry.register({ id: 'req-1', abortController: c1 });
    registry.register({ id: 'req-2', abortController: c2 });

    const count = registry.cancelAll('Logout');
    expect(count).toBe(2);
    expect(c1.signal.aborted).toBe(true);
    expect(c2.signal.aborted).toBe(true);
    expect(registry.activeCount()).toBe(0);
  });
});
