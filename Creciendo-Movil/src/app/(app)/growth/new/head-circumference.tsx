import React from 'react';
import { useRouter } from 'expo-router';
import { HeadCircumferenceScreenScreen } from '../../../../screens/growth/HeadCircumferenceScreenScreen';
import { MeasurementMethod, MeasurementUnit } from '../../../../modules/growth/growth-contracts';

export default function HeadCircumferenceRoute(): React.JSX.Element {
  const router = useRouter();

  const handleContinue = (val: string, unit: MeasurementUnit, method: MeasurementMethod) => {
    router.push({
      pathname: '/(app)/growth/new/context',
      params: { type: 'HEAD_CIRCUMFERENCE', value: String(val), unit, method },
    } as any);
  };

  return <HeadCircumferenceScreenScreen onContinue={handleContinue} onBack={() => router.back()} />;
}
