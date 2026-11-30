import React from 'react';
import { createHash } from 'node:crypto';
import { act, render } from '@testing-library/react-native';
import { scheduleCheckupReminder } from '../../src/modules/reminders/notification-service';
import CheckupsRoute from '../../src/app/(app)/(tabs)/checkups';

const mockDigest = (value: string) => createHash('sha256').update(value).digest('hex');
const mockActor = '00000000-0000-4000-8000-000000000001';
const mockSpace = '00000000-0000-4000-8000-000000000010';
const mockChild = '00000000-0000-4000-8000-000000000011';
let mockScreen: any;
const mockRpc = jest.fn();
const mockInsert = jest.fn();
const mockAddMeasurement = jest.fn();
const mockRefreshGrowth = jest.fn();
let mockCurrentChild = mockChild;
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));
jest.mock('expo-crypto', () => ({ CryptoDigestAlgorithm: { SHA256: 'SHA256' }, randomUUID: () => '00000000-0000-4000-8000-000000000099', digestStringAsync: async (_: unknown, value: string) => mockDigest(value) }));
jest.mock('../../src/screens/checkups/ExactCheckupsScreen', () => ({ ExactCheckupsScreen: (props: any) => { mockScreen = props; return null; } }));
jest.mock('../../src/context/ActiveChildContext', () => ({ useActiveChild: () => ({ activeChild: { id: mockChild, careSpaceId: mockSpace, firstName: 'Fixture', birthDate: '2025-01-01' }, childrenList: [] }) }));
jest.mock('../../src/ui/semantic-theme', () => ({ useCreciendoTheme: () => ({ background: '#fff' }) }));
jest.mock('../../src/modules/platform/supabase-client', () => ({ getActiveChild: () => ({ childId: mockCurrentChild, careSpaceId: mockSpace }), getSupabaseClient: () => ({ getSession: () => ({ guardianId: mockActor, accessToken: 'fixture-token' }) }) }));
jest.mock('../../src/modules/growth/growth-store', () => ({ growthStore: { addMeasurement: (...args: any[]) => mockAddMeasurement(...args), loadFromSupabase: (...args: any[]) => mockRefreshGrowth(...args) } }));
jest.mock('../../src/services/storage', () => ({ StorageService: { getItem: async () => null, setItem: jest.fn() } }));
jest.mock('../../src/modules/reminders/notification-service', () => ({ scheduleCheckupReminder: jest.fn(), isCheckupReminderActive: async () => false, syncChildReminders: async () => undefined }));
jest.mock('../../src/services/supabase', () => ({ supabase: {
  auth: { getUser: async () => ({ data: { user: { id: mockActor } } }) },
  rpc: (...args: any[]) => mockRpc(...args),
  from: () => { const chain: any = { insert: (...args: any[]) => mockInsert(...args), select: () => chain, eq: () => chain, in: () => chain, order: () => chain, single: async () => ({ data: null }), maybeSingle: async () => ({ data: null }), then: (resolve: any) => Promise.resolve({ data: [], error: null }).then(resolve) }; return chain; },
} }));

beforeEach(() => {
  jest.clearAllMocks(); mockScreen = undefined; mockCurrentChild = mockChild;
  mockRpc.mockResolvedValue({ data: [{ observation_id: '00000000-0000-4000-8000-000000000090', outcome: 'created' }], error: null });
  mockInsert.mockResolvedValue({ error: { message: 'new row violates row-level security policy' } });
  mockAddMeasurement.mockResolvedValue({ measurement: { id: 'fixture-measurement' } });
  mockRefreshGrowth.mockResolvedValue(undefined);
});
const form = { type: 'Control de prueba', date: '2026-11-03T15:00:00.000Z', notes: 'Synthetic fixture' };

test('control save works through the authorized RPC while direct inserts remain denied', async () => {
  await render(<CheckupsRoute />);
  await act(async () => { await mockScreen.onSaveCheckup(form); });
  expect(mockRpc).toHaveBeenCalledWith('record_development_observation', expect.objectContaining({ p_child_id: mockChild, p_care_space_id: mockSpace, p_domain: 'general' }));
  expect(mockInsert).not.toHaveBeenCalled();
});

test('measurements use the growth command and retry without duplicating the saved control', async () => {
  await render(<CheckupsRoute />);
  mockAddMeasurement.mockRejectedValueOnce(new Error('network unavailable'));
  await act(async () => { await expect(mockScreen.onSaveCheckup({ ...form, weight: 7 })).rejects.toThrow(/control.*guard|control.*registr/i); });
  await act(async () => { await mockScreen.onSaveCheckup({ ...form, weight: 7 }); });
  expect(mockRpc).toHaveBeenCalledTimes(2);
  expect(mockRpc.mock.calls[0][1].p_idempotency_key).toBe(mockRpc.mock.calls[1][1].p_idempotency_key);
  expect(mockAddMeasurement).toHaveBeenCalledTimes(2);
  expect(mockAddMeasurement.mock.calls[0][0].idempotencyKey).toBe(mockAddMeasurement.mock.calls[1][0].idempotencyKey);
  expect(mockInsert).not.toHaveBeenCalled();
});

test('a changed active child cannot receive this form', async () => {
  await render(<CheckupsRoute />); mockCurrentChild = '00000000-0000-4000-8000-000000000012';
  await act(async () => { await expect(mockScreen.onSaveCheckup(form)).rejects.toThrow(); });
  expect(mockRpc).not.toHaveBeenCalled(); expect(mockAddMeasurement).not.toHaveBeenCalled();
});

test('saving a future appointment does not silently enable automatic push reminders', async () => {
  await render(<CheckupsRoute />);
  await act(async () => { await mockScreen.onSaveCheckup({ ...form, nextAppointmentDate: new Date(Date.now() + 5 * 86400000).toISOString() }); });
  expect(scheduleCheckupReminder).not.toHaveBeenCalled();
});
