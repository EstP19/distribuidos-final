import React from 'react';
import { useRouter } from 'expo-router';
import { OnboardingSuccessScreenScreen } from '../../screens/onboarding/OnboardingSuccessScreenScreen';
import { getActiveChild } from '../../modules/platform/supabase-client';
import { resetOnboardingDraft } from '../../modules/onboarding/onboarding-draft-store';

export default function OnboardingCompleteRoute() {
  const router = useRouter();
  const activeChild = getActiveChild();

  return (
    <OnboardingSuccessScreenScreen
      childName={activeChild?.name}
      careSpaceName={activeChild?.careSpaceName}
      onClearDraft={resetOnboardingDraft}
      onGoToDashboard={() => {
        if (router.canGoBack()) router.dismissAll();
        router.replace('/(app)/(tabs)');
      }}
    />
  );
}

