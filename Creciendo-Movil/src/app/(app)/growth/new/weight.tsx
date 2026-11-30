import React from 'react';
import { useRouter } from 'expo-router';
import { WeightScreenScreen } from '../../../../screens/growth/WeightScreenScreen';

export default function WeightRoute(): React.JSX.Element {
  const router = useRouter();

  const handleContinue = (val: string, unit: string) => {
    router.push({
      pathname: '/(app)/growth/new/context',
      params: { type: 'WEIGHT', value: String(val), unit },
    } as any);
  };

  return <WeightScreenScreen onContinue={handleContinue} onBack={() => router.back()} />;
}
