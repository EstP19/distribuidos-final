import { runSiblingIsolationE2eTest } from './sibling-isolation-e2e';

describe('SiblingIsolationE2e (CR-14-17)', () => {
  test('proves zero data leakage or stale stream events across rapid sibling switches', () => {
    const report = runSiblingIsolationE2eTest({
      childA: 'child-111',
      childB: 'child-222',
      switchIterations: 5,
    });

    expect(report.isIsolated).toBe(true);
    expect(report.activeStreamCancelledCount).toBe(5);
    expect(report.crossChildLeakCount).toBe(0);
  });
});
