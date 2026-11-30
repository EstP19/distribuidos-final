import { FeedingStage, NutritionChildContext } from './nutrition-contracts';

export interface NutritionContextEvaluation {
  context: NutritionChildContext;
  feedingStage: FeedingStage;
  effectiveAgeMonths: number;
  hasAllergies: boolean;
}

export function evaluateFeedingStage(context: NutritionChildContext): FeedingStage {
  const age = context.isPremature && context.correctedAgeMonths !== undefined
    ? context.correctedAgeMonths
    : context.ageMonths;

  if (age < 6) {
    return 'EXCLUSIVE_BREASTFEEDING_OR_FORMULA';
  } else if (age >= 6 && age < 9) {
    return 'COMPLEMENTARY_FEEDING_START';
  } else if (age >= 9 && age < 12) {
    return 'TRANSITIONAL_FOODS';
  } else {
    return 'FAMILY_DIET_INTEGRATION';
  }
}

export function buildNutritionContextEvaluation(
  context: NutritionChildContext
): NutritionContextEvaluation {
  const effectiveAgeMonths =
    context.isPremature && context.correctedAgeMonths !== undefined
      ? context.correctedAgeMonths
      : context.ageMonths;

  const feedingStage = evaluateFeedingStage(context);

  return {
    context,
    feedingStage,
    effectiveAgeMonths,
    hasAllergies: context.declaredAllergies.length > 0,
  };
}
