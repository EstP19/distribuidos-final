import React from 'react';
import { useRouter } from 'expo-router';
import { CountryOfCareScreenScreen } from '../../screens/onboarding/CountryOfCareScreenScreen';
import { updateOnboardingDraft, getOnboardingDraft } from '../../modules/onboarding/onboarding-draft-store';

export default function CountryOfCareRoute() {
  const router = useRouter();
  const draft = getOnboardingDraft();

  return (
    <CountryOfCareScreenScreen
      initialCountry={draft.country ? draft.country : undefined}
      initialTimezone={draft.timezone ? draft.timezone : undefined}
      onSelectCountry={(country) => updateOnboardingDraft({ country })}
      onSelectTimezone={(timezone) => updateOnboardingDraft({ timezone })}
      onContinue={() => router.push('/(onboarding)/privacy-consent' as any)}
      onBack={() => router.canGoBack() ? router.back() : router.replace('/(onboarding)/welcome')}
    />
  );
}

