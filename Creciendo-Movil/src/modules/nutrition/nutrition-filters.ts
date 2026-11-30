import { RecipeGuidance } from './nutrition-contracts';

export interface FilterResult {
  allowedRecipes: RecipeGuidance[];
  excludedRecipes: Array<{
    recipe: RecipeGuidance;
    reason: string;
  }>;
}

export function filterRecipesByAllergiesAndPreferences(
  recipes: RecipeGuidance[],
  declaredAllergies: string[]
): FilterResult {
  const allowedRecipes: RecipeGuidance[] = [];
  const excludedRecipes: Array<{ recipe: RecipeGuidance; reason: string }> = [];

  const lowerAllergies = declaredAllergies.map((a) => a.toLowerCase());

  for (const recipe of recipes) {
    let isExcluded = false;
    let excludeReason = '';

    // Check allergen warning
    if (recipe.allergenWarning) {
      const warnLower = recipe.allergenWarning.toLowerCase();
      for (const allergy of lowerAllergies) {
        if (warnLower.includes(allergy)) {
          isExcluded = true;
          excludeReason = `Contiene alérgeno declarado: ${recipe.allergenWarning}`;
          break;
        }
      }
    }

    // Check ingredient list for declared allergies (fail closed if unknown or match)
    if (!isExcluded) {
      for (const ingredient of recipe.ingredients) {
        const ingLower = ingredient.toLowerCase();
        for (const allergy of lowerAllergies) {
          if (ingLower.includes(allergy)) {
            isExcluded = true;
            excludeReason = `Ingrediente "${ingredient}" coincide con alérgeno declarado "${allergy}"`;
            break;
          }
        }
        if (isExcluded) break;
      }
    }

    if (isExcluded) {
      excludedRecipes.push({ recipe, reason: excludeReason });
    } else {
      allowedRecipes.push(recipe);
    }
  }

  return { allowedRecipes, excludedRecipes };
}
