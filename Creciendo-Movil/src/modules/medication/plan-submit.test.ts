import { MedicationPlanDraft } from './plan-flow';
import { submitMedicationPlan } from './plan-submit';

describe('plan-submit service', () => {
  test('returns INVALID_DRAFT when required draft fields are missing', async () => {
    const incompleteDraft: MedicationPlanDraft = {
      childId: 'ch_1',
    };

    const result = await submitMedicationPlan(incompleteDraft, 'idem_123');
    expect(result.status).toBe('INVALID_DRAFT');
    expect(result.plan).toBeUndefined();
  });

  test('submits plan idempotently on complete draft', async () => {
    const completeDraft: MedicationPlanDraft = {
      childId: 'ch_1',
      careSpaceId: 'cs_1',
      provenance: 'PRESCRIPTION_TRANSCRIPTION',
      medicineName: 'Acetaminofén',
      declaredQuantity: 5,
      quantityUnit: 'ml',
      route: 'ORAL',
      frequencyType: 'EVERY_N_HOURS',
      everyNHours: 8,
      startDate: '2026-03-01T00:00:00Z',
    };

    const result = await submitMedicationPlan(completeDraft, 'idem_123');
    expect(result.status).toBe('SUCCESS');
    expect(result.idempotencyKey).toBe('idem_123');
    expect(result.plan?.medicineName).toBe('Acetaminofén');
  });
});
