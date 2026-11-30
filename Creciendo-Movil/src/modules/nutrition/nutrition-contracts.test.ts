import {
  parseNutritionChildContext,
  parseRecipeGuidance,
} from './nutrition-contracts';

describe('nutrition-contracts', () => {
  test('parses valid NutritionChildContext', () => {
    const raw = {
      childId: 'ch_1',
      careSpaceId: 'cs_1',
      ageMonths: 6,
      isPremature: false,
      declaredAllergies: ['MILK', 'EGG'],
      countryOfCare: 'CO',
      preferredFeedingMethod: 'BLW',
    };

    const parsed = parseNutritionChildContext(raw);
    expect(parsed).not.toBeNull();
    expect(parsed?.childId).toBe('ch_1');
    expect(parsed?.countryOfCare).toBe('CO');
    expect(parsed?.declaredAllergies).toEqual(['MILK', 'EGG']);
  });

  test('returns null for invalid NutritionChildContext', () => {
    expect(parseNutritionChildContext(null)).toBeNull();
    expect(parseNutritionChildContext({ countryOfCare: 'INVALID' })).toBeNull();
  });

  test('parses valid RecipeGuidance', () => {
    const raw = {
      id: 'rec_1',
      title: 'Pure de Aguacate y Platano',
      minAgeMonths: 6,
      feedingMethod: 'TRADITIONAL_PURÉE',
      ingredients: ['Aguacate suave', 'Plátano maduro'],
      textureDescription: 'Puré suave y cremoso sin grumos.',
      chokingSafetyNotes: 'Asegure consistencia homogénea antes de ofrecer.',
      sourceVersion: 'v1.0.0-co',
    };

    const parsed = parseRecipeGuidance(raw);
    expect(parsed).not.toBeNull();
    expect(parsed?.id).toBe('rec_1');
    expect(parsed?.sourceVersion).toBe('v1.0.0-co');
  });
});
