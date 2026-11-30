import { NutritionChildContext } from './nutrition-contracts';
import { buildNutritionContextEvaluation, evaluateFeedingStage } from './nutrition-context';

describe('nutrition-context service', () => {
  test('evaluates exclusive breastfeeding/formula stage for age under 6 months', () => {
    const ctx: NutritionChildContext = {
      childId: 'ch_1',
      careSpaceId: 'cs_1',
      ageMonths: 4,
      isPremature: false,
      declaredAllergies: [],
      countryOfCare: 'CO',
    };

    expect(evaluateFeedingStage(ctx)).toBe('EXCLUSIVE_BREASTFEEDING_OR_FORMULA');
  });

  test('uses corrected age for premature infant evaluation', () => {
    const ctx: NutritionChildContext = {
      childId: 'ch_2',
      careSpaceId: 'cs_1',
      ageMonths: 7,
      isPremature: true,
      correctedAgeMonths: 5,
      declaredAllergies: [],
      countryOfCare: 'CO',
    };

    const evaluation = buildNutritionContextEvaluation(ctx);
    expect(evaluation.effectiveAgeMonths).toBe(5);
    expect(evaluation.feedingStage).toBe('EXCLUSIVE_BREASTFEEDING_OR_FORMULA');
  });

  test('evaluates complementary feeding stage for 6-8 months', () => {
    const ctx: NutritionChildContext = {
      childId: 'ch_3',
      careSpaceId: 'cs_1',
      ageMonths: 7,
      isPremature: false,
      declaredAllergies: ['PEANUT'],
      countryOfCare: 'US',
    };

    const evaluation = buildNutritionContextEvaluation(ctx);
    expect(evaluation.feedingStage).toBe('COMPLEMENTARY_FEEDING_START');
    expect(evaluation.hasAllergies).toBe(true);
  });
});
