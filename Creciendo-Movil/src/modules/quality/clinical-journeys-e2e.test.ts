import { runClinicalJourneysE2eTest } from './clinical-journeys-e2e';

describe('ClinicalJourneysE2e (CR-14-18)', () => {
  test('proves end-to-end clinical observation entry and non-diagnostic boundary enforcement', () => {
    const report = runClinicalJourneysE2eTest({
      childId: 'c-child-1',
      weightKg: 10.2,
      heightCm: 76.5,
    });

    expect(report.growthRecorded).toBe(true);
    expect(report.vaccinationStatusChecked).toBe(true);
    expect(report.medicationReminderCreated).toBe(true);
    expect(report.hasClientCalculatedDiagnosis).toBe(false);
  });
});
