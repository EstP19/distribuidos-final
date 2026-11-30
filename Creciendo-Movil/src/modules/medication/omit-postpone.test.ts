import { omitIntakeRecord, postponeIntakeRecord } from './omit-postpone';

describe('omit-postpone service', () => {
  test('omitIntakeRecord marks intake as OMITTED safely', async () => {
    const result = await omitIntakeRecord(
      {
        recordId: 'rec_1',
        planId: 'plan_1',
        childId: 'ch_active',
        reason: 'El niño estaba durmiendo',
        idempotencyKey: 'idem_omit_1',
      },
      'ch_active'
    );

    expect(result.status).toBe('SUCCESS');
    expect(result.updatedRecord?.status).toBe('OMITTED');
    expect(result.updatedRecord?.notes).toBe('El niño estaba durmiendo');
  });

  test('postponeIntakeRecord validates postponed time and marks as POSTPONED', async () => {
    const invalidRes = await postponeIntakeRecord(
      {
        recordId: 'rec_1',
        planId: 'plan_1',
        childId: 'ch_active',
        idempotencyKey: 'idem_post_1',
      },
      'ch_active'
    );
    expect(invalidRes.status).toBe('INVALID_INPUT');

    const validRes = await postponeIntakeRecord(
      {
        recordId: 'rec_1',
        planId: 'plan_1',
        childId: 'ch_active',
        postponedUntilIso: '2026-03-01T10:00:00Z',
        idempotencyKey: 'idem_post_1',
      },
      'ch_active'
    );

    expect(validRes.status).toBe('SUCCESS');
    expect(validRes.updatedRecord?.status).toBe('POSTPONED');
    expect(validRes.updatedRecord?.scheduledAt).toBe('2026-03-01T10:00:00Z');
  });

  test('enforces child scope isolation on both omit and postpone actions', async () => {
    const omitRes = await omitIntakeRecord(
      {
        recordId: 'rec_1',
        planId: 'plan_1',
        childId: 'ch_other',
        idempotencyKey: 'idem_omit_2',
      },
      'ch_active'
    );
    expect(omitRes.status).toBe('SCOPE_MISMATCH');

    const postRes = await postponeIntakeRecord(
      {
        recordId: 'rec_1',
        planId: 'plan_1',
        childId: 'ch_other',
        postponedUntilIso: '2026-03-01T10:00:00Z',
        idempotencyKey: 'idem_post_2',
      },
      'ch_active'
    );
    expect(postRes.status).toBe('SCOPE_MISMATCH');
  });
});
