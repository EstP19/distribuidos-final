import { MedicationPlan } from './medication-contracts';
import { reconcilePlanTimezone } from './timezone-reconciliation';

const samplePlan: MedicationPlan = {
  id: 'plan_77',
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  planState: 'ACTIVE',
  validationCode: 'VALID',
  provenance: 'PRESCRIPTION_TRANSCRIPTION',
  medicineName: 'Amoxicilina',
  declaredQuantity: 5,
  quantityUnit: 'ml',
  route: 'ORAL',
  frequencyType: 'EVERY_N_HOURS',
  everyNHours: 8,
  startDate: '2026-03-01T00:00:00Z',
  timezone: 'America/Bogota',
  createdAt: '2026-03-01T00:00:00Z',
};

describe('timezone-reconciliation service', () => {
  test('returns no-op when timezone is unchanged', async () => {
    const res = await reconcilePlanTimezone(samplePlan, 'America/Bogota');
    expect(res.requiresGuardianConfirmation).toBe(false);
    expect(res.reconciledPlan?.timezone).toBe('America/Bogota');
  });

  test('flags confirmation requirement when timezone differs', async () => {
    const res = await reconcilePlanTimezone(samplePlan, 'America/Santiago');
    expect(res.requiresGuardianConfirmation).toBe(true);
    expect(res.previousTimezone).toBe('America/Bogota');
    expect(res.currentTimezone).toBe('America/Santiago');
  });

  test('updates timezone and reschedules reminders when guardian confirms', async () => {
    const res = await reconcilePlanTimezone(samplePlan, 'America/Santiago', true);
    expect(res.requiresGuardianConfirmation).toBe(false);
    expect(res.reconciledPlan?.timezone).toBe('America/Santiago');
  });
});
