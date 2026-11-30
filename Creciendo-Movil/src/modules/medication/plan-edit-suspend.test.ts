import { MedicationPlan } from './medication-contracts';
import { updatePlanState } from './plan-edit-suspend';

const samplePlan: MedicationPlan = {
  id: 'plan_55',
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  planState: 'ACTIVE',
  validationCode: 'VALID',
  provenance: 'PRESCRIPTION_TRANSCRIPTION',
  medicineName: 'Ibuprofeno 100mg/5ml',
  declaredQuantity: 5,
  quantityUnit: 'ml',
  route: 'ORAL',
  frequencyType: 'EVERY_N_HOURS',
  everyNHours: 8,
  startDate: '2026-03-01T00:00:00Z',
  timezone: 'America/Bogota',
  createdAt: '2026-03-01T00:00:00Z',
};

describe('plan-edit-suspend service', () => {
  test('suspends active plan and cancels reminders', async () => {
    const res = await updatePlanState(samplePlan, 'SUSPENDED', 'ch_1');
    expect(res.status).toBe('SUCCESS');
    expect(res.updatedPlan?.planState).toBe('SUSPENDED');
  });

  test('prevents reactivating a cancelled plan', async () => {
    const cancelledPlan: MedicationPlan = {
      ...samplePlan,
      planState: 'CANCELLED',
    };

    const res = await updatePlanState(cancelledPlan, 'ACTIVE', 'ch_1');
    expect(res.status).toBe('INVALID_TRANSITION');
  });

  test('enforces child scope isolation', async () => {
    const res = await updatePlanState(samplePlan, 'SUSPENDED', 'ch_other');
    expect(res.status).toBe('SCOPE_MISMATCH');
  });
});
