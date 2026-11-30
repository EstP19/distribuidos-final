import { AppAlert } from '@/ui/app-dialog-store';
import React from 'react';
import { renderRouter, screen, fireEvent, waitFor, act } from 'expo-router/testing-library';
import { Tabs, router } from 'expo-router';
import { Text } from 'react-native';
import GrowthRoute from '../../src/app/(app)/(tabs)/growth';
import { growthStore } from '../../src/modules/growth/growth-store';

const mockGuardianId = '00000000-0000-4000-8000-000000000001';
const mockChild = {
  childId: '00000000-0000-4000-8000-000000000011',
  name: 'Fixture', birthDate: '2026-01-01', careSpaceName: 'Fixture',
  careSpaceId: '00000000-0000-4000-8000-000000000010',
};
let mockSessionIsFresh = false;
let mockRegisteredBirth: { birthDate: string; birthWeightGrams: number; birthLengthCm: number; headCircumferenceCm: number } | undefined;
let mockViewedChildReference = mockChild.childId;

jest.mock('../../src/modules/platform/supabase-client', () => ({
  getActiveChild: () => mockChild,
  setActiveChild: jest.fn(),
  getSupabaseClient: () => ({
    getAgentUrl: () => 'https://backend.example',
    getSession: () => ({ guardianId: mockGuardianId, accessToken: mockSessionIsFresh ? 'fresh-session' : 'expired-session' }),
    restoreSession: async () => {
      mockSessionIsFresh = true;
      return { guardianId: mockGuardianId, accessToken: 'fresh-session' };
    },
  }),
}));
jest.mock('../../src/context/ActiveChildContext', () => ({
  useActiveChild: () => ({ activeChild: { id: mockViewedChildReference, firstName: mockChild.name, careSpaceId: mockChild.careSpaceId, ...mockRegisteredBirth } }),
}));

