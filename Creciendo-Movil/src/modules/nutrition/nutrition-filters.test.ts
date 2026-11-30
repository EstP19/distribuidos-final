import { RecipeGuidance } from './nutrition-contracts';
import { filterRecipesByAllergiesAndPreferences } from './nutrition-filters';

const sampleRecipes: RecipeGuidance[] = [
  {
    id: 'r_1',
    title: 'Puré de Manzana y Pera',
    minAgeMonths: 6,
    feedingMethod: 'TRADITIONAL_PURÉE',
    ingredients: ['Manzana hervida', 'Pera madura'],
    textureDescription: 'Puré suave',
    chokingSafetyNotes: 'Sin piel',
    sourceVersion: 'v1.0.0',
  },
  {
    id: 'r_2',
    title: 'Avena con Maní y Leche de Vaca',
    minAgeMonths: 8,
    feedingMethod: 'MIXED',
    ingredients: ['Hojuelas de avena', 'Mantequilla de maní', 'Leche entera'],
    textureDescription: 'Papilla cremosa',
    chokingSafetyNotes: 'Pasta diluida',
    allergenWarning: 'Maní, Lácteo',
    sourceVersion: 'v1.0.0',
  },
];

describe('nutrition-filters engine', () => {
  test('allows safe recipes when no allergies declared', () => {
    const res = filterRecipesByAllergiesAndPreferences(sampleRecipes, []);
    expect(res.allowedRecipes.length).toBe(2);
    expect(res.excludedRecipes.length).toBe(0);
  });

  test('excludes recipe matching declared allergy in allergenWarning or ingredients (fail-closed)', () => {
    const res = filterRecipesByAllergiesAndPreferences(sampleRecipes, ['Maní']);

    expect(res.allowedRecipes.length).toBe(1);
    expect(res.allowedRecipes[0].id).toBe('r_1');
    expect(res.excludedRecipes.length).toBe(1);
    expect(res.excludedRecipes[0].recipe.id).toBe('r_2');
    expect(res.excludedRecipes[0].reason).toMatch(/Contiene alérgeno declarado/);
  });
});
