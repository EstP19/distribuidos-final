export type FeedingStage =
  | 'EXCLUSIVE_BREASTFEEDING_OR_FORMULA'
  | 'COMPLEMENTARY_FEEDING_START'
  | 'TRANSITIONAL_FOODS'
  | 'FAMILY_DIET_INTEGRATION';

export type FeedingMethod = 'TRADITIONAL_PURÉE' | 'BLW' | 'MIXED';

export interface NutritionChildContext {
  childId: string;
  careSpaceId: string;
  ageMonths: number;
  isPremature: boolean;
  correctedAgeMonths?: number;
  declaredAllergies: string[];
  countryOfCare: 'CO' | 'US';
  preferredFeedingMethod?: FeedingMethod;
}

export interface RecipeGuidance {
  id: string;
  title: string;
  minAgeMonths: number;
  feedingMethod: FeedingMethod;
  ingredients: string[];
  textureDescription: string;
  chokingSafetyNotes: string;
  allergenWarning?: string;
  sourceVersion: string;
}

export interface EducationalMenuIdea {
  id: string;
  title: string;
  minAgeMonths: number;
  maxAgeMonths: number;
  mealType: 'BREAKFAST' | 'LUNCH' | 'SNACK' | 'DINNER';
  sampleItems: string[];
  sourceVersion: string;
}

export function parseNutritionChildContext(data: unknown): NutritionChildContext | null {
  if (!data || typeof data !== 'object') return null;

  const obj = data as Record<string, unknown>;
  if (
    typeof obj.childId !== 'string' ||
    typeof obj.careSpaceId !== 'string' ||
    typeof obj.ageMonths !== 'number' ||
    typeof obj.isPremature !== 'boolean' ||
    !Array.isArray(obj.declaredAllergies) ||
    typeof obj.countryOfCare !== 'string'
  ) {
    return null;
  }

  if (obj.countryOfCare !== 'CO' && obj.countryOfCare !== 'US') return null;

  return {
    childId: obj.childId,
    careSpaceId: obj.careSpaceId,
    ageMonths: obj.ageMonths,
    isPremature: obj.isPremature,
    correctedAgeMonths: typeof obj.correctedAgeMonths === 'number' ? obj.correctedAgeMonths : undefined,
    declaredAllergies: obj.declaredAllergies as string[],
    countryOfCare: obj.countryOfCare,
    preferredFeedingMethod: typeof obj.preferredFeedingMethod === 'string' ? (obj.preferredFeedingMethod as FeedingMethod) : undefined,
  };
}

export function parseRecipeGuidance(data: unknown): RecipeGuidance | null {
  if (!data || typeof data !== 'object') return null;

  const obj = data as Record<string, unknown>;
  if (
    typeof obj.id !== 'string' ||
    typeof obj.title !== 'string' ||
    typeof obj.minAgeMonths !== 'number' ||
    typeof obj.feedingMethod !== 'string' ||
    !Array.isArray(obj.ingredients) ||
    typeof obj.textureDescription !== 'string' ||
    typeof obj.chokingSafetyNotes !== 'string' ||
    typeof obj.sourceVersion !== 'string'
  ) {
    return null;
  }

  const validMethods: FeedingMethod[] = ['TRADITIONAL_PURÉE', 'BLW', 'MIXED'];
  if (!validMethods.includes(obj.feedingMethod as FeedingMethod)) return null;

  return {
    id: obj.id,
    title: obj.title,
    minAgeMonths: obj.minAgeMonths,
    feedingMethod: obj.feedingMethod as FeedingMethod,
    ingredients: obj.ingredients as string[],
    textureDescription: obj.textureDescription,
    chokingSafetyNotes: obj.chokingSafetyNotes,
    allergenWarning: typeof obj.allergenWarning === 'string' ? obj.allergenWarning : undefined,
    sourceVersion: obj.sourceVersion,
  };
}
