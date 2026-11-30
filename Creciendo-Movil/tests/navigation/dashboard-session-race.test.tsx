import React from 'react';
import { Text } from 'react-native';
import { Stack, router } from 'expo-router';
import { renderRouter, screen, act, waitFor } from 'expo-router/testing-library';
import Dashboard from '../../src/app/(app)/(tabs)/index';
let mockGuardian: string | null;
let mockFinish!: (result: unknown) => void;
let mockResult: Promise<unknown>;
const mockClearChild = jest.fn();
jest.mock('../../src/modules/platform/supabase-client', () => ({
  getActiveChild: () => null,
  getSupabaseClient: () => ({ getSession: () => mockGuardian ? { guardianId: mockGuardian } : null, onAuthStateChange: () => () => {} }),
}));
jest.mock('../../src/context/ActiveChildContext', () => ({ useActiveChild: () => ({ activeChild: null, setActiveChild: mockClearChild }) }));
jest.mock('../../src/screens/dashboard/ExactHomeScreen', () => {
  const { Text: T } = jest.requireActual('react-native');
  return { ExactHomeScreen: () => <T>Home fixture</T> };
});
jest.mock('../../src/services/supabase', () => ({ supabase: { from: (table: string) => {
  const query: any = { select: () => query, eq: () => table === 'care_space_members' ? Promise.resolve({ data: [] }) : query, or: () => query, order: () => mockResult };
  return query;
} } }));
const routes = { _layout: () => <Stack />, index: Dashboard, '(onboarding)/child-identity': () => <Text>Wrong registration</Text>, '(onboarding)/welcome': () => <Text>Public welcome</Text> };
beforeEach(() => { mockGuardian = 'fixture-guardian'; mockClearChild.mockClear(); mockResult = new Promise(resolve => { mockFinish = resolve; }); });

test('an empty child query completing after deletion cannot replace welcome with onboarding', async () => {
  await renderRouter(routes, { initialUrl: '/' });
  await act(async () => { mockGuardian = null; router.replace('/(onboarding)/welcome'); });
  await waitFor(() => expect(screen.getByText('Public welcome')).toBeTruthy());
  await act(async () => { mockFinish({ data: [], error: null }); });
  expect(screen.getByText('Public welcome')).toBeTruthy();
  expect(mockClearChild).not.toHaveBeenCalled();
});

test('a rejected child query is not treated as an empty family needing registration', async () => {
  await renderRouter(routes, { initialUrl: '/' });
  await act(async () => { mockFinish({ data: null, error: { code: '42501' } }); });
  expect(screen.queryByText('Wrong registration')).toBeNull();
  expect(mockClearChild).not.toHaveBeenCalled();
});
