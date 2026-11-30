import { getSupabaseClient } from '../platform/supabase-client';
import { getOnboardingDraft, resetOnboardingDraft, updateOnboardingDraft } from './onboarding-draft-store';

const session = { guardianId: 'fixture-a', accessToken: 'fixture', refreshToken: 'fixture', expiresAt: Date.now() + 3_600_000 };
beforeEach(() => { getSupabaseClient().setSession(session); resetOnboardingDraft(); });
afterEach(() => { getSupabaseClient().setSession(null); resetOnboardingDraft(); });

test('another guardian cannot read the prior name or reuse its consent', () => {
  updateOnboardingDraft({ childName: 'Private fixture', privacyAccepted: true, country: 'CO' });
  getSupabaseClient().setSession({ ...session, guardianId: 'fixture-b' });
  expect(getOnboardingDraft()).toMatchObject({ childName: '', privacyAccepted: false, country: '' });
});

test('refreshing the same guardian session preserves the draft', () => {
  updateOnboardingDraft({ childName: 'Fixture', privacyAccepted: true });
  getSupabaseClient().setSession({ ...session, accessToken: 'refreshed-fixture' });
  expect(getOnboardingDraft()).toMatchObject({ childName: 'Fixture', privacyAccepted: true });
});
