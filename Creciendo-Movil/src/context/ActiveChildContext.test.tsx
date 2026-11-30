import React from 'react';
import { Pressable, Text } from 'react-native';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { renderMobile } from '../../test/render';
import { ActiveChildProvider, useActiveChild } from './ActiveChildContext';

const mockPlatformSet = jest.fn();
let mockAuthListener: (event: string, session: unknown) => void;
let mockRows: Record<string, unknown>[];
let mockChildrenQuery: (() => Promise<unknown>) | undefined;
const mockOld = { id: 'old-fixture', care_space_id: 'fixture-space', given_names: 'Old fixture', date_of_birth: '2025-01-01', sex_for_growth: 'female' };
const mockNew = { ...mockOld, id: 'new-fixture', given_names: 'New fixture' };

jest.mock('../modules/platform/supabase-client', () => ({
  setActiveChild: (...args: unknown[]) => mockPlatformSet(...args),
  getSupabaseClient: () => ({ getSession: () => ({ guardianId: 'fixture-guardian' }), onAuthStateChange: (listener: typeof mockAuthListener) => { mockAuthListener = listener; return jest.fn(); } }),
}));
jest.mock('../services/storage', () => ({ StorageService: { getItem: async (key: string) => key === 'active_child_id' ? 'old-fixture' : null, setItem: jest.fn().mockResolvedValue(undefined), removeItem: jest.fn().mockResolvedValue(undefined) } }));
jest.mock('../services/api-client', () => ({ apiClient: { cancelPendingRequests: jest.fn() } }));
jest.mock('../services/supabase', () => ({ supabase: {
  auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe: jest.fn() } } }) },
  from: (table: string) => {
    const query = { select: () => query, eq: () => query, or: () => query, order: () => query,
      then: (resolve: (value: unknown) => unknown) => (table === 'children' && mockChildrenQuery ? mockChildrenQuery() : Promise.resolve({ data: table === 'children' ? mockRows : [{ care_space_id: 'fixture-space' }], error: null })).then(resolve),
    };
    return query;
  },
} }));

function Consumer() {
  const { activeChild, refreshChildren } = useActiveChild();
  const [error, setError] = React.useState('');
  return <><Text testID="active-child">{activeChild?.id || 'none'}</Text><Text testID="registered-birth">{JSON.stringify([activeChild?.birthWeightGrams, activeChild?.birthLengthCm, activeChild?.headCircumferenceCm])}</Text><Pressable testID="refresh-created" onPress={() => { void refreshChildren('new-fixture').catch(() => setError('fixture-unavailable')); }}><Text>Refresh fixture</Text></Pressable><Text>{error}</Text></>;
}

beforeEach(() => { mockRows = [mockOld, mockNew]; mockChildrenQuery = undefined; mockPlatformSet.mockClear(); });

test('carries canonical birth dimensions from the authorized child row instead of dropping them', async () => {
  mockRows = [{ ...mockOld, birth_weight_grams: '2980', birth_length_cm: '49', birth_head_circumference_cm: '34.2' }];
  const view = await renderMobile(<ActiveChildProvider><Consumer /></ActiveChildProvider>);
  await waitFor(() => expect(view.getByTestId('registered-birth').props.children).toBe('[2980,49,34.2]'));
});

test('refresh selects exactly the backend-confirmed new profile', async () => {
  const view = await renderMobile(<ActiveChildProvider><Consumer /></ActiveChildProvider>);
  await waitFor(() => expect(view.getByTestId('active-child').props.children).toBe('old-fixture'));
  await fireEvent.press(view.getByTestId('refresh-created'));
  await waitFor(() => expect(view.getByTestId('active-child').props.children).toBe('new-fixture'));
  expect(mockPlatformSet).toHaveBeenLastCalledWith(expect.objectContaining({ childId: 'new-fixture' }));
});

test('an unavailable created profile does not substitute another child', async () => {
  const view = await renderMobile(<ActiveChildProvider><Consumer /></ActiveChildProvider>);
  await waitFor(() => expect(view.getByTestId('active-child').props.children).toBe('old-fixture'));
  mockRows = [mockOld];
  await fireEvent.press(view.getByTestId('refresh-created'));
  await waitFor(() => expect(view.getByText('fixture-unavailable')).toBeTruthy());
  expect(view.getByTestId('active-child').props.children).toBe('old-fixture');
});

test('a pending profile load cannot restore a child after logout', async () => {
  const view = await renderMobile(<ActiveChildProvider><Consumer /></ActiveChildProvider>);
  await waitFor(() => expect(view.getByTestId('active-child').props.children).toBe('old-fixture'));
  let resolve!: (value: unknown) => void;
  mockChildrenQuery = () => new Promise((done) => { resolve = done; });
  await fireEvent.press(view.getByTestId('refresh-created'));
  await waitFor(() => expect(resolve).toBeDefined());
  await act(async () => { mockAuthListener('SIGNED_OUT', null); resolve({ data: [mockOld, mockNew], error: null }); await Promise.resolve(); });
  await waitFor(() => expect(view.getByTestId('active-child').props.children).toBe('none'));
  expect(mockPlatformSet).toHaveBeenLastCalledWith(null);
});

test('refreshing credentials for the same guardian preserves the selected child without reloading its directory', async () => {
  const view = await renderMobile(<ActiveChildProvider><Consumer /></ActiveChildProvider>);
  await waitFor(() => expect(view.getByTestId('active-child').props.children).toBe('old-fixture'));
  const query = jest.fn().mockResolvedValue({ data: [mockNew], error: null });
  mockChildrenQuery = query;
  await act(async () => { mockAuthListener('TOKEN_REFRESHED', { guardianId: 'fixture-guardian' }); });
  expect(query).not.toHaveBeenCalled();
  expect(view.getByTestId('active-child').props.children).toBe('old-fixture');
});
