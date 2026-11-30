import React from 'react';
import { useRouter } from 'expo-router';
import { GestationalAgeScreenScreen } from '../../screens/onboarding/GestationalAgeScreenScreen';
import { updateOnboardingDraft, getOnboardingDraft } from '../../modules/onboarding/onboarding-draft-store';

export default function GestationalAgeRoute() {
  const router = useRouter();
  const draft = getOnboardingDraft();

  return (
    <GestationalAgeScreenScreen
      initialWeeks={draft.gestationalAgeWeeks || undefined}
      initialDays={draft.gestationalAgeDays ?? 0}
      onSubmitGestationalAge={(weeks, days) => updateOnboardingDraft({ gestationalAgeWeeks: weeks, gestationalAgeDays: days })}
      onContinue={() => router.push('/(onboarding)/allergies' as any)}
      onBack={() => router.back()}
    />
  );
}

