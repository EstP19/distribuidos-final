import { AppAlert } from '@/ui/app-dialog-store';
import React from 'react';
import { Text, Pressable } from 'react-native';
import { Stack, router } from 'expo-router';
import { act, fireEvent } from '@testing-library/react-native';
import { renderRouter, screen, waitFor } from 'expo-router/testing-library';
import ProfileRoute from '../../src/app/(app)/(tabs)/profile';
let mockGuardian: string | null = 'fixture-guardian';
let mockAuthListener: (event: string, session: any) => void;
let mockChildResult: Promise<any>;
const mockMaybeSingle = jest.fn(async () => ({ data: { display_name: 'Fixture guardian' } }));
jest.mock('../../src/modules/platform/supabase-client', () => ({
  deleteUserAccountAndAllData: async () => { mockGuardian = null; mockAuthListener('SIGNED_OUT', null); return { success: true, status: 'queued' }; },
  getSupabaseClient: () => ({ getSession: () => mockGuardian ? ({ guardianId: mockGuardian, email: 'fixture@example.test' }) : null, onAuthStateChange: (callback: any) => { mockAuthListener = callback; return () => {}; } }),
}));
jest.mock('../../src/context/ActiveChildContext', () => ({ useActiveChild: () => ({ activeChild: null, setActiveChild: jest.fn(), refreshChildren: jest.fn() }) }));
jest.mock('../../src/services/supabase', () => ({ supabase: {
  from: (table: string) => ({ select: () => ({ eq: () => table === 'guardian_profiles' ? { maybeSingle: mockMaybeSingle } : table === 'care_space_members' ? Promise.resolve({ data: [{ care_space_id: 'fixture-space' }] }) : {
    or: () => ({ order: () => mockChildResult }),
    eq: () => ({ order: () => mockChildResult }),
  } }) }),
} }));
jest.mock('../../src/screens/profile/ExactProfileScreen', () => {
  const { Text: T, Pressable: P } = jest.requireActual('react-native');
  return { ExactProfileScreen: (p: any) => <><T>{p.childrenList.length ? 'Confirmed child list' : 'Confirmed empty profile'}</T><P testID="delete-account-fixture" onPress={p.onDeleteAccount}><T>Delete fixture</T></P></> };
});
test('pending profile data does not display a confirmed empty profile', async () => {
  mockGuardian = 'pending-fixture';
  let finish!: (result: any) => void;
  mockChildResult = new Promise(resolve => { finish = resolve; });
  await renderRouter({ profile: ProfileRoute }, { initialUrl: '/profile' });
  await waitFor(() => expect(mockMaybeSingle).toHaveBeenCalled());
  expect(screen.queryByText('Confirmed empty profile')).toBeNull();
  expect(screen.getByText('Cargando perfil…')).toBeTruthy();
  await act(async () => { mockAuthListener('TOKEN_REFRESHED', { guardianId: mockGuardian }); finish({ data: [] }); });
  await waitFor(() => expect(screen.getByText('Confirmed empty profile')).toBeTruthy());
});
test('a failed children query displays retry instead of a false empty profile', async () => {
  mockGuardian = 'failed-fixture';
  mockChildResult = Promise.resolve({ data: null, error: { code: '42501' } });
  await renderRouter({ profile: ProfileRoute }, { initialUrl: '/profile' });
  await waitFor(() => expect(screen.getByText('No se pudo cargar el perfil.')).toBeTruthy());
  expect(screen.queryByText('Confirmed empty profile')).toBeNull();
  expect(screen.getByText('Reintentar')).toBeTruthy();
});

test('confirmed account deletion returns to public welcome and clears the private stack', async () => {
  mockGuardian = 'deletion-fixture'; mockChildResult = Promise.resolve({ data: [] });
  const alert = jest.spyOn(AppAlert, 'alert').mockImplementation(() => {});
  try {
    await renderRouter({
      _layout: () => <Stack />,
      start: () => <Pressable testID="open-profile" onPress={() => router.push('/profile')}><Text>Private earlier step</Text></Pressable>,
      profile: ProfileRoute,
      '(onboarding)/welcome': () => <Text>Public welcome fixture</Text>,
    }, { initialUrl: '/start' });
    await fireEvent.press(screen.getByTestId('open-profile'));
    await waitFor(() => expect(screen.getByText('Confirmed empty profile')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('delete-account-fixture'));
    await waitFor(() => expect(screen.getByText('Public welcome fixture')).toBeTruthy());
    expect(router.canGoBack()).toBe(false);
    expect(mockGuardian).toBeNull();
  } finally { alert.mockRestore(); }
});
