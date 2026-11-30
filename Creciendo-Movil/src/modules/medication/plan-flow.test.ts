import {
  createInitialDraft,
  draftToMedicationPlan,
  validatePlanDraft,
} from './plan-flow';

describe('plan-flow state machine', () => {
  test('createInitialDraft initializes child scope and defaults', () => {
    const draft = createInitialDraft('ch_1', 'cs_1');
    expect(draft.childId).toBe('ch_1');
    expect(draft.careSpaceId).toBe('cs_1');
    expect(draft.timezone).toBe('America/Bogota');
  });

  test('validatePlanDraft identifies missing required fields', () => {
    const draft = createInitialDraft('ch_1', 'cs_1');
    const result = validatePlanDraft(draft);
    expect(result.isValid).toBe(false);
    expect(result.missingFields).toContain('medicineName');
    expect(result.missingFields).toContain('declaredQuantity');
  });

  test('draftToMedicationPlan creates valid MedicationPlan when draft is complete', () => {
    const completeDraft = {
      childId: 'ch_1',
      careSpaceId: 'cs_1',
      provenance: 'PRESCRIPTION_TRANSCRIPTION' as const,
      medicineName: 'Amoxicilina',
      declaredQuantity: 5,
      quantityUnit: 'ml',
      route: 'ORAL' as const,
      frequencyType: 'EVERY_N_HOURS' as const,
      everyNHours: 8,
      startDate: '2026-03-01T00:00:00Z',
      timezone: 'America/Bogota',
    };

    const plan = draftToMedicationPlan(completeDraft, 'plan_999');
    expect(plan).not.toBeNull();
    expect(plan?.id).toBe('plan_999');
    expect(plan?.medicineName).toBe('Amoxicilina');
    expect(plan?.planState).toBe('ACTIVE');
  });
});
