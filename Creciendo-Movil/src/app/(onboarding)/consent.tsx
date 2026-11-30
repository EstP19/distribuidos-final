import React from 'react';
import { useRouter } from 'expo-router';
import { ConsentOverviewScreenScreen } from '../../screens/onboarding/ConsentOverviewScreenScreen';
import { updateOnboardingDraft, getOnboardingDraft } from '../../modules/onboarding/onboarding-draft-store';

export default function ConsentOverviewRoute() {
  const router = useRouter();

  return (
    <ConsentOverviewScreenScreen
      onContinue={() => {
        updateOnboardingDraft({ consentsAccepted: true });
        router.push('/(onboarding)/care-space' as any);
      }}
      onBack={() => router.back()}
    />
  );
}

