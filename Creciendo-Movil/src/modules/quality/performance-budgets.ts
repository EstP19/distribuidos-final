export type PerformanceMetric =
  | 'COLD_START_MS'
  | 'WARM_START_MS'
  | 'ROUTE_TRANSITION_MS'
  | 'LIST_SCROLL_FPS_DROPS'
  | 'STREAM_DELTA_LATENCY_MS';

export interface PerformanceBudgetResult {
  metric: PerformanceMetric;
  actualValue: number;
  maxBudgetMs: number;
  isWithinBudget: boolean;
  reason?: string;
}

const PERFORMANCE_LIMITS: Record<PerformanceMetric, number> = {
  COLD_START_MS: 2000,
  WARM_START_MS: 800,
  ROUTE_TRANSITION_MS: 300,
  LIST_SCROLL_FPS_DROPS: 2,
  STREAM_DELTA_LATENCY_MS: 150,
};

export function evaluatePerformanceBudget(
  metric: PerformanceMetric,
  actualValue: number
): PerformanceBudgetResult {
  const maxBudget = PERFORMANCE_LIMITS[metric];
  const isWithinBudget = actualValue <= maxBudget;

  return {
    metric,
    actualValue,
    maxBudgetMs: maxBudget,
    isWithinBudget,
    reason: isWithinBudget
      ? undefined
      : `${metric} value of ${actualValue} exceeds budget limit of ${maxBudget}ms`,
  };
}
