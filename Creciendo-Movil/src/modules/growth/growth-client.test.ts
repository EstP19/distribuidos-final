import { GrowthClient } from './growth-client';
import type { ActiveChildScope } from '../dashboard/active-child-state';

const scope: ActiveChildScope = {
  guardianId: '00000000-0000-4000-8000-000000000001',
  careSpaceId: '00000000-0000-4000-8000-000000000010',
  childId: '00000000-0000-4000-8000-000000000011',
  childFirstName: 'A',
  contextToken: 'signed-context',
  updatedAt: '2026-08-30T12:00:00.000Z',
};

const measurementResponse = {
  id: '00000000-0000-4000-8000-000000000021',
  measurementType: 'weight',
  value: '5.400',
  unit: 'kg',
  occurredAt: '2026-08-30T12:00:00.000Z',
  localDate: '2026-08-30',
  timeZone: 'America/Bogota',
  measurementMethod: 'digital_scale',
  provenanceType: 'guardian',
  sourceNote: null,
};

function createTransport() {
  return {
    post: jest.fn().mockResolvedValue({
      version: 'creciendo.anthropometry.v1',
      requestId: 'request-1',
      outcome: 'created',
      measurement: measurementResponse,
      assessment: {
        status: 'rule_unavailable',
        reason: 'APPROVAL_UNAVAILABLE',
        indicator: null,
        ageBasis: null,
        ageDays: null,
        zScore: null,
        percentile: null,
      },
    }),
    get: jest.fn().mockResolvedValue({
      version: 'creciendo.anthropometry.v1',
      requestId: 'request-2',
      measurements: [measurementResponse],
      nextCursor: null,
    }),
  };
}

describe('GrowthClient', () => {
  test('sends a confirmed measurement through Agent Trujillo and preserves decimal lexemes', async () => {
    const transport = createTransport();
    const client = new GrowthClient({
      transport,
      getSession: () => ({ accessToken: 'token', guardianId: scope.guardianId }),
    });

    const result = await client.createMeasurement({
      scope,
      idempotencyKey: 'growth-create-1',
      request: {
        measurementType: 'weight',
        value: '5.400',
        unit: 'kg',
        occurredAt: measurementResponse.occurredAt,
        measurementMethod: 'digital_scale',
        provenanceType: 'guardian',
      },
    });

    expect(result).toEqual(expect.objectContaining({ ok: true, outcome: 'created' }));
    expect(result.ok && result.measurement.value).toBe('5.400');
    expect(result.ok && result.assessment.status).toBe('rule_unavailable');
    expect(transport.post).toHaveBeenCalledWith('/creciendo/v1/anthropometry', expect.objectContaining({
      version: 'creciendo.anthropometry.v1',
      confirmed: true,
      measurement: expect.objectContaining({ value: '5.400' }),
    }), expect.objectContaining({
      token: 'token',
      idempotencyKey: 'growth-create-1',
      headers: { 'X-Child-Context': scope.contextToken },
    }));
  });

  test('fails closed without active child context and never calls the transport', async () => {
    const transport = createTransport();
    const client = new GrowthClient({
      transport,
      getSession: () => ({ accessToken: 'token', guardianId: scope.guardianId }),
    });

    await expect(client.listMeasurements({ scope: { ...scope, contextToken: undefined } })).resolves.toEqual({ ok: false, code: 'NOT_AUTHORIZED' });
    expect(transport.get).not.toHaveBeenCalled();
  });

  test('lists only a validated backend response for the active child', async () => {
    const transport = createTransport();
    const client = new GrowthClient({
      transport,
      getSession: () => ({ accessToken: 'token', guardianId: scope.guardianId }),
    });

    await expect(client.listMeasurements({ scope })).resolves.toEqual({
      ok: true,
      measurements: [measurementResponse],
      nextCursor: null,
    });
  });

  test('represents missing clinical approval explicitly instead of fabricating evaluation values', async () => {
    const transport = createTransport();
    transport.get.mockResolvedValueOnce({ version: 'creciendo.growth-summary.v1', requestId: 'request-3', status: 'unavailable', code: 'RULE_UNAVAILABLE', points: [] });
    const client = new GrowthClient({
      transport,
      getSession: () => ({ accessToken: 'token', guardianId: scope.guardianId }),
    });

    await expect(client.getGrowthSummary({ scope })).resolves.toEqual({ ok: true, status: 'unavailable', points: [] });
  });

  test('preserves a ready backend summary and its provenance without recalculation', async () => {
    const transport = createTransport();
    transport.get.mockResolvedValueOnce({
      version: 'creciendo.growth-summary.v1',
      requestId: 'request-4',
      status: 'ready',
      code: null,
      points: [{
        occurredAt: measurementResponse.occurredAt,
        measurementType: 'weight',
        value: '5.400',
        unit: 'kg',
        indicator: 'weight_for_age',
        ageBasis: 'chronological',
        ageDays: 180,
        status: 'calculated',
        zScore: '0.12',
        percentile: '54.78',
        interpretation: 'within_expected',
        warnings: [],
        provenance: {
          standardKey: 'growth.who_2006',
          standardVersion: '2006.1',
          referenceCode: 'WHO_CHILD_GROWTH',
          citationHandle: 'citation:v1:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
        },
      }],
    });
    const client = new GrowthClient({
      transport,
      getSession: () => ({ accessToken: 'token', guardianId: scope.guardianId }),
    });

    await expect(client.getGrowthSummary({ scope })).resolves.toEqual(expect.objectContaining({
      ok: true,
      status: 'ready',
      points: [expect.objectContaining({ value: '5.400', zScore: '0.12', percentile: '54.78' })],
    }));
  });
});
