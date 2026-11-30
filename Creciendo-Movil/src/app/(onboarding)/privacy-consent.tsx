import React from 'react';
import { useRouter } from 'expo-router';
import { PrivacyConsentScreenScreen } from '../../screens/onboarding/PrivacyConsentScreenScreen';
import { updateOnboardingDraft, getOnboardingDraft } from '../../modules/onboarding/onboarding-draft-store';

export default function PrivacyConsentRoute() {
  const router = useRouter();
  const draft = getOnboardingDraft();

  return (
    <PrivacyConsentScreenScreen
      initialTermsAccepted={draft.privacyAccepted}
      initialMedicalAccepted={draft.privacyAccepted}
      onAcceptConsent={(accepted: boolean) => updateOnboardingDraft({ privacyAccepted: accepted })}
      onContinue={() => {
        updateOnboardingDraft({ privacyAccepted: true });
        router.push('/(onboarding)/care-space' as any);
      }}
      onBack={() => router.back()}
    />
  );
}


