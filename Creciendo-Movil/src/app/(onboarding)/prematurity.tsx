import React from 'react';
import { useRouter } from 'expo-router';
import { PrematurityQuestionScreenScreen, PrematurityAnswer } from '../../screens/onboarding/PrematurityQuestionScreenScreen';
import { updateOnboardingDraft, getOnboardingDraft } from '../../modules/onboarding/onboarding-draft-store';

export default function PrematurityRoute() {
  const router = useRouter();
  const draft = getOnboardingDraft();

  const currentAnswer: PrematurityAnswer | undefined =
    draft.isPremature === true ? 'yes' : draft.isPremature === false ? 'no' : undefined;

  return (
    <PrematurityQuestionScreenScreen
      initialAnswer={currentAnswer}
      onSelectAnswer={(ans) => {
        const isPrem = ans === 'yes' ? true : ans === 'no' ? false : null;
        updateOnboardingDraft({
          isPremature: isPrem,
          ...(isPrem === false ? { gestationalAgeWeeks: null, gestationalAgeDays: null } : {}),
        });
      }}
      onContinue={() => {
        const updated = getOnboardingDraft();
        if (updated.isPremature === true) {
          router.push('/(onboarding)/gestational-age' as any);
        } else {
          router.push('/(onboarding)/allergies' as any);
        }
      }}
      onBack={() => router.back()}
    />
  );
}

