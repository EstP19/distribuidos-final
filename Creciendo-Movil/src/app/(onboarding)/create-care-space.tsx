import React from 'react';
import { useRouter } from 'expo-router';
import { CreateCareSpaceScreenScreen } from '../../screens/onboarding/CreateCareSpaceScreenScreen';
import { updateOnboardingDraft, getOnboardingDraft } from '../../modules/onboarding/onboarding-draft-store';

export default function CreateCareSpaceRoute() {
  const router = useRouter();

  return (
    <CreateCareSpaceScreenScreen
      initialCareSpaceName={getOnboardingDraft().careSpaceName}
      onSubmitCareSpaceName={(name) => updateOnboardingDraft({ careSpaceName: name })}
      onContinue={() => router.push('/(onboarding)/guardian-relationship' as any)}
      onBack={() => router.back()}
    />
  );
}

