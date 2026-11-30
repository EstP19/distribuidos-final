import { CreciendoDashboardClient } from './dashboard-client';
import { getSupabaseClient, resetSupabaseClientInstance } from '../platform/supabase-client';
import type { ActiveChildScope } from './active-child-state';

const scope: ActiveChildScope = { guardianId: '00000000-0000-4000-8000-000000000001', careSpaceId: '00000000-0000-4000-8000-000000000010', childId: '00000000-0000-4000-8000-000000000011', childFirstName: 'A', contextToken: 'signed-context', updatedAt: '2026-08-29T16:00:00.000Z' };
const response = {
  version: 'creciendo.dashboard.v1', requestId: 'dashboard-test', scopeVersion: 'authorized-child-scope.v1',
  child: { childId: scope.childId, displayName: 'A', birthDate: '2020-01-02', countryOfCare: 'CO', timeZone: 'America/Bogota' },
  nextActions: [], growth: { lastWeightKg: null, lastHeightCm: null, measuredAt: null },
  immunization: { pendingCount: 0, nextDueDate: null }, medication: { activePlanCount: 0 }, development: { recentObservationCount: 0 }, nutrition: { stageLabel: null }, generatedAt: '2026-08-29T16:00:00.000Z',
};

describe('dashboard-client module', () => {
  beforeEach(() => { resetSupabaseClientInstance(); getSupabaseClient().setSession({ accessToken: 'token', refreshToken: 'refresh', expiresAt: Date.now() + 60_000, guardianId: scope.guardianId }); });

  test('requests the backend projection with the signed child context', async () => {
    const get = jest.fn().mockResolvedValue(response);
    const result = await new CreciendoDashboardClient({ httpClient: { get } }).fetchDashboard({ scope });
    expect(result.status).toBe('success');
    expect(get).toHaveBeenCalledWith('/creciendo/v1/dashboard', expect.objectContaining({ token: 'token', headers: { 'X-Child-Context': 'signed-context' } }));
    if (result.status === 'success') expect(result.projection.childSummary.name).toBe('A');
  });

  test('rejects a response for another child before rendering it', async () => {
    const get = jest.fn().mockResolvedValue({ ...response, child: { ...response.child, childId: '00000000-0000-4000-8000-000000000012' } });
    const result = await new CreciendoDashboardClient({ httpClient: { get } }).fetchDashboard({ scope });
    expect(result).toMatchObject({ status: 'error', code: 'INVALID_RESPONSE' });
  });

  test('accepts valid UTC timestamps with offsets and normalizes fractional precision', async () => {
    const get = jest.fn().mockResolvedValue({
      ...response,
      growth: { ...response.growth, lastWeightKg: 12.5, measuredAt: '2026-08-29T16:00:00.123456+00:00' },
    });
    const result = await new CreciendoDashboardClient({ httpClient: { get } }).fetchDashboard({ scope });
    expect(result.status).toBe('success');
    if (result.status === 'success') expect(result.projection.growthPreview.measuredAt).toBe('2026-08-29T16:00:00.123Z');
  });

  test('fails closed without a signed context', async () => {
    const result = await new CreciendoDashboardClient({ httpClient: { get: jest.fn() } }).fetchDashboard({ scope: { ...scope, contextToken: undefined } });
    expect(result).toMatchObject({ status: 'error', code: 'EXPIRED_CONTEXT' });
  });
});
