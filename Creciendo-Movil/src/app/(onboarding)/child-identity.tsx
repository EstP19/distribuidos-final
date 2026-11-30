import React from 'react';
import { Redirect, useRouter } from 'expo-router';
import { ChildIdentityScreenScreen } from '../../screens/onboarding/ChildIdentityScreenScreen';
import { updateOnboardingDraft, getOnboardingDraft } from '../../modules/onboarding/onboarding-draft-store';

export default function ChildIdentityRoute() {
  const router = useRouter();
  const draft = getOnboardingDraft();
  if (!draft.country || !draft.timezone) return <Redirect href="/(onboarding)/country-of-care" />;
  if (!draft.privacyAccepted) return <Redirect href="/(onboarding)/privacy-consent" />;
  if (!draft.careSpaceName) return <Redirect href="/(onboarding)/create-care-space" />;
  if (!draft.relationshipToChild) return <Redirect href="/(onboarding)/guardian-relationship" />;
  return <ChildIdentityScreenScreen identityOnly initialChildName={draft.childName} initialFamilyNames={draft.familyNames} initialPreferredName={draft.preferredName}
    onSubmitChildIdentity={(identity) => updateOnboardingDraft({ childName: identity.givenNames, familyNames: identity.familyNames || '', preferredName: identity.preferredName || '' })}
    onContinue={() => router.push('/(onboarding)/birth-date')}
    onBack={() => { if (router.canGoBack()) router.back(); else router.replace('/(onboarding)/guardian-relationship'); }} />;
}
