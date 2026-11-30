import { markIntakeAsTaken } from './mark-taken';

describe('mark-taken service', () => {
  test('rejects request on child scope mismatch', async () => {
    const result = await markIntakeAsTaken(
      {
        recordId: 'rec_1',
        planId: 'plan_1',
        childId: 'ch_other',
        actualIntakeAt: '2026-03-01T08:05:00Z',
        idempotencyKey: 'idem_take_1',
      },
      'ch_active'
    );

    expect(result.status).toBe('SCOPE_MISMATCH');
    expect(result.updatedRecord).toBeUndefined();
  });

  test('successfully marks intake as TAKEN on matching child scope', async () => {
    const result = await markIntakeAsTaken(
      {
        recordId: 'rec_1',
        planId: 'plan_1',
        childId: 'ch_active',
        actualIntakeAt: '2026-03-01T08:05:00Z',
        idempotencyKey: 'idem_take_1',
      },
      'ch_active'
    );

    expect(result.status).toBe('SUCCESS');
    expect(result.updatedRecord?.status).toBe('TAKEN');
    expect(result.updatedRecord?.actualIntakeAt).toBe('2026-03-01T08:05:00Z');
  });
});
