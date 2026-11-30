import { AnthropometryMeasurement, GrowthEvaluationResult } from './growth-contracts';
import { createExtremeChangeConfirmation } from './extreme-change-confirmation';

const sampleMeasurement: AnthropometryMeasurement = {
  id: 'm_extreme',
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  measurementType: 'WEIGHT',
  value: 18.5,
  unit: 'kg',
  measuredAt: '2026-03-01T10:00:00Z',
  source: 'GUARDIAN_OBSERVATION',
};

const sampleEvaluation: GrowthEvaluationResult = {
  measurementId: 'm_extreme',
  childId: 'ch_1',
  measurementType: 'WEIGHT',
  value: 18.5,
  unit: 'kg',
  ageInfo: {
    chronologicalAgeMonths: 6,
    isPremature: false,
  },
  standard: 'WHO_2006',
  zScore: 4.2,
  percentile: 99.9,
  categoryLabel: 'Alerta: Cambio extremo de peso',
  isExtremeValue: true,
  evaluatedAt: '2026-03-01T10:05:00Z',
};

describe('createExtremeChangeConfirmation', () => {
  test('confirms value as entered by guardian', () => {
    const workflow = createExtremeChangeConfirmation(sampleMeasurement, sampleEvaluation);
    const result = workflow.confirmValueAsEntered();

    expect(result.isConfirmedByGuardian).toBe(true);
    expect(result.measurement.id).toBe('m_extreme');
  });

  test('returns pediatrician recommendation text without diagnostic claims', () => {
    const workflow = createExtremeChangeConfirmation(sampleMeasurement, sampleEvaluation);
    const text = workflow.getPediatricianRecommendation();

    expect(text).toContain('consulte con su pediatra');
    expect(text).not.toContain('diagnóstico');
  });

  test('editValue resets confirmation state', () => {
    const workflow = createExtremeChangeConfirmation(sampleMeasurement, sampleEvaluation);
    const res = workflow.editValue();
    expect(res).toBeNull();
  });
});
