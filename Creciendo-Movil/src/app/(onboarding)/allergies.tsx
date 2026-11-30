import React from 'react';
import { useRouter } from 'expo-router';
import { AllergiesScreenScreen } from '../../screens/onboarding/AllergiesScreenScreen';
import { updateOnboardingDraft, getOnboardingDraft } from '../../modules/onboarding/onboarding-draft-store';

export default function AllergiesRoute() {
  const router = useRouter();
  const draft = getOnboardingDraft();

  return (
    <AllergiesScreenScreen
      initialSelectedIds={draft.allergies.length > 0 ? draft.allergies : undefined}
      onSubmitAllergies={(selectedIds) => updateOnboardingDraft({ allergies: selectedIds })}
      onContinue={() => router.push('/(onboarding)/review' as any)}
      onBack={() => router.back()}
    />
  );
}