const originalFetch = global.fetch;
let mockFailHistory = false;
let mockFailSave = false;
let mockEmptyHistory = false;
let mockForbiddenHistory = false;
let mockSavedMeasurement: Record<string, unknown> | undefined;
beforeEach(() => {
  mockSessionIsFresh = false;
  mockRegisteredBirth = undefined;
  mockViewedChildReference = mockChild.childId;
  mockFailHistory = false;
  mockFailSave = false;
  mockEmptyHistory = false;
  mockForbiddenHistory = false;
  mockSavedMeasurement = undefined;
  growthStore.clear();
  global.fetch = jest.fn(async (input, init) => {
    const path = new URL(String(input)).pathname;
    if (path.endsWith('/child-context')) {
      if (init?.headers && (init.headers as Record<string, string>).Authorization !== 'Bearer fresh-session') {
        return new Response(JSON.stringify({ code: 'UNAUTHORIZED' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response(JSON.stringify({
        version: 'creciendo.channel.v1', requestId: 'fixture-request', childContextToken: 'signed-context',
        expiresAt: new Date(Date.now() + 120_000).toISOString(), scopeVersion: 'authorized-child-scope.v1',
        child: { reference: mockChild.childId, displayName: mockChild.name },
        capabilities: { channelVersion: 'creciendo.channel.v1', eventVersion: 'creciendo.channel-event.v1', widgetVersions: [], ndjson: true },
      }), { headers: { 'Content-Type': 'application/json' } });
    }
    if (path.endsWith('/anthropometry/growth')) return new Response(JSON.stringify({ version: 'creciendo.growth-summary.v1', requestId: 'summary-request', status: 'unavailable', code: 'RULE_UNAVAILABLE', points: [] }), { headers: { 'Content-Type': 'application/json' } });
    if (path.endsWith('/anthropometry') && init?.method === 'POST') {
      if (mockFailSave) return new Response(JSON.stringify({ code: 'PERSISTENCE_UNAVAILABLE' }), { status: 503, headers: { 'Content-Type': 'application/json' } });
      const body = JSON.parse(String(init.body));
      mockSavedMeasurement = { id: '00000000-0000-4000-8000-000000000022', ...body.measurement, localDate: String(body.measurement.occurredAt).slice(0, 10), timeZone: 'America/Bogota', measurementMethod: body.measurement.measurementMethod ?? 'unknown', sourceNote: null };
      return new Response(JSON.stringify({ version: 'creciendo.anthropometry.v1', requestId: 'create-request', outcome: 'created', measurement: mockSavedMeasurement, assessment: { status: 'rule_unavailable', reason: 'APPROVAL_UNAVAILABLE', indicator: null, ageBasis: null, ageDays: null, zScore: null, percentile: null } }), { headers: { 'Content-Type': 'application/json' } });
    }
    if (mockForbiddenHistory) return new Response(JSON.stringify({ code: 'FORBIDDEN' }), { status: 403, headers: { 'Content-Type': 'application/json' } });
    if (mockFailHistory) throw new TypeError('Network request failed');
    return new Response(JSON.stringify({
      version: 'creciendo.anthropometry.v1', requestId: 'history-request', nextCursor: null,
      measurements: [...(mockEmptyHistory ? [] : [{ id: '00000000-0000-4000-8000-000000000021', measurementType: 'weight', value: '5.400', unit: 'kg', occurredAt: '2026-10-01T12:00:00.000Z', localDate: '2026-10-01', timeZone: 'America/Bogota', measurementMethod: 'digital_scale', provenanceType: 'guardian', sourceNote: null }]), ...(mockSavedMeasurement ? [mockSavedMeasurement] : [])],
    }), { headers: { 'Content-Type': 'application/json' } });
  });
});
afterEach(() => { growthStore.clear(); global.fetch = originalFetch; });

test('keeps the same-child history cached when leaving and returning to Crecer', async () => {
  mockRegisteredBirth = { birthDate: mockChild.birthDate, birthWeightGrams: 2980, birthLengthCm: 49, headCircumferenceCm: 34.2 };
  await renderRouter({
    _layout: () => <Tabs><Tabs.Screen name="index" /><Tabs.Screen name="growth" /></Tabs>,
    index: () => <Text>Fixture Home</Text>,
    growth: GrowthRoute,
  }, { initialUrl: '/growth' });
  await waitFor(() => expect(growthStore.getMeasurements()).toHaveLength(1));
  await waitFor(() => expect(growthStore.getGrowthSummaryState().status).toBe('unavailable'));
  const historyCalls = () => (global.fetch as jest.Mock).mock.calls.filter(([url, options]) => new URL(String(url)).pathname.endsWith('/anthropometry') && options?.method !== 'POST').length;
  const before = historyCalls();
  const requestsBefore = (global.fetch as jest.Mock).mock.calls.length;
  for (let visit = 0; visit < 3; visit += 1) {
    await act(async () => router.navigate('/'));
    expect(growthStore.getMeasurements()).toHaveLength(1);
    await act(async () => router.navigate('/growth'));
    await waitFor(() => expect(screen.getByTestId('btn-new-record')).toBeTruthy());
    expect(screen.getByTestId('growth-observed-chart')).toBeTruthy();
    expect(screen.getByTestId('registered-birth-source')).toBeTruthy();
    expect(screen.queryByTestId('growth-chart-loading')).toBeNull();
  }
  expect(historyCalls()).toBe(before);
  expect((global.fetch as jest.Mock).mock.calls).toHaveLength(requestsBefore);
  expect(growthStore.getMeasurements()).toHaveLength(1);
});

test('shows registered birth metadata after an authorized empty history, and never after a denied history', async () => {
  mockRegisteredBirth = { birthDate: mockChild.birthDate, birthWeightGrams: 2980, birthLengthCm: 49, headCircumferenceCm: 34.2 };
  mockEmptyHistory = true;
  mockForbiddenHistory = true;
  await renderRouter({ growth: GrowthRoute }, { initialUrl: '/growth' });
  await waitFor(() => expect(screen.getByTestId('retry-growth-load')).toBeTruthy());
  expect(screen.queryByTestId('registered-birth-source')).toBeNull();
  expect(screen.queryByTestId('birth-record-WEIGHT')).toBeNull();
  expect(screen.queryByTestId('growth-observed-point')).toBeNull();
  mockForbiddenHistory = false;
  await fireEvent.press(screen.getByTestId('retry-growth-load'));
  await waitFor(() => expect(screen.getByTestId('birth-record-WEIGHT')).toBeTruthy());
  expect(screen.getAllByText('2.98 kg').length).toBeGreaterThan(0);
  expect(screen.getByTestId('registered-birth-source')).toBeTruthy();
  expect(growthStore.getMeasurements()).toHaveLength(0);
});

test('does not reuse birth metadata for a newly viewed child whose scope is not authorized yet', async () => {
  mockRegisteredBirth = { birthDate: mockChild.birthDate, birthWeightGrams: 2980, birthLengthCm: 49, headCircumferenceCm: 34.2 };
  await renderRouter({ _layout: () => <Tabs><Tabs.Screen name="index" /><Tabs.Screen name="growth" /></Tabs>, index: () => <Text>Fixture Home</Text>, growth: GrowthRoute }, { initialUrl: '/growth' });
  await waitFor(() => expect(screen.getByTestId('registered-birth-source')).toBeTruthy());
  mockViewedChildReference = '00000000-0000-4000-8000-000000000099';
  await act(async () => router.navigate('/'));
  await act(async () => router.navigate('/growth'));
  await waitFor(() => expect(screen.getByTestId('btn-new-record')).toBeTruthy());
  expect(screen.queryByTestId('registered-birth-source')).toBeNull();
  expect(screen.queryByText('2.98 kg')).toBeNull();
});

test('loads backend measurements through the focused route after refreshing an expired session', async () => {
  await renderRouter({ growth: GrowthRoute }, { initialUrl: '/growth' });
  await waitFor(() => expect(screen.getByText('5.400 kg')).toBeTruthy());
  expect(mockSessionIsFresh).toBe(true);
  expect(screen.queryByText('No hay mediciones registradas')).toBeNull();
});

test('shows the request failure and loads records when the guardian retries', async () => {
  mockFailHistory = true;
  await renderRouter({ growth: GrowthRoute }, { initialUrl: '/growth' });
  await waitFor(() => expect(screen.getByText('Historial no disponible')).toBeTruthy());
  expect(screen.getByTestId('growth-chart-summary-error')).toBeTruthy();
  expect(screen.queryByText('No hay mediciones registradas')).toBeNull();
  mockFailHistory = false;
  await fireEvent.press(screen.getByTestId('retry-growth-load'));
  await waitFor(() => expect(screen.getByText('5.400 kg')).toBeTruthy());
});

test('submits a new measurement from the real screen and reloads the saved backend record', async () => {
  await renderRouter({ growth: GrowthRoute }, { initialUrl: '/growth' });
  await waitFor(() => expect(screen.getByText('5.400 kg')).toBeTruthy());
  await fireEvent.press(screen.getByTestId('btn-new-record'));
  await fireEvent.changeText(screen.getByTestId('input-weight'), '7,125');
  await fireEvent.press(screen.getByTestId('btn-save-measurement'));
  await waitFor(() => expect(screen.getByText('7.125 kg')).toBeTruthy());
  expect(screen.getByText('Registros (2)')).toBeTruthy();
  expect(mockSavedMeasurement).toMatchObject({ measurementType: 'weight', value: '7.125', unit: 'kg' });
});

test('restores the add button after leaving a rejected form and returning to the tab', async () => {
  const alert = jest.spyOn(AppAlert, 'alert').mockImplementation(() => {});
  try {
    mockFailSave = true;
    await renderRouter({ _layout: () => <Tabs><Tabs.Screen name="index" /><Tabs.Screen name="growth" /></Tabs>, index: () => <Text>Fixture home</Text>, growth: GrowthRoute }, { initialUrl: '/growth' });
    await waitFor(() => expect(screen.getByText('5.400 kg')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('btn-new-record'));
    await fireEvent.changeText(screen.getByTestId('input-weight'), '7,125');
    await fireEvent.press(screen.getByTestId('btn-save-measurement'));
    await waitFor(() => expect(alert).toHaveBeenCalled());
    await act(async () => router.navigate('/'));
    await act(async () => router.navigate('/growth'));
    await waitFor(() => expect(screen.getByTestId('btn-new-record')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('btn-new-record'));
    expect(screen.getByTestId('input-weight').props.value).toBe('7,125');
  } finally { alert.mockRestore(); }
});
