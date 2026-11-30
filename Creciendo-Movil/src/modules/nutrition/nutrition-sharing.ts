import { NutritionChildContext } from './nutrition-contracts';
import { buildNutritionContextEvaluation } from './nutrition-context';

export interface NutritionShareSummaryPayload {
  childId: string;
  careSpaceId: string;
  generatedAt: string;
  effectiveAgeMonths: number;
  feedingStage: string;
  countryOfCare: string;
  declaredAllergies: string[];
  disclaimer: string;
}

export function generateNutritionSharePayload(
  context: NutritionChildContext
): NutritionShareSummaryPayload {
  const evaluation = buildNutritionContextEvaluation(context);

  return {
    childId: context.childId,
    careSpaceId: context.careSpaceId,
    generatedAt: new Date().toISOString(),
    effectiveAgeMonths: evaluation.effectiveAgeMonths,
    feedingStage: evaluation.feedingStage,
    countryOfCare: context.countryOfCare,
    declaredAllergies: context.declaredAllergies,
    disclaimer:
      'Resumen Educativo Nutricional Creciendo. Generado voluntariamente para consulta pediátrica o nutricional. No constituye prescripción médica ni diagnóstico.',
  };
}
