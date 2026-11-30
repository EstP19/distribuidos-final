import React, { useEffect } from 'react';
import { Text } from 'react-native';
import { router } from 'expo-router';
import { renderRouter, screen, act, waitFor, fireEvent } from 'expo-router/testing-library';
import RootLayout from '../../src/app/_layout';
import PrivateAppLayout from '../../src/app/(app)/_layout';
import OnboardingLayout from '../../src/app/(onboarding)/_layout';
import { updateOnboardingDraft, getOnboardingDraft } from '../../src/modules/onboarding/onboarding-draft-store';
import CountryRoute from '../../src/app/(onboarding)/country-of-care';

let mockSession: { guardianId: string } | null = { guardianId: 'fixture-guardian' };
let mockProtectedMounts = 0;
const mockListeners = new Set<(event: string, session: unknown) => void>();
const mockRestore = jest.fn(async () => mockSession);
const mockClient = {
  getSession: () => mockSession,
  restoreSession: () => mockRestore(),
  onAuthStateChange: (fn: (event: string, session: unknown) => void) => { mockListeners.add(fn); return () => { mockListeners.delete(fn); }; },
};
jest.mock('../../src/modules/platform/supabase-client', () => ({ getSupabaseClient: () => mockClient }));
jest.mock('../../src/providers/theme-provider', () => ({ ThemeProvider: ({ children }: { children: React.ReactNode }) => children }));
jest.mock('../../src/context/ActiveChildContext', () => ({ ActiveChildProvider: ({ children }: { children: React.ReactNode }) => children }));
const protectedSteps = ['country-of-care', 'timezone', 'consent', 'privacy-consent', 'care-space', 'create-care-space', 'guardian-relationship', 'child-identity', 'birth-date', 'reference-sex', 'prematurity', 'gestational-age', 'allergies', 'review', 'complete', 'add-sibling'];
function ProtectedFixture({ name }: { name: string }) {
  useEffect(() => { mockProtectedMounts++; }, []);
  return <Text>Protected step {name}</Text>;
}
const routes = {
  _layout: RootLayout,
  '(app)/_layout': PrivateAppLayout,
  '(onboarding)/_layout': OnboardingLayout,
  ...Object.fromEntries(protectedSteps.map(name => [`(onboarding)/${name}`, () => <ProtectedFixture name={name} />])),
  '(app)/(tabs)/profile': () => <Text>Private profile fixture</Text>,
  '(app)/children/new': () => <ProtectedFixture name="private-add-child" />,
  '(onboarding)/welcome': () => <Text>Public welcome fixture</Text>,
  '(auth)/sign-up': () => <Text>Public registration fixture</Text>,
};
beforeEach(() => { mockSession = { guardianId: 'fixture-guardian' }; mockProtectedMounts = 0; mockListeners.clear(); mockRestore.mockReset().mockImplementation(async () => mockSession); });
test('revoking the current session evicts the entire private route and its back history', async () => {
  await renderRouter(routes, { initialUrl: '/profile' });
  await waitFor(() => expect(screen.getByText('Private profile fixture')).toBeTruthy());
  await act(async () => { mockSession = null; mockListeners.forEach(fn => fn('SIGNED_OUT', null)); });
  await waitFor(() => expect(screen.getByText('Public welcome fixture')).toBeTruthy());
  expect(screen.queryByText('Private profile fixture')).toBeNull();
  expect(router.canGoBack()).toBe(false);
});

test.each(protectedSteps)('a signed-out guardian cannot open onboarding %s', async name => {
  mockSession = null;
  await renderRouter(routes, { initialUrl: `/${name}` });
  await waitFor(() => expect(screen.getByText('Public welcome fixture')).toBeTruthy());
  expect(screen.queryByText(`Protected step ${name}`)).toBeNull();
  expect(mockProtectedMounts).toBe(0);
});

test('an anonymous direct link to a private non-tab route cannot mount it', async () => {
  mockSession = null;
  await renderRouter(routes, { initialUrl: '/children/new' });
  await waitFor(() => expect(screen.getByText('Public welcome fixture')).toBeTruthy());
  expect(mockProtectedMounts).toBe(0);
});

test('revocation at review clears the draft and rejects a late navigation back to country', async () => {
  updateOnboardingDraft({ childName: 'Synthetic fixture', country: 'CO', timezone: 'America/Bogota' });
  await renderRouter(routes, { initialUrl: '/review' });
  await waitFor(() => expect(screen.getByText('Protected step review')).toBeTruthy());
  await act(async () => { mockSession = null; mockListeners.forEach(fn => fn('SIGNED_OUT', null)); });
  await waitFor(() => expect(screen.getByText('Public welcome fixture')).toBeTruthy());
  await act(async () => { router.replace('/(onboarding)/country-of-care'); });
  await waitFor(() => expect(screen.getByText('Public welcome fixture')).toBeTruthy());
  expect(getOnboardingDraft().childName).toBe('');
  expect(router.canGoBack()).toBe(false);
});

test('welcome still permits account registration after deletion', async () => {
  mockSession = null;
  await renderRouter(routes, { initialUrl: '/welcome' });
  await waitFor(() => expect(screen.getByText('Public welcome fixture')).toBeTruthy());
  await act(async () => { router.push('/(auth)/sign-up'); });
  await waitFor(() => expect(screen.getByText('Public registration fixture')).toBeTruthy());
});

test('only an explicit new signed-in session reopens registration prerequisites', async () => {
  mockSession = null;
  await renderRouter(routes, { initialUrl: '/welcome' });
  await waitFor(() => expect(screen.getByText('Public welcome fixture')).toBeTruthy());
  await act(async () => { mockSession = { guardianId: 'new-fixture-guardian' }; mockListeners.forEach(fn => fn('SIGNED_IN', mockSession)); });
  await act(async () => { router.replace('/(onboarding)/country-of-care'); });
  await waitFor(() => expect(screen.getByText('Protected step country-of-care')).toBeTruthy());
});

test('a restored returning session opens its requested private screen without a welcome flash', async () => {
  mockSession = null;
  let finish!: (session: { guardianId: string }) => void;
  mockRestore.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  await renderRouter(routes, { initialUrl: '/profile' });
  expect(screen.queryByText('Public welcome fixture')).toBeNull();
  expect(screen.queryByText('Private profile fixture')).toBeNull();
  await act(async () => { mockSession = { guardianId: 'fixture-restored-guardian' }; finish(mockSession); });
  await waitFor(() => expect(screen.getByText('Private profile fixture')).toBeTruthy());
  expect(screen.queryByText('Public welcome fixture')).toBeNull();
});

test('Back from a standalone country/timezone screen has a public welcome destination', async () => {
  await renderRouter({ ...routes, '(onboarding)/country-of-care': CountryRoute }, { initialUrl: '/country-of-care' });
  await waitFor(() => expect(screen.getByTestId('country-of-care-screen')).toBeTruthy());
  await fireEvent.press(screen.getByLabelText('Volver'));
  await waitFor(() => expect(screen.getByText('Public welcome fixture')).toBeTruthy());
});
