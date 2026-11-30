import type { ActiveChildData, SupabaseSession } from '../platform/supabase-client';
import type { BackendAnthropometryMeasurement, BackendGrowthSummaryPoint } from './growth-contracts';
import { createGrowthStore } from './growth-store';
import type { AcquireChildContextResult } from '../dashboard/child-context-client';

const guardianId = '00000000-0000-4000-8000-000000000001';
const childOne: ActiveChildData = { childId: '00000000-0000-4000-8000-000000000011', name: 'A', birthDate: '2020-01-01', careSpaceName: 'Casa A', careSpaceId: '00000000-0000-4000-8000-000000000010', contextToken: 'context-a' };
const childTwo: ActiveChildData = { ...childOne, childId: '00000000-0000-4000-8000-000000000012', name: 'B', contextToken: 'context-b' };
const session: SupabaseSession = { accessToken: 'token', refreshToken: 'refresh', expiresAt: Date.now() + 60_000, guardianId };

function measurement(id: string): BackendAnthropometryMeasurement {
  return { id, measurementType: 'weight', value: '5.400', unit: 'kg', occurredAt: '2026-08-30T12:00:00.000Z', localDate: '2026-08-30', timeZone: 'America/Bogota', measurementMethod: 'digital_scale', provenanceType: 'guardian' };
}

