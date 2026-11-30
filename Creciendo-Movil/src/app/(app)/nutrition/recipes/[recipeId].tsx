import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { RecipeGuidance } from '../../../../modules/nutrition/nutrition-contracts';
import { RecipeDetailScreenScreen } from '../../../../screens/nutrition/RecipeDetailScreenScreen';

const sampleRecipe: RecipeGuidance = {
  id: 'rec_1',
  title: 'Puré Suave de Aguacate y Plátano',
  minAgeMonths: 6,
  feedingMethod: 'TRADITIONAL_PURÉE',
  ingredients: ['1/2 aguacate maduro', '1/2 plátano maduro'],
  textureDescription: 'Puré suave y sedoso sin grumos.',
  chokingSafetyNotes: 'Asegure textura cremosa sin trozos duros.',
  sourceVersion: 'v1.0.0-co',
};

export default function RecipeDetailRoute(): React.JSX.Element {
  const { recipeId } = useLocalSearchParams<{ recipeId: string }>();

  const recipe = recipeId === 'rec_1' ? sampleRecipe : sampleRecipe;

  return <RecipeDetailScreenScreen recipe={recipe} />;
}
