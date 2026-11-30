import React from 'react';
import { useRouter } from 'expo-router';
import { BirthDateScreenScreen } from '../../screens/onboarding/BirthDateScreenScreen';
import { updateOnboardingDraft, getOnboardingDraft } from '../../modules/onboarding/onboarding-draft-store';

export default function BirthDateRoute() {
  const router = useRouter();
  const draft = getOnboardingDraft();

  return (
    <BirthDateScreenScreen
      initialBirthDate={draft.birthDate}
      initialTimeOfBirth={draft.timeOfBirth}
      initialBirthTimeZone={draft.birthTimeZone}
      fallbackBirthTimeZone={draft.timezone}
      initialBirthWeightGrams={draft.birthWeightGrams}
      initialBirthLengthCm={draft.birthLengthCm}
      initialBirthHeadCircumferenceCm={draft.birthHeadCircumferenceCm}
      onSubmitBirthMeasurements={(value) => updateOnboardingDraft(value)}
      onSubmitBirthDate={(date, timeOfBirth, birthTimeZone, birthWeightGrams) => updateOnboardingDraft({ birthDate: date, timeOfBirth: timeOfBirth ?? '', birthTimeZone: birthTimeZone ?? '', birthWeightGrams })}
      onContinue={() => router.push('/(onboarding)/reference-sex' as any)}
      onBack={() => router.back()}
    />
  );
}

