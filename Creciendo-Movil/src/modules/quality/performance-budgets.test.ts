import { evaluatePerformanceBudget } from './performance-budgets';

describe('PerformanceBudgets (CR-14-15)', () => {
  test('passes startup time within budget thresholds', () => {
    const res = evaluatePerformanceBudget('COLD_START_MS', 1200);
    expect(res.isWithinBudget).toBe(true);
    expect(res.maxBudgetMs).toBe(2000);
  });

  test('flags latency violations exceeding maximum budget limits', () => {
    const res = evaluatePerformanceBudget('ROUTE_TRANSITION_MS', 600);
    expect(res.isWithinBudget).toBe(false);
    expect(res.reason).toContain('exceeds budget limit of 300ms');
  });
});
