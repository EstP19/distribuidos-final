import React from 'react';
import { Text } from 'react-native';
import { renderRouter, screen, fireEvent, waitFor } from 'expo-router/testing-library';
import IdentityRoute from '../../src/app/(onboarding)/child-identity';
import NewChildRoute from '../../src/app/(app)/children/new';
import SelectChildRoute from '../../src/app/(app)/children/select';
import { setActiveChild as setPlatformActiveChild } from '../../src/modules/platform/supabase-client';
import { getOnboardingDraft, resetOnboardingDraft, updateOnboardingDraft } from '../../src/modules/onboarding/onboarding-draft-store';

let mockActiveChild: { id: string; careSpaceId: string } | null = null;
const mockDirectSave = jest.fn();
const mockDirectoryChild = { childId: 'target-child', childFirstName: 'Target fixture', birthDate: '2025-01-01', careSpaceId: 'fixture-space', careSpaceName: 'Fixture family', countryOfCare: 'CO', timeZone: 'America/Bogota' };
jest.mock('../../src/modules/dashboard/child-directory-client', () => ({ CreciendoChildDirectoryClient: jest.fn().mockImplementation(() => ({ list: async () => ({ status: 'success', children: [mockDirectoryChild] }), cancelPending: jest.fn() })) }));
jest.mock('../../src/modules/dashboard/child-context-client', () => ({ CreciendoChildContextClient: jest.fn().mockImplementation(() => ({ acquireChildContext: async () => ({ status: 'error', code: 'FORBIDDEN' }), cleanup: jest.fn() })) }));
jest.mock('../../src/screens/dashboard/ChildSelectorScreenScreen', () => {
  const { Pressable: MockPressable, Text: MockText } = jest.requireActual('react-native');
  return { ChildSelectorScreenScreen: (p: any) => <><MockPressable testID="select-child" onPress={() => p.onSelectChild(p.childrenList[0])}><MockText>{p.childrenList[0]?.childFirstName || 'Loading fixture'}</MockText></MockPressable><MockText>{p.errorMessage || ''}</MockText></> };
});
jest.mock('../../src/context/ActiveChildContext', () => ({ useActiveChild: () => ({ activeChild: mockActiveChild, isLoading: false, refreshChildren: jest.fn(), setActiveChild: jest.fn() }) }));
jest.mock('../../src/modules/platform/supabase-client', () => ({
  getActiveChild: () => mockActiveChild && ({ childId: mockActiveChild.id, name: 'Existing fixture', careSpaceId: mockActiveChild.careSpaceId }),
  getSupabaseClient: () => ({ getSession: () => ({ guardianId: 'fixture-guardian' }) }),
  saveChildDirectlyToSupabase: (...args: unknown[]) => mockDirectSave(...args),
  setActiveChild: jest.fn(), uploadChildAvatarToSupabase: jest.fn(),
}));
jest.mock('../../src/screens/onboarding/ChildIdentityScreenScreen', () => {
  const { Pressable: MockPressable, Text: MockText } = jest.requireActual('react-native');
  return { ChildIdentityScreenScreen: (props: any) => <MockPressable testID="identity-continue" onPress={() => { props.onSubmitChildIdentity?.({ givenNames: 'Fixture' }); props.onContinue?.(); }}><MockText>Identity fixture</MockText></MockPressable> };
});
jest.mock('../../src/screens/children/ExactAddChildScreen', () => {
  const { Text: MockText } = jest.requireActual('react-native');
  return { ExactAddChildScreen: () => <MockText>Legacy registration</MockText> };
});

const routes = {
  '(onboarding)/child-identity': IdentityRoute,
  '(app)/children/new': NewChildRoute,
  '(app)/children/select': SelectChildRoute,
  '(onboarding)/country-of-care': () => <Text>Country fixture</Text>,
  '(onboarding)/birth-date': () => <Text>Birth date fixture</Text>,
  '(onboarding)/add-sibling': () => <Text>Additional child fixture</Text>,
  '(app)/(tabs)/index': () => <Text>Home fixture</Text>,
};

beforeEach(() => { resetOnboardingDraft(); mockActiveChild = null; mockDirectSave.mockClear(); jest.mocked(setPlatformActiveChild).mockClear(); });

test('a new guardian cannot skip country and explicit consent by opening child identity', async () => {
  await renderRouter(routes, { initialUrl: '/child-identity' });
  await waitFor(() => expect(screen.getByText('Country fixture')).toBeTruthy());
  expect(getOnboardingDraft().privacyAccepted).toBe(false);
  expect(mockDirectSave).not.toHaveBeenCalled();
});

test('identity collects a draft and advances to birth date without creating a child', async () => {
  updateOnboardingDraft({ country: 'CO', timezone: 'America/Bogota', privacyAccepted: true, careSpaceName: 'Fixture family', relationshipToChild: 'father' });
  await renderRouter(routes, { initialUrl: '/child-identity' });
  await fireEvent.press(screen.getByTestId('identity-continue'));
  await waitFor(() => expect(screen.getByText('Birth date fixture')).toBeTruthy());
  expect(getOnboardingDraft().childName).toBe('Fixture');
  expect(getOnboardingDraft().relationshipToChild).toBe('father');
  expect(mockDirectSave).not.toHaveBeenCalled();
});

test('new-child entry uses the scoped additional-child flow for an existing family', async () => {
  mockActiveChild = { id: 'fixture-child', careSpaceId: 'fixture-space' };
  await renderRouter(routes, { initialUrl: '/children/new' });
  await waitFor(() => expect(screen.getByText('Additional child fixture')).toBeTruthy());
});

test('new-child entry starts the initial care-context flow for a new guardian', async () => {
  await renderRouter(routes, { initialUrl: '/children/new' });
  await waitFor(() => expect(screen.getByText('Country fixture')).toBeTruthy());
});

test('a rejected child switch stays on the selector and does not activate the denied profile', async () => {
  mockActiveChild = { id: 'existing-child', careSpaceId: 'fixture-space' };
  await renderRouter(routes, { initialUrl: '/children/select' });
  await waitFor(() => expect(screen.getByText('Target fixture')).toBeTruthy());
  await fireEvent.press(screen.getByTestId('select-child'));
  await waitFor(() => expect(screen.getByText('No se pudo verificar el acceso a este perfil. Selecciona otro o vuelve a intentarlo.')).toBeTruthy());
  expect(setPlatformActiveChild).not.toHaveBeenCalled();
  expect(screen.queryByText('Home fixture')).toBeNull();
});
