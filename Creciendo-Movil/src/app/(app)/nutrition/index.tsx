import React from 'react';
import { useRouter } from 'expo-router';
import { NutritionChildContext } from '../../../modules/nutrition/nutrition-contracts';
import { NutritionHomeScreenScreen } from '../../../screens/nutrition/NutritionHomeScreenScreen';

export default function NutritionIndexRoute(): React.JSX.Element {
  const router = useRouter();

  const childContext: NutritionChildContext = {
    childId: 'ch_default',
    careSpaceId: 'cs_default',
    ageMonths: 7,
    isPremature: false,
    declaredAllergies: [],
    countryOfCare: 'CO',
  };

  return (
    <NutritionHomeScreenScreen
      childContext={childContext}
      onNavigateStage={() => router.push('/(app)/nutrition/stage' as any)}
      onNavigateTraditional={() => router.push('/(app)/nutrition/traditional' as any)}
      onNavigateBlw={() => router.push('/(app)/nutrition/blw' as any)}
      onNavigateRecipes={() => router.push('/(app)/nutrition/recipes' as any)}
      onNavigateSafety={() => router.push('/(app)/nutrition/safety' as any)}
    />
  );
}
