import React from 'react';
import { useRouter } from 'expo-router';
import { LengthHeightScreenScreen } from '../../../../screens/growth/LengthHeightScreenScreen';
import { MeasurementMethod, MeasurementUnit } from '../../../../modules/growth/growth-contracts';

export default function LengthHeightRoute(): React.JSX.Element {
  const router = useRouter();

  const handleContinue = (val: string, unit: MeasurementUnit, method: MeasurementMethod) => {
    router.push({
      pathname: '/(app)/growth/new/context',
      params: { type: 'LENGTH_HEIGHT', value: String(val), unit, method },
    } as any);
  };

  return <LengthHeightScreenScreen onContinue={handleContinue} onBack={() => router.back()} />;
}
