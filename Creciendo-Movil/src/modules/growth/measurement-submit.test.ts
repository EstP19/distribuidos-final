import type { ActiveChildScope } from '../dashboard/active-child-state';
import type { CreateGrowthMeasurementResult, GrowthClient } from './growth-client';
import { MeasurementSubmitClient } from './measurement-submit';

const scope: ActiveChildScope = {
  guardianId: '00000000-0000-4000-8000-000000000001',
  careSpaceId: '00000000-0000-4000-8000-000000000010',
  childId: '00000000-0000-4000-8000-000000000011',
  childFirstName: 'A',
  contextToken: 'signed-context',
  updatedAt: '2026-08-30T12:00:00.000Z',
};

const backendMeasurement = {
  id: '00000000-0000-4000-8000-000000000021',
  measurementType: 'weight' as const,
  value: '5.400',
  unit: 'kg' as const,
  occurredAt: '2026-08-30T12:00:00.000Z',
  localDate: '2026-08-30',
  timeZone: 'America/Bogota',
  measurementMethod: 'digital_scale' as const,
  provenanceType: 'guardian' as const,
  sourceNote: null,
};

function client(result: CreateGrowthMeasurementResult = { ok: true as const, outcome: 'created' as const, measurement: backendMeasurement, assessment: { status: 'rule_unavailable' as const, reason: 'APPROVAL_UNAVAILABLE' as const, indicator: null, ageBasis: null, ageDays: null, zScore: null, percentile: null } }) {
  return {
    createMeasurement: jest.fn().mockResolvedValue(result),
  } as unknown as GrowthClient;
}

const validRequest = {
  childId: scope.childId,
  careSpaceId: scope.careSpaceId,
  measurementType: 'WEIGHT' as const,
  value: '5.400',
  unit: 'kg' as const,
  measuredAt: '2026-08-30T12:00:00.000Z',
  source: 'GUARDIAN_OBSERVATION' as const,
};

describe('MeasurementSubmitClient', () => {
  test('delegates confirmed capture to Agent Trujillo and preserves the returned decimal lexeme', async () => {
    const growthClient = client();
    const result = await new MeasurementSubmitClient({ growthClient }).submitMeasurement(validRequest, { scope, idempotencyKey: 'key_123' });

    expect(result).toMatchObject({ status: 'success', measurement: { id: backendMeasurement.id, value: '5.400', childId: scope.childId, careSpaceId: scope.careSpaceId } });
    expect((growthClient.createMeasurement as jest.Mock)).toHaveBeenCalledWith(expect.objectContaining({ scope, idempotencyKey: 'key_123', request: expect.objectContaining({ measurementType: 'weight', value: '5.400', unit: 'kg' }) }));
  });

  test('returns unauthorized without an active signed child context and does not fabricate a record', async () => {
    const growthClient = client();
    const result = await new MeasurementSubmitClient({ growthClient }).submitMeasurement(validRequest);
    expect(result).toEqual({ status: 'error', code: 'UNAUTHORIZED', message: 'Acceso no autorizado o contexto de niño inválido.' });
    expect((growthClient.createMeasurement as jest.Mock)).not.toHaveBeenCalled();
  });

  test('does not apply a mobile extreme-value rule', async () => {
    const growthClient = client();
    const result = await new MeasurementSubmitClient({ growthClient }).submitMeasurement({ ...validRequest, value: 30 }, { scope, isConfirmedExtreme: false });
    expect(result.status).toBe('success');
  });

  test('maps backend failure without inserting a local success', async () => {
    const growthClient = client({ ok: false, code: 'SERVICE_UNAVAILABLE' });
    const result = await new MeasurementSubmitClient({ growthClient }).submitMeasurement(validRequest, { scope });
    expect(result).toMatchObject({ status: 'error', code: 'EVALUATION_FAILED' });
  });

  test('reuses the generated idempotency key after a transient failure', async () => {
    const growthClient = {
      createMeasurement: jest.fn()
        .mockResolvedValueOnce({ ok: false, code: 'NETWORK_ERROR' })
        .mockResolvedValueOnce({ ok: true, outcome: 'idempotent_replay' as const, measurement: backendMeasurement, assessment: { status: 'rule_unavailable' as const, reason: 'APPROVAL_UNAVAILABLE' as const, indicator: null, ageBasis: null, ageDays: null, zScore: null, percentile: null } }),
    } as unknown as GrowthClient;
    const submitClient = new MeasurementSubmitClient({ growthClient });

    await submitClient.submitMeasurement(validRequest, { scope });
    const retry = await submitClient.submitMeasurement(validRequest, { scope });
    const calls = (growthClient.createMeasurement as jest.Mock).mock.calls;

    expect(retry).toMatchObject({ status: 'success', measurement: { id: backendMeasurement.id } });
    expect(calls[0][0].idempotencyKey).toBe(calls[1][0].idempotencyKey);
  });
});
