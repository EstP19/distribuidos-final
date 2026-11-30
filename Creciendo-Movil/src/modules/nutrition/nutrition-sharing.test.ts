import { NutritionChildContext } from './nutrition-contracts';
import { generateNutritionSharePayload } from './nutrition-sharing';

const sampleCtx: NutritionChildContext = {
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  ageMonths: 7,
  isPremature: true,
  correctedAgeMonths: 5,
  declaredAllergies: ['MILK'],
  countryOfCare: 'CO',
};

describe('nutrition-sharing service', () => {
  test('generates child-scoped nutrition share payload with disclaimer and corrected age', () => {
    const payload = generateNutritionSharePayload(sampleCtx);

    expect(payload.childId).toBe('ch_1');
    expect(payload.careSpaceId).toBe('cs_1');
    expect(payload.effectiveAgeMonths).toBe(5);
    expect(payload.feedingStage).toBe('EXCLUSIVE_BREASTFEEDING_OR_FORMULA');
    expect(payload.declaredAllergies).toEqual(['MILK']);
    expect(payload.disclaimer).toMatch(/Resumen Educativo Nutricional Creciendo/);
  });
});
