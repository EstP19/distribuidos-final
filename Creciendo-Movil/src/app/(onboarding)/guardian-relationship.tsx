import React from 'react';
import { useRouter } from 'expo-router';
import { GuardianRelationshipScreenScreen } from '../../screens/onboarding/GuardianRelationshipScreenScreen';
import { updateOnboardingDraft, getOnboardingDraft } from '../../modules/onboarding/onboarding-draft-store';

export default function GuardianRelationshipRoute() {
  const router = useRouter();
  const draft = getOnboardingDraft();

  const relMap: Record<string, 'mother' | 'father' | 'guardian' | 'other'> = {
    'Madre': 'mother',
    'Padre': 'father',
    'Tutor/a': 'guardian',
    'Otro': 'other',
  };

  const currentRel = draft.relationshipToChild
    ? relMap[draft.relationshipToChild] || (draft.relationshipToChild as any)
    : undefined;

  return (
    <GuardianRelationshipScreenScreen
      initialRelationship={currentRel}
      onSelectRelationship={(rel) => {
        const textMap: Record<string, string> = {
          mother: 'Madre',
          father: 'Padre',
          guardian: 'Tutor/a Legal',
          other: 'Otro Familiar',
        };
        updateOnboardingDraft({ relationshipToChild: textMap[rel] || rel });
      }}
      onContinue={() => router.push('/(onboarding)/child-identity' as any)}
      onBack={() => router.back()}
    />
  );
}

