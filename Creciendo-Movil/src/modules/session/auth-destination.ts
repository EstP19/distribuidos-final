import { getOnboardingDraft } from '../onboarding/onboarding-draft-store';
import type { CheckChildrenResult } from '../platform/supabase-client';

export function authDestination(result: CheckChildrenResult) {
  if (result === 'HAS_CHILDREN') return '/(app)/(tabs)' as const;
  if (result === 'UNAUTHORIZED') return '/(auth)/sign-in' as const;
  const draft = getOnboardingDraft();
  if (!draft.country || !draft.timezone) return '/(onboarding)/country-of-care' as const;
  if (!draft.privacyAccepted) return '/(onboarding)/privacy-consent' as const;
  if (!draft.careSpaceName) return '/(onboarding)/create-care-space' as const;
  if (!draft.relationshipToChild) return '/(onboarding)/guardian-relationship' as const;
  return '/(onboarding)/child-identity' as const;
}
