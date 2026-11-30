import React from 'react';
import { useRouter } from 'expo-router';
import { RecipeGuidance } from '../../../../modules/nutrition/nutrition-contracts';
import { RecipeListScreenScreen } from '../../../../screens/nutrition/RecipeListScreenScreen';

const sampleRecipes: RecipeGuidance[] = [
  {
    id: 'rec_1',
    title: 'Puré Suave de Aguacate y Plátano',
    minAgeMonths: 6,
    feedingMethod: 'TRADITIONAL_PURÉE',
    ingredients: ['1/2 aguacate maduro', '1/2 plátano maduro'],
    textureDescription: 'Puré suave y sedoso sin grumos.',
    chokingSafetyNotes: 'Asegure textura cremosa sin trozos duros.',
    sourceVersion: 'v1.0.0-co',
  },
  {
    id: 'rec_2',
    title: 'Bastones de Camote al Vapor',
    minAgeMonths: 6,
    feedingMethod: 'BLW',
    ingredients: ['1 camote / batata'],
    textureDescription: 'Bastones suaves que se aplastan fácilmente entre los dedos.',
    chokingSafetyNotes: 'Cortar del tamaño del dedo del adulto.',
    sourceVersion: 'v1.0.0-co',
  },
];

export default function RecipeListRoute(): React.JSX.Element {
  const router = useRouter();

  return (
    <RecipeListScreenScreen
      recipes={sampleRecipes}
      onSelectRecipe={(recipeId) => router.push(`/(app)/nutrition/recipes/${recipeId}` as any)}
    />
  );
}
