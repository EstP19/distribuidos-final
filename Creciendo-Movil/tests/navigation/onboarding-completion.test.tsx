import React from 'react';
import { Text, Pressable } from 'react-native';
import { Stack, router } from 'expo-router';
import { renderRouter, screen, fireEvent, waitFor } from 'expo-router/testing-library';
import CompleteRoute from '../../src/app/(onboarding)/complete';
import ReviewRoute from '../../src/app/(onboarding)/review';
let mockChild: any = { childId: 'fixture', name: 'Fixture', careSpaceId: 'space', careSpaceName: 'Fixture family' };
jest.mock('../../src/modules/platform/supabase-client', () => ({ getActiveChild: () => mockChild, getSupabaseClient: () => ({ getSession: () => ({ guardianId: 'fixture' }) }) }));
jest.mock('../../src/context/ActiveChildContext', () => ({ useActiveChild: () => ({ refreshChildren: jest.fn() }) }));
jest.mock('../../src/modules/onboarding/onboarding-submit', () => ({ submitOnboarding: jest.fn() }));
jest.mock('../../src/screens/onboarding/OnboardingSuccessScreenScreen', () => {
  const { Pressable: P, Text: T } = jest.requireActual('react-native');
  return { OnboardingSuccessScreenScreen: (p: any) => <P testID="finish" onPress={p.onGoToDashboard}><T>Finish</T></P> };
});
const routes = {
  _layout: () => <Stack />,
  '(onboarding)/review': ReviewRoute,
  '(onboarding)/complete': CompleteRoute,
  '(onboarding)/country-of-care': () => <Text>Country fixture</Text>,
  '(app)/(tabs)/index': () => <Text>Home fixture</Text>,
  start: () => <Pressable testID="start" onPress={() => router.push('/(onboarding)/complete')}><Text>Earlier registration step</Text></Pressable>,
};
test('completion clears the earlier onboarding stack so back cannot reopen a cleared summary', async () => {
  await renderRouter(routes, { initialUrl: '/start' });
  await fireEvent.press(screen.getByTestId('start'));
  await fireEvent.press(screen.getByTestId('finish'));
  await waitFor(() => expect(screen.getByText('Home fixture')).toBeTruthy());
  expect(router.canGoBack()).toBe(false);
});
test('opening a cleared review after registration goes home instead of displaying placeholder child details', async () => {
  await renderRouter(routes, { initialUrl: '/review' });
  await waitFor(() => expect(screen.getByText('Home fixture')).toBeTruthy());
  expect(screen.queryByText('Hijo/a')).toBeNull();
});
test('a new guardian opening an empty review returns to registration prerequisites', async () => {
  mockChild = null;
  await renderRouter(routes, { initialUrl: '/review' });
  await waitFor(() => expect(screen.getByText('Country fixture')).toBeTruthy());
});
