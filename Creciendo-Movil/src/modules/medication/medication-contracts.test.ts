import {
  parseMedicationIntakeRecord,
  parseMedicationPlan,
} from './medication-contracts';

describe('medication-contracts parsers', () => {
  test('parseMedicationPlan successfully parses valid plan', () => {
    const raw = {
      id: 'plan_123',
      childId: 'ch_1',
      careSpaceId: 'cs_1',
      medicineName: 'Acetaminofén Jabe',
      concentration: '120mg/5ml',
      declaredQuantity: 5,
      quantityUnit: 'ml',
      route: 'ORAL',
      frequencyType: 'EVERY_N_HOURS',
      everyNHours: 8,
      startDate: '2026-02-01T00:00:00Z',
      timezone: 'America/Bogota',
      provenance: 'PRESCRIPTION_TRANSCRIPTION',
      planState: 'ACTIVE',
      validationCode: 'VALID',
    };

    const parsed = parseMedicationPlan(raw);
    expect(parsed).not.toBeNull();
    expect(parsed?.medicineName).toBe('Acetaminofén Jabe');
    expect(parsed?.route).toBe('ORAL');
    expect(parsed?.validationCode).toBe('VALID');
  });

  test('parseMedicationPlan returns null on invalid route or state', () => {
    const invalidRoute = {
      id: 'plan_123',
      childId: 'ch_1',
      careSpaceId: 'cs_1',
      medicineName: 'Acetaminofén',
      declaredQuantity: 5,
      quantityUnit: 'ml',
      route: 'INVALID_ROUTE',
      frequencyType: 'EVERY_N_HOURS',
      startDate: '2026-02-01T00:00:00Z',
      timezone: 'America/Bogota',
      provenance: 'GUARDIAN_OBSERVATION',
      planState: 'ACTIVE',
      validationCode: 'VALID',
    };

    expect(parseMedicationPlan(invalidRoute)).toBeNull();
  });

  test('parseMedicationIntakeRecord parses valid intake', () => {
    const rawIntake = {
      id: 'intake_1',
      planId: 'plan_123',
      childId: 'ch_1',
      scheduledAt: '2026-02-01T08:00:00Z',
      status: 'TAKEN',
      actualIntakeAt: '2026-02-01T08:05:00Z',
    };

    const parsed = parseMedicationIntakeRecord(rawIntake);
    expect(parsed).not.toBeNull();
    expect(parsed?.status).toBe('TAKEN');
  });
});
