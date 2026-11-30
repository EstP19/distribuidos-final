import React from 'react';
import { Text } from 'react-native';
import { act, waitFor } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ChildAvatar } from './ChildAvatar';

let mockGuardian = 'guardian-fixture';
let mockAuthListener: () => void;
const mockResolve = jest.fn();
const mockUnsubscribe = jest.fn();
jest.mock('../platform/supabase-client', () => ({ getSupabaseClient: () => mockClient }));
const mockClient = { getSession: () => mockGuardian ? { guardianId: mockGuardian } : null,
  onAuthStateChange: (listener: () => void) => { mockAuthListener = listener; return jest.fn(); } };
jest.mock('../platform/child-avatar-runtime', () => ({ getChildAvatarResolver: () => ({ resolve: mockResolve, subscribe: () => mockUnsubscribe }) }));
jest.mock('expo-image', () => ({ Image: (props: Record<string, unknown>) => require('react').createElement('Image', props) }));

beforeEach(() => {
  mockGuardian = 'guardian-fixture';
  mockResolve.mockReset();
  mockResolve.mockResolvedValue({ uri: 'https://storage.example.invalid/signed-fixture', expiresAt: Date.now() + 120_000, cacheKey: 'opaque-fixture' });
});

test('renders only a resolved private image with memory caching and refreshes before expiry', async () => {
  jest.useFakeTimers();
  try {
    const screen = await renderMobile(<ChildAvatar childId="child-fixture" careSpaceId="space-fixture" fallback={<Text>Inicial</Text>} />);
    await waitFor(() => expect(screen.getByTestId('private-child-avatar')).toBeTruthy());
    expect(screen.getByTestId('private-child-avatar').props.cachePolicy).toBe('memory');
    await act(async () => { jest.advanceTimersByTime(110_000); });
    expect(mockResolve).toHaveBeenCalledTimes(2);
    await screen.unmount();
    expect(mockUnsubscribe).toHaveBeenCalled();
  } finally { jest.useRealTimers(); }
});

test('cannot display a late image after changing child or signing out', async () => {
  let finish!: (value: unknown) => void;
  mockResolve.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
  const screen = await renderMobile(<ChildAvatar childId="child-fixture" careSpaceId="space-fixture" fallback={<Text>Inicial</Text>} />);
  await screen.rerender(<ChildAvatar childId="another-child" careSpaceId="space-fixture" fallback={<Text>Inicial</Text>} />);
  await waitFor(() => expect(screen.getByTestId('private-child-avatar')).toBeTruthy());
  await act(async () => { mockGuardian = ''; mockAuthListener(); finish({ uri: 'forbidden-old-result', expiresAt: Date.now() + 120_000 }); });
  expect(screen.queryByTestId('private-child-avatar')).toBeNull();
  expect(screen.getByText('Inicial')).toBeTruthy();
});

test('keeps initials when storage denies access instead of rendering a supplied public URL', async () => {
  mockResolve.mockResolvedValue(undefined);
  const screen = await renderMobile(<ChildAvatar childId="child-fixture" careSpaceId="space-fixture" reference="https://storage.example.invalid/public/fixture" fallback={<Text>Inicial</Text>} />);
  expect(screen.queryByTestId('private-child-avatar')).toBeNull();
  expect(screen.getByText('Inicial')).toBeTruthy();
});
