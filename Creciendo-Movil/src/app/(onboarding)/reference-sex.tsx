import React from 'react';
import { useRouter } from 'expo-router';
import { ReferenceSexScreenScreen } from '../../screens/onboarding/ReferenceSexScreenScreen';
import { updateOnboardingDraft, getOnboardingDraft } from '../../modules/onboarding/onboarding-draft-store';

export default function ReferenceSexRoute() {
  const router = useRouter();

  return (
    <ReferenceSexScreenScreen
      initialReferenceSex={getOnboardingDraft().referenceSex || undefined}
      onSelectReferenceSex={(sex) => updateOnboardingDraft({ referenceSex: sex })}
      onContinue={() => router.push('/(onboarding)/prematurity' as any)}
      onBack={() => router.back()}
    />
  );
}


