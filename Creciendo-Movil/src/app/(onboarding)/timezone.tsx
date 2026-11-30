import React from 'react';
import { useRouter } from 'expo-router';
import { TimezoneScreenScreen } from '../../screens/onboarding/TimezoneScreenScreen';
import { updateOnboardingDraft, getOnboardingDraft } from '../../modules/onboarding/onboarding-draft-store';

export default function TimezoneRoute() {
  const router = useRouter();
  const draft = getOnboardingDraft();

  return (
    <TimezoneScreenScreen
      initialTimezone={draft.timezone}
      onSelectTimezone={(timezone) => updateOnboardingDraft({ timezone })}
      onContinue={() => router.push('/(onboarding)/privacy-consent' as any)}
      onBack={() => router.back()}
    />
  );
}
