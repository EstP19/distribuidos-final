import React from 'react';
import { NutritionChildContext } from '../../../modules/nutrition/nutrition-contracts';
import { AgeStageScreenScreen } from '../../../screens/nutrition/AgeStageScreenScreen';

export default function AgeStageRoute(): React.JSX.Element {
  const childContext: NutritionChildContext = {
    childId: 'ch_default',
    careSpaceId: 'cs_default',
    ageMonths: 7,
    isPremature: false,
    declaredAllergies: [],
    countryOfCare: 'CO',
  };

  return <AgeStageScreenScreen childContext={childContext} />;
}