const summaryPoint: BackendGrowthSummaryPoint = {
  occurredAt: '2026-08-30T12:00:00.000Z',
  measurementType: 'weight',
  value: '5.400',
  unit: 'kg',
  indicator: 'weight_for_age',
  ageBasis: 'chronological',
  ageDays: 240,
  status: 'calculated',
  zScore: '0.1250',
  percentile: '54.9700',
  interpretation: 'within_expected',
  warnings: [],
  provenance: {
    standardKey: 'growth.who_2006',
    standardVersion: '2006.1',
    referenceCode: 'WHO_CHILD_GROWTH',
    citationHandle: 'citation:v1:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  },
};

describe('growth-store scope safety', () => {
  test('a stuck session restoration leaves loading and allows a real retry',async()=>{
    jest.useFakeTimers();
    try{
      const restoreSession=jest.fn().mockImplementationOnce(()=>new Promise(()=>{})).mockResolvedValue(session);
      const acquireChildContext=jest.fn().mockResolvedValue({status:'success',contextToken:'fixture-context',expiresAt:new Date(Date.now()+60000).toISOString(),scope:{guardianId,careSpaceId:childOne.careSpaceId,childId:childOne.childId,childFirstName:'Fixture',contextToken:'fixture-context',updatedAt:new Date().toISOString()}});
      const listMeasurements=jest.fn().mockResolvedValue({ok:true,measurements:[measurement('confirmed')],nextCursor:null});
      const getGrowthSummary=jest.fn().mockResolvedValue({ok:true,status:'ready',points:[summaryPoint]});
      const store=createGrowthStore({getActiveChild:()=>childOne,getSession:()=>session,restoreSession,refreshChildContext:true,acquireChildContext,growthClient:{listMeasurements,getGrowthSummary}});
      const first=store.loadFromSupabase();
      await jest.advanceTimersByTimeAsync(30001);await first;
      expect(store.getLoadState().status).toBe('error');expect(store.getGrowthSummaryState().status).toBe('error');
      await store.loadFromSupabase();expect(listMeasurements).toHaveBeenCalledTimes(1);expect(store.getMeasurements()).toHaveLength(1);
    }finally{jest.useRealTimers();}
  });
  test('starts cache freshness when a slow response finishes, not when navigation started', async () => {
    jest.useFakeTimers();
    try {
      const listMeasurements = jest.fn().mockImplementation(async () => {
        jest.advanceTimersByTime(40_000);
        return { ok: true, measurements: [measurement('slow')], nextCursor: null };
      });
      const getGrowthSummary = jest.fn().mockImplementation(async () => {
        jest.advanceTimersByTime(25_000);
        return { ok: true, status: 'ready', points: [summaryPoint] };
      });
      const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, growthClient: { listMeasurements, getGrowthSummary } });
      await store.loadFromSupabase();
      await store.loadFromSupabase();
      expect(listMeasurements).toHaveBeenCalledTimes(1);
      expect(getGrowthSummary).toHaveBeenCalledTimes(1);
    } finally { jest.useRealTimers(); }
  });

  test('backs off an evaluation failure and retries only evaluation while history is fresh', async () => {
    jest.useFakeTimers();
    try {
      const listMeasurements = jest.fn().mockResolvedValue({ ok: true, measurements: [measurement('confirmed')], nextCursor: null });
      const getGrowthSummary = jest.fn().mockResolvedValueOnce({ ok: false, code: 'NETWORK_ERROR' })
        .mockResolvedValue({ ok: true, status: 'ready', points: [summaryPoint] });
      const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, growthClient: { listMeasurements, getGrowthSummary } });
      await store.loadFromSupabase();
      await store.loadFromSupabase();
      expect(listMeasurements).toHaveBeenCalledTimes(1);
      expect(getGrowthSummary).toHaveBeenCalledTimes(1);
      expect(store.getMeasurements()).toHaveLength(1);
      jest.advanceTimersByTime(30_001);
      await store.loadFromSupabase();
      expect(listMeasurements).toHaveBeenCalledTimes(1);
      expect(getGrowthSummary).toHaveBeenCalledTimes(2);
      expect(store.getGrowthSummaryState().status).toBe('ready');
    } finally { jest.useRealTimers(); }
  });

  test('keeps the populated screen visible during a warm refresh', async () => {
    let finish!: (value: unknown) => void;
    const listMeasurements = jest.fn().mockResolvedValueOnce({ ok: true, measurements: [measurement('confirmed')], nextCursor: null })
      .mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    const getGrowthSummary = jest.fn().mockResolvedValue({ ok: true, status: 'ready', points: [summaryPoint] });
    const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, growthClient: { listMeasurements: listMeasurements as never, getGrowthSummary } });
    await store.loadFromSupabase();
    const refresh = store.loadFromSupabase(true);
    expect(store.getLoadState().status).toBe('ready');
    expect(store.getGrowthSummaryState()).toMatchObject({ status: 'ready', points: [summaryPoint] });
    expect(store.getMeasurements()).toHaveLength(1);
    finish({ ok: true, measurements: [measurement('confirmed')], nextCursor: null });
    await refresh;
  });

  test('does not reuse a completed cache beyond the verified child-context expiry', async () => {
    jest.useFakeTimers();
    try {
      const expiresAt = new Date(Date.now() + 20_000).toISOString();
      const acquireChildContext = jest.fn().mockResolvedValue({ status: 'success', contextToken: 'renewed', expiresAt, scope: { guardianId, careSpaceId: childOne.careSpaceId, childId: childOne.childId, childFirstName: 'A', updatedAt: new Date().toISOString() } });
      const listMeasurements = jest.fn().mockResolvedValue({ ok: true, measurements: [measurement('confirmed')], nextCursor: null });
      const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, refreshChildContext: true, acquireChildContext, growthClient: { listMeasurements } });
      await store.loadFromSupabase();
      jest.advanceTimersByTime(20_001);
      await store.loadFromSupabase();
      expect(acquireChildContext).toHaveBeenCalledTimes(2);
      expect(listMeasurements).toHaveBeenCalledTimes(2);
    } finally { jest.useRealTimers(); }
  });

  test('a denied write cancels an older read so its late response cannot restore the cache', async () => {
    let finish!: (value: unknown) => void;
    const listMeasurements = jest.fn().mockResolvedValueOnce({ ok: true, measurements: [measurement('initial')], nextCursor: null })
      .mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    const submitMeasurement = jest.fn().mockResolvedValue({ status: 'error', code: 'UNAUTHORIZED', message: 'Access denied' });
    const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, growthClient: { listMeasurements: listMeasurements as never }, submitClient: { submitMeasurement } });
    await store.loadFromSupabase();
    const pending = store.loadFromSupabase(true);
    await expect(store.addMeasurement({ measurementType: 'WEIGHT', value: '5.400', unit: 'kg' })).rejects.toThrow('UNAUTHORIZED');
    finish({ ok: true, measurements: [measurement('late')], nextCursor: null });
    await pending;
    expect(store.getMeasurements()).toEqual([]);
    expect(store.getLoadState().errorCode).toBe('UNAUTHORIZED');
  });

  test('removes previously cached history when renewed child authorization is denied', async () => {
    const acquireChildContext = jest.fn().mockResolvedValue({ status: 'success', contextToken: 'renewed-context', scope: { guardianId, careSpaceId: childOne.careSpaceId, childId: childOne.childId, childFirstName: 'A', updatedAt: '2026-10-29T12:00:00.000Z' } });
    const listMeasurements = jest.fn().mockResolvedValue({ ok: true, measurements: [measurement('previously-authorized')], nextCursor: null });
    const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, refreshChildContext: true, acquireChildContext, growthClient: { listMeasurements } });
    await store.loadFromSupabase();
    expect(store.getMeasurements()).toHaveLength(1);
    acquireChildContext.mockResolvedValue({ status: 'error', code: 'REVOKED', message: 'Access revoked' });
    await store.loadFromSupabase(true);
    expect(store.getLoadState()).toEqual({ status: 'error', errorCode: 'REVOKED' });
    expect(store.getMeasurements()).toEqual([]);
  });

  test('removes history if the summary reports authorization loss after a successful history response', async () => {
    const listMeasurements = jest.fn().mockResolvedValue({ ok: true, measurements: [measurement('previously-authorized')], nextCursor: null });
    const getGrowthSummary = jest.fn().mockResolvedValue({ ok: false, code: 'NOT_AUTHORIZED' });
    const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, growthClient: { listMeasurements, getGrowthSummary } });
    await store.loadFromSupabase();
    expect(store.getGrowthSummaryState().status).toBe('error');
    expect(store.getMeasurements()).toEqual([]);
  });

  test('a confirmed write invalidates a still-fresh read cache', async () => {
    const listMeasurements = jest.fn().mockResolvedValue({ ok: true, measurements: [measurement('old')], nextCursor: null });
    const getGrowthSummary = jest.fn().mockResolvedValue({ ok: true, status: 'ready', points: [] });
    const saved = { id: 'new', childId: childOne.childId, careSpaceId: childOne.careSpaceId, measurementType: 'WEIGHT' as const, value: '5.400', unit: 'kg' as const, measuredAt: '2026-08-30T12:00:00.000Z', source: 'GUARDIAN_OBSERVATION' as const };
    const submitMeasurement = jest.fn().mockResolvedValue({ status: 'success', measurement: saved });
    const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, growthClient: { listMeasurements, getGrowthSummary }, submitClient: { submitMeasurement } });
    await store.loadFromSupabase();
    await store.addMeasurement({ measurementType: 'WEIGHT', value: '5.400', unit: 'kg' });
    expect(store.getMeasurementById('new')).toEqual(saved);
    listMeasurements.mockResolvedValue({ ok: true, measurements: [measurement('new'), measurement('old')], nextCursor: null });
    await store.loadFromSupabase();
    expect(listMeasurements).toHaveBeenCalledTimes(2);
    expect(getGrowthSummary).toHaveBeenCalledTimes(2);
    expect(store.getMeasurements()).toHaveLength(2);
  });

  test('an authorization failure is retried instead of becoming a cached empty result', async () => {
    const listMeasurements = jest.fn().mockResolvedValue({ ok: false, code: 'NOT_AUTHORIZED' });
    const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, growthClient: { listMeasurements } });
    await store.loadFromSupabase();
    await store.loadFromSupabase();
    expect(listMeasurements).toHaveBeenCalledTimes(2);
    expect(store.getLoadState().status).toBe('error');
    expect(store.getMeasurements()).toEqual([]);
  });

  test('coalesces concurrent loads for the same guardian and child', async () => {
    const resolvers: ((value: unknown) => void)[] = [];
    const listMeasurements = jest.fn(() => new Promise((resolve) => { resolvers.push(resolve); }));
    const getGrowthSummary = jest.fn().mockResolvedValue({ ok: true, status: 'ready', points: [] });
    const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, growthClient: { listMeasurements: listMeasurements as never, getGrowthSummary } });
    const first = store.loadFromSupabase();
    const second = store.loadFromSupabase();
    resolvers.forEach((resolve) => resolve({ ok: true, measurements: [measurement('cached')], nextCursor: null }));
    await Promise.all([first, second]);
    expect(listMeasurements).toHaveBeenCalledTimes(1);
    expect(getGrowthSummary).toHaveBeenCalledTimes(1);
  });

  test('reuses a fresh result on return and revalidates after its bounded cache lifetime', async () => {
    jest.useFakeTimers();
    try {
      const listMeasurements = jest.fn().mockResolvedValue({ ok: true, measurements: [measurement('cached')], nextCursor: null });
      const getGrowthSummary = jest.fn().mockResolvedValue({ ok: true, status: 'ready', points: [summaryPoint] });
      const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, growthClient: { listMeasurements, getGrowthSummary } });
      await store.loadFromSupabase();
      jest.advanceTimersByTime(30_000);
      await store.loadFromSupabase();
      expect(listMeasurements).toHaveBeenCalledTimes(1);
      expect(store.getMeasurements()).toHaveLength(1);
      jest.advanceTimersByTime(31_000);
      await store.loadFromSupabase();
      expect(listMeasurements).toHaveBeenCalledTimes(2);
      expect(getGrowthSummary).toHaveBeenCalledTimes(2);
    } finally { jest.useRealTimers(); }
  });

  test('does not expose cached records or summaries after a guardian change for the same child', async () => {
    let currentSession: Readonly<{ guardianId: string }> | null = session;
    const listMeasurements = jest.fn().mockResolvedValue({ ok: true, measurements: [measurement('private')], nextCursor: null });
    const getGrowthSummary = jest.fn().mockResolvedValue({ ok: true, status: 'ready', points: [summaryPoint] });
    const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => currentSession, growthClient: { listMeasurements, getGrowthSummary } });
    await store.loadFromSupabase();
    currentSession = { guardianId: '00000000-0000-4000-8000-000000000099' };
    expect(store.getMeasurements()).toEqual([]);
    expect(store.getMeasurementById('private')).toBeUndefined();
    expect(store.getGrowthSummaryState().points).toEqual([]);
    currentSession = null;
    expect(store.getMeasurements()).toEqual([]);
  });

  test('refreshes the guardian session before requesting a fresh child context', async () => {
    let sessionIsFresh = false;
    const restoreSession = jest.fn(async () => {
      sessionIsFresh = true;
      return session;
    });
    const acquireChildContext = jest.fn(async () => {
      if (!sessionIsFresh) return { status: 'error' as const, code: 'UNAUTHORIZED' as const, message: 'Expired session' };
      return {
        status: 'success' as const,
        contextToken: 'renewed-context',
        expiresAt: '2026-10-28T20:02:00.000Z',
        scope: { guardianId, careSpaceId: childOne.careSpaceId, childId: childOne.childId, childFirstName: childOne.name, contextToken: 'renewed-context', updatedAt: '2026-10-28T20:00:00.000Z' },
      };
    });
    const listMeasurements = jest.fn().mockResolvedValue({ ok: true, measurements: [measurement('restored-measurement')], nextCursor: null });
    const store = createGrowthStore({
      getActiveChild: () => childOne,
      getSession: () => session,
      growthClient: { listMeasurements },
      refreshChildContext: true,
      restoreSession,
      acquireChildContext,
    });

    await store.loadFromSupabase();

    expect(restoreSession).toHaveBeenCalledTimes(1);
    expect(store.getMeasurements()).toEqual([expect.objectContaining({ id: 'restored-measurement', value: '5.400' })]);
    expect(store.getLoadState().status).toBe('ready');
    expect(listMeasurements).toHaveBeenCalledWith(expect.objectContaining({ scope: expect.objectContaining({ contextToken: 'renewed-context' }) }));
  });

  test('does not query without a signed active-child context', async () => {
    const listMeasurements = jest.fn();
    const store = createGrowthStore({ getActiveChild: () => ({ ...childOne, contextToken: undefined }), getSession: () => session, growthClient: { listMeasurements } });

    await store.loadFromSupabase();

    expect(listMeasurements).not.toHaveBeenCalled();
    expect(store.getLoadState()).toEqual({ status: 'idle', errorCode: undefined });
  });

  test('does not load data if restoring the session switches guardians', async () => {
    const listMeasurements = jest.fn();
    const acquireChildContext = jest.fn();
    const store = createGrowthStore({
      getActiveChild: () => childOne,
      getSession: () => session,
      restoreSession: async () => ({ guardianId: 'another-guardian' }),
      refreshChildContext: true,
      acquireChildContext,
      growthClient: { listMeasurements },
    });

    await store.loadFromSupabase();

    expect(acquireChildContext).not.toHaveBeenCalled();
    expect(listMeasurements).not.toHaveBeenCalled();
    expect(store.getLoadState()).toEqual({ status: 'error', errorCode: 'UNAUTHORIZED' });
    expect(store.getGrowthSummaryState()).toMatchObject({ status: 'error', errorCode: 'UNAUTHORIZED', points: [] });
  });

  test('exposes a retryable error when the backend cannot load history', async () => {
    const listMeasurements = jest.fn().mockResolvedValue({ ok: false, code: 'NETWORK_ERROR' });
    const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, growthClient: { listMeasurements } });

    await store.loadFromSupabase();

    expect(store.getLoadState()).toEqual({ status: 'error', errorCode: 'NETWORK_ERROR' });
  });

  test('does not publish a late response after the active child changes', async () => {
    let activeChild: ActiveChildData | null = childOne;
    let resolveFirst: ((value: { ok: true; measurements: BackendAnthropometryMeasurement[]; nextCursor: null }) => void) | undefined;
    const listMeasurements = jest.fn()
      .mockImplementationOnce(() => new Promise((resolve) => { resolveFirst = resolve; }))
      .mockResolvedValueOnce({ ok: true, measurements: [measurement('child-two-measurement')], nextCursor: null });
    const store = createGrowthStore({ getActiveChild: () => activeChild, getSession: () => session, growthClient: { listMeasurements } });

    const firstLoad = store.loadFromSupabase();
    activeChild = childTwo;
    const secondLoad = store.loadFromSupabase();
    resolveFirst?.({ ok: true, measurements: [measurement('child-one-measurement')], nextCursor: null });
    await Promise.all([firstLoad, secondLoad]);

    expect(store.getMeasurements().map((item) => item.id)).toEqual(['child-two-measurement']);
  });

  test('clear prevents an in-flight response from repopulating the store', async () => {
    let resolveRequest: ((value: { ok: true; measurements: BackendAnthropometryMeasurement[]; nextCursor: null }) => void) | undefined;
    const listMeasurements = jest.fn().mockImplementation(() => new Promise((resolve) => { resolveRequest = resolve; }));
    const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, growthClient: { listMeasurements } });

    const load = store.loadFromSupabase();
    store.clear();
    resolveRequest?.({ ok: true, measurements: [measurement('late')], nextCursor: null });
    await load;

    expect(store.getMeasurements()).toEqual([]);
  });

  test('does not add a local measurement when the backend rejects the command', async () => {
    const submitMeasurement = jest.fn().mockResolvedValue({ status: 'error', code: 'EVALUATION_FAILED', message: 'safe' });
    const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, submitClient: { submitMeasurement } });

    await expect(store.addMeasurement({ measurementType: 'WEIGHT', value: '5.400', unit: 'kg' })).rejects.toMatchObject({ code: 'EVALUATION_FAILED' });
    expect(store.getMeasurements()).toEqual([]);
  });

  test('refreshes the short-lived child context before a measurement command', async () => {
    const submitMeasurement = jest.fn().mockResolvedValue({
      status: 'success',
      measurement: {
        id: 'fresh-measurement',
        measurementType: 'WEIGHT',
        value: '5.400',
        unit: 'kg',
        measuredAt: '2026-08-30T12:00:00.000Z',
        source: 'GUARDIAN_OBSERVATION',
      },
    });
    const acquireChildContext = jest.fn().mockResolvedValue({
      status: 'success',
      contextToken: 'fresh-context',
      expiresAt: '2026-08-30T12:02:00.000Z',
      scope: { ...childOne, childFirstName: childOne.name, contextToken: 'fresh-context', updatedAt: '2026-08-30T12:00:00.000Z' },
    });
    const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, submitClient: { submitMeasurement }, acquireChildContext, refreshChildContext: true });

    await store.addMeasurement({ measurementType: 'WEIGHT', value: '5.400', unit: 'kg' });

    expect(acquireChildContext).toHaveBeenCalledWith(expect.objectContaining({ guardianId, careSpaceId: childOne.careSpaceId, childId: childOne.childId }));
    expect(submitMeasurement).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ scope: expect.objectContaining({ contextToken: 'fresh-context' }) }));
  });

  test('does not restore an old child when context refresh completes after a switch', async () => {
    let activeChild: ActiveChildData = childOne;
    let resolveContext: ((value: AcquireChildContextResult) => void) | undefined;
    const submitMeasurement = jest.fn();
    const acquireChildContext = jest.fn((): Promise<AcquireChildContextResult> => new Promise((resolve) => { resolveContext = resolve; }));
    const store = createGrowthStore({ getActiveChild: () => activeChild, getSession: () => session, submitClient: { submitMeasurement }, acquireChildContext, refreshChildContext: true });

    const pending = store.addMeasurement({ measurementType: 'WEIGHT', value: '5.400', unit: 'kg' });
    activeChild = childTwo;
    resolveContext?.({ status: 'success', contextToken: 'stale-context', expiresAt: '2026-08-30T12:02:00.000Z', scope: { guardianId, careSpaceId: childOne.careSpaceId, childId: childOne.childId, childFirstName: childOne.name, contextToken: 'stale-context', updatedAt: '2026-08-30T12:00:00.000Z' } });

    await expect(pending).rejects.toMatchObject({ code: 'STALE' });
    expect(submitMeasurement).not.toHaveBeenCalled();
  });

  test('preserves a ready backend summary without calculating locally', async () => {
    const listMeasurements = jest.fn().mockResolvedValue({ ok: true, measurements: [measurement('m-1')], nextCursor: null });
    const getGrowthSummary = jest.fn().mockResolvedValue({ ok: true, status: 'ready', points: [summaryPoint] });
    const store = createGrowthStore({ getActiveChild: () => childOne, getSession: () => session, growthClient: { listMeasurements, getGrowthSummary } });

    await store.loadFromSupabase();

    expect(getGrowthSummary).toHaveBeenCalledTimes(1);
    expect(store.getGrowthSummaryState()).toEqual({ scopeKey: `${guardianId}|${childOne.careSpaceId}|${childOne.childId}|anthropometry.v1`, status: 'ready', points: [summaryPoint], errorCode: undefined });
  });

  test('aborts an in-flight backend summary when the active child changes', async () => {
    let activeChild: ActiveChildData | null = childOne;
    let resolveSummary: ((value: { ok: true; status: 'ready'; points: BackendGrowthSummaryPoint[] }) => void) | undefined;
    let firstSummarySignal: AbortSignal | undefined;
    const listMeasurements = jest.fn().mockResolvedValue({ ok: true, measurements: [], nextCursor: null });
    const getGrowthSummary = jest.fn().mockImplementation(({ signal }: { signal: AbortSignal }) => {
      if (!firstSummarySignal) {
        firstSummarySignal = signal;
        return new Promise((resolve) => { resolveSummary = resolve; });
      }
      return Promise.resolve({ ok: true, status: 'ready', points: [] });
    });
    const store = createGrowthStore({ getActiveChild: () => activeChild, getSession: () => session, growthClient: { listMeasurements, getGrowthSummary } });

    const firstLoad = store.loadFromSupabase();
    await Promise.resolve();
    activeChild = childTwo;
    const secondLoad = store.loadFromSupabase();
    resolveSummary?.({ ok: true, status: 'ready', points: [] });
    await Promise.all([firstLoad, secondLoad]);

    expect(firstSummarySignal?.aborted).toBe(true);
    expect(store.getGrowthSummaryState()).toEqual({ scopeKey: `${guardianId}|${childTwo.careSpaceId}|${childTwo.childId}|anthropometry.v1`, status: 'ready', points: [], errorCode: undefined });
  });
});
