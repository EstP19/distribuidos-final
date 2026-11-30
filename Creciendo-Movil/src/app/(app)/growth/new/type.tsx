import React from 'react';
import { useRouter } from 'expo-router';
import { MeasurementTypeScreenScreen } from '../../../../screens/growth/MeasurementTypeScreenScreen';
import { GrowthMeasurementType } from '../../../../modules/growth/growth-contracts';

export default function MeasurementTypeRoute(): React.JSX.Element {
  const router = useRouter();

  const handleSelectType = (type: GrowthMeasurementType) => {
    if (type === 'WEIGHT') {
      router.push('/(app)/growth/new/weight' as const);
    } else if (type === 'LENGTH_HEIGHT') {
      router.push('/(app)/growth/new/length-height' as const);
    } else {
      router.push('/(app)/growth/new/head-circumference' as const);
    }
  };

  return <MeasurementTypeScreenScreen onSelectType={handleSelectType} onCancel={() => router.back()} />;
}
