import React from 'react';
import { useRouter } from 'expo-router';
import { CareSpaceChoiceScreenScreen } from '../../screens/onboarding/CareSpaceChoiceScreenScreen';

export default function CareSpaceRoute() {
  const router = useRouter();

  return (
    <CareSpaceChoiceScreenScreen
      onContinue={() => router.push('/(onboarding)/create-care-space' as any)}
      onBack={() => router.back()}
    />
  );
}
