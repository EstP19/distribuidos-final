import React, { useEffect } from 'react';
import { Text } from 'react-native';
import { Stack, Redirect, router } from 'expo-router';
import { renderRouter, screen, fireEvent, waitFor, act } from 'expo-router/testing-library';
import Signup from '../../src/app/(auth)/sign-up';
import Callback from '../../src/app/auth/callback';
import { resetOnboardingDraft } from '../../src/modules/onboarding/onboarding-draft-store';
let mockGuardian: string | null = 'fixture-guardian';
let mockFinishGoogle!: (result: any) => void;
let mockCountryMounts = 0;
let mockIdentityMounts = 0;
const mockSyncConsents = jest.fn(async (_guardian?: string) => {});
const mockCheck = jest.fn<Promise<'HAS_CHILDREN' | 'NO_CHILDREN' | 'UNAUTHORIZED'>, []>(async () => mockGuardian ? 'NO_CHILDREN' : 'UNAUTHORIZED');
jest.mock('../../src/modules/platform/supabase-client', () => ({
  getSupabaseClient: () => ({ getSession: () => mockGuardian ? { guardianId: mockGuardian } : null, restoreSession: async () => mockGuardian ? { guardianId: mockGuardian } : null }),
  signInWithGoogleInSupabase: () => new Promise(resolve => { mockFinishGoogle = resolve; }),
  handleAuthCallbackUrl: async () => true,
  checkGuardianHasChildrenInSupabase: () => mockCheck(),
}));
jest.mock('expo-linking', () => ({ ...jest.requireActual('expo-linking'), getInitialURL: jest.fn(async () => null) }));
jest.mock('../../src/services/ai-consent-service', () => ({ AIConsentService: { saveAIConsent: async () => {}, syncConsentsFromSupabase: (guardian?: string) => mockSyncConsents(guardian) } }));
jest.mock('../../src/screens/session/SignUpScreenScreen', () => {
  const { Text: T, Pressable: P } = jest.requireActual('react-native');
  return { SignUpScreenScreen: (p: any) => <P testID="google" onPress={() => { void p.onGoogleSignUp(); }}><T>Google fixture</T></P> };
});
function IdentityFixture() { useEffect(() => { mockIdentityMounts++; }, []); return <Redirect href="/(onboarding)/country-of-care" />; }
function CountryFixture() { useEffect(() => { mockCountryMounts++; }, []); return <Text>Step one fixture</Text>; }
const routes = {
  _layout: () => <Stack />,
  '(auth)/sign-up': Signup,
  '(auth)/sign-in': () => <Text>Sign in fixture</Text>,
  '(app)/(tabs)/index': () => <Text>Existing child home fixture</Text>,
  'auth/callback': Callback,
  '(onboarding)/child-identity': IdentityFixture,
  '(onboarding)/country-of-care': CountryFixture,
};
beforeEach(() => { mockGuardian = 'fixture-guardian'; mockCountryMounts = 0; mockIdentityMounts = 0; mockSyncConsents.mockClear(); mockCheck.mockReset().mockImplementation(async () => mockGuardian ? 'NO_CHILDREN' : 'UNAUTHORIZED'); resetOnboardingDraft(); });
test('a late Google result cannot reopen step one after the callback has already navigated', async () => {
  await renderRouter(routes, { initialUrl: '/sign-up' });
  await fireEvent.press(screen.getByTestId('google'));
  await act(async () => { router.push('/auth/callback?code=fixture-code'); });
  await waitFor(() => expect(screen.getByText('Step one fixture')).toBeTruthy());
  await act(async () => { mockFinishGoogle({ success: true }); });
  await waitFor(() => expect(mockCountryMounts).toBe(1));
  expect(mockIdentityMounts).toBe(0);
});
test('a callback without a session cannot start child onboarding after account deletion', async () => {
  mockGuardian = null;
  await renderRouter(routes, { initialUrl: '/auth/callback' });
  await waitFor(() => expect(screen.getByText('Sign in fixture')).toBeTruthy());
  expect(mockCountryMounts).toBe(0);
});

test('browser-only provider success still passes through one callback and one step-one entry', async () => {
  await renderRouter(routes, { initialUrl: '/sign-up' });
  await fireEvent.press(screen.getByTestId('google'));
  await act(async () => { mockFinishGoogle({ success: true }); });
  await waitFor(() => expect(screen.getByText('Step one fixture')).toBeTruthy());
  expect(mockCountryMounts).toBe(1);
  expect(mockIdentityMounts).toBe(0);
  expect(mockCheck).toHaveBeenCalledTimes(1);
  expect(mockSyncConsents).toHaveBeenCalledWith('fixture-guardian');
});
test('an existing guardian returns to Home after the provider callback', async () => {
  mockCheck.mockResolvedValueOnce('HAS_CHILDREN');
  await renderRouter(routes, { initialUrl: '/sign-up' });
  await fireEvent.press(screen.getByTestId('google'));
  await act(async () => { mockFinishGoogle({ success: true }); });
  await waitFor(() => expect(screen.getByText('Existing child home fixture')).toBeTruthy());
  expect(mockCountryMounts).toBe(0);
});
test('canceling provider sign-up leaves the form and does not open onboarding', async () => {
  await renderRouter(routes, { initialUrl: '/sign-up' });
  await fireEvent.press(screen.getByTestId('google'));
  await act(async () => { mockFinishGoogle({ success: false, cancelled: true }); });
  expect(screen.getByText('Google fixture')).toBeTruthy();
  expect(mockCheck).not.toHaveBeenCalled();
});
