import React from 'react';
import { useRouter } from 'expo-router';
import { WelcomeScreenScreen } from '../../screens/onboarding/WelcomeScreenScreen';

export default function OnboardingWelcomeRoute() {
  const router = useRouter();

  return (
    <WelcomeScreenScreen
      onContinue={() => router.push('/(auth)/sign-up' as any)}
    />
  );
}
