import { restoreApplicationLifecycleState } from './lifecycle-resilience';

describe('LifecycleResilience (CR-14-09)', () => {
  test('restores safe active child scope and purges stale background streams on restart', () => {
    const savedState = {
      activeChildId: 'c-child-1',
      pendingStreamId: 'stream-999',
      draftText: 'Borrador guardado',
    };

    const restored = restoreApplicationLifecycleState(savedState);

    expect(restored.activeChildId).toBe('c-child-1');
    expect(restored.pendingStreamId).toBeNull(); // Purges incomplete streams
    expect(restored.draftText).toBe('Borrador guardado');
  });
});
