import type { ActiveChildScope } from '../dashboard/active-child-state';
import type { GrowthClient } from './growth-client';
import { GrowthEvaluationClient } from './growth-evaluation-client';

const scope: ActiveChildScope = {
  guardianId: '00000000-0000-4000-8000-000000000001',
  careSpaceId: '00000000-0000-4000-8000-000000000010',
  childId: '00000000-0000-4000-8000-000000000011',
  childFirstName: 'A',
  contextToken: 'signed-context',
  updatedAt: '2026-08-30T12:00:00.000Z',
};

describe('GrowthEvaluationClient', () => {
  test('surfaces unavailable package state instead of fabricating evaluations', async () => {
    const growthClient = { getGrowthSummary: jest.fn().mockResolvedValue({ ok: true, status: 'unavailable', points: [] }) } as unknown as GrowthClient;
    await expect(new GrowthEvaluationClient({ growthClient }).getEvaluations({ scope })).resolves.toEqual({ status: 'unavailable', code: 'UNSUPPORTED_PACKAGE', evaluations: [], packageVersion: null });
  });

  test('returns ready backend points with their exact values and provenance', async () => {
    const point = {
      occurredAt: '2026-08-30T12:00:00.000Z',
      measurementType: 'weight' as const,
      value: '5.400',
      unit: 'kg' as const,
      indicator: 'weight_for_age' as const,
      ageBasis: 'chronological' as const,
      ageDays: 180,
      status: 'calculated' as const,
      zScore: '0.12',
      percentile: '54.78',
      interpretation: 'within_expected' as const,
      warnings: [] as const,
      provenance: {
        standardKey: 'growth.who_2006',
        standardVersion: '2006.1',
        referenceCode: 'WHO_CHILD_GROWTH',
        citationHandle: 'citation:v1:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      },
    };
    const growthClient = { getGrowthSummary: jest.fn().mockResolvedValue({ ok: true, status: 'ready', points: [point] }) } as unknown as GrowthClient;

    await expect(new GrowthEvaluationClient({ growthClient }).getEvaluations({ scope })).resolves.toEqual({ status: 'ready', points: [point] });
  });

  test('maps an authorization failure safely', async () => {
    const growthClient = { getGrowthSummary: jest.fn().mockResolvedValue({ ok: false, code: 'NOT_AUTHORIZED' }) } as unknown as GrowthClient;
    await expect(new GrowthEvaluationClient({ growthClient }).getEvaluations({ scope })).resolves.toMatchObject({ status: 'error', code: 'UNAUTHORIZED' });
  });

  test('passes cancellation to the child-scoped backend query', async () => {
    const controller = new AbortController();
    const growthClient = { getGrowthSummary: jest.fn().mockResolvedValue({ ok: true, status: 'unavailable', points: [] }) } as unknown as GrowthClient;

    await new GrowthEvaluationClient({ growthClient }).getEvaluations({ scope, signal: controller.signal });

    expect((growthClient.getGrowthSummary as jest.Mock)).toHaveBeenCalledWith({ scope, signal: controller.signal });
  });
});
