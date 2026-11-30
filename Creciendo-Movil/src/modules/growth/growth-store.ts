import { useEffect, useState } from 'react';
import { getActiveChild, getSupabaseClient, onActiveChildScopeChange, setActiveChild, type ActiveChildData } from '../platform/supabase-client';
import type { ActiveChildScope } from '../dashboard/active-child-state';
import { CreciendoChildContextClient, type AcquireChildContextRequest, type AcquireChildContextResult } from '../dashboard/child-context-client';
import { MeasurementSubmitClient, measurementSubmitClient } from './measurement-submit';
import { GrowthClient } from './growth-client';
import type { BackendAnthropometryMeasurement, BackendGrowthSummaryPoint, BackendGrowthChart, GrowthEvaluationResult, AnthropometryMeasurement } from './growth-contracts';

export interface GrowthStoreDependencies {
  readonly getActiveChild?: () => ActiveChildData | null;
  readonly getSession?: () => Readonly<{ guardianId: string }> | null;
  readonly restoreSession?: () => Promise<Readonly<{ guardianId: string }> | null>;
  readonly growthClient?: Pick<GrowthClient, 'listMeasurements'> & Partial<Pick<GrowthClient, 'getGrowthSummary'>>;
  readonly submitClient?: Pick<MeasurementSubmitClient, 'submitMeasurement'>;
  readonly now?: () => string;
  /** Refreshes the 120-second child context before growth requests. Enabled by the runtime singleton. */
  readonly refreshChildContext?: boolean;
  readonly acquireChildContext?: (request: AcquireChildContextRequest) => Promise<AcquireChildContextResult>;
}

export type GrowthLoadState = Readonly<{
  status: 'idle' | 'loading' | 'ready' | 'error';
  errorCode?: string;
}>;

export type GrowthSummaryState = Readonly<{
  scopeKey?: string;
  status: 'idle' | 'loading' | 'ready' | 'unavailable' | 'error';
  points: readonly BackendGrowthSummaryPoint[];
  chart?: BackendGrowthChart;
  errorCode?: string;
}>;

export interface GrowthStore {
  getMeasurements(): AnthropometryMeasurement[];
  getMeasurementById(id: string): AnthropometryMeasurement | undefined;
  getEvaluationForMeasurement(measurementId: string): GrowthEvaluationResult | undefined;
  getLoadState(): GrowthLoadState;
  getGrowthSummaryState(): GrowthSummaryState;
  loadFromSupabase(force?: boolean): Promise<void>;
  addMeasurement(input: Readonly<{
    idempotencyKey?: string;
    childId?: string;
    careSpaceId?: string;
    measurementType: AnthropometryMeasurement['measurementType'];
    value: string | number;
    unit: AnthropometryMeasurement['unit'];
    method?: AnthropometryMeasurement['method'];
    measuredAt?: string;
    source?: AnthropometryMeasurement['source'];
    notes?: string;
  }>): Promise<{ measurement: AnthropometryMeasurement; evaluation?: GrowthEvaluationResult }>;
  deleteMeasurement(id: string): boolean;
  clear(): void;
  subscribe(listener: () => void): () => void;
}

function mapMeasurement(scope: ActiveChildScope, value: BackendAnthropometryMeasurement): AnthropometryMeasurement {
  const measurementType = value.measurementType === 'weight' ? 'WEIGHT' : value.measurementType === 'head_circumference' ? 'HEAD_CIRCUMFERENCE' : 'LENGTH_HEIGHT';
  const method = value.measurementMethod === 'stadiometer' ? 'STANDING_HEIGHT' : value.measurementMethod === 'length_board' ? 'RECUMBENT_LENGTH' : value.measurementMethod === 'digital_scale' ? 'SCALE_DIGITAL' : value.measurementMethod === 'mechanical_scale' ? 'SCALE_ANALOG' : value.measurementMethod === 'tape_measure' ? 'MEASURING_TAPE' : undefined;
  const source = value.provenanceType === 'professional' ? 'CLINICIAN_ENTRY' : value.provenanceType === 'import' ? 'DEVICE_SYNC' : 'GUARDIAN_OBSERVATION';
  return Object.freeze({ id: value.id, childId: scope.childId, careSpaceId: scope.careSpaceId, measurementType, value: value.value, unit: value.unit, measuredAt: value.occurredAt, localDate: value.localDate, method, source, notes: value.sourceNote ?? undefined });
}

function createStoreError(code: string): Error & { readonly code: string } {
  const error = new Error(code) as Error & { readonly code: string };
  Object.defineProperty(error, 'code', { value: code, enumerable: true });
  return error;
}

export function createGrowthStore(dependencies: GrowthStoreDependencies = {}): GrowthStore {
  const readActiveChild = dependencies.getActiveChild ?? getActiveChild;
  const readSession = dependencies.getSession ?? (() => {
    const session = getSupabaseClient().getSession();
    return session ? { guardianId: session.guardianId } : null;
  });
  const growthApiClient = dependencies.growthClient ?? new GrowthClient();
  const submitClient = dependencies.submitClient ?? measurementSubmitClient;
  const now = dependencies.now ?? (() => new Date().toISOString());
  const refreshChildContext = dependencies.refreshChildContext ?? false;
  const contextClient = new CreciendoChildContextClient();
  const acquireChildContext = dependencies.acquireChildContext ?? ((request) => contextClient.acquireChildContext(request));
  let measurementsStore: AnthropometryMeasurement[] = [];
  const evaluationsStore = new Map<string, GrowthEvaluationResult>();
  let loadedScopeKey: string | null = null;
  let loadedSummaryScopeKey: string | null = null;
  let cacheValidatedAt: number | null = null;
  let cacheAuthorizedUntil = 0;
  let summaryRetryAfter = 0;
  let pendingLoad: { key: string | null; promise: Promise<void> } | null = null;
  let loadGeneration = 0;
  let loadController: AbortController | null = null;
  let loadState: GrowthLoadState = { status: 'idle', errorCode: undefined };
  let summaryState: GrowthSummaryState = { status: 'idle', points: [], errorCode: undefined };
  const listeners = new Set<() => void>();

  function notifyListeners(): void {
    listeners.forEach((listener) => listener());
  }

  function activeScope(): ActiveChildScope | null {
    const child = readActiveChild();
    const session = readSession();
    if (!child?.childId || !child.careSpaceId || !session?.guardianId) return null;
    if (!child.contextToken && !refreshChildContext) return null;
    return Object.freeze({
      guardianId: session.guardianId,
      careSpaceId: child.careSpaceId,
      childId: child.childId,
      childFirstName: child.name,
      contextToken: child.contextToken || '',
      updatedAt: now(),
    });
  }

  async function requestScope(scope: ActiveChildScope, signal?: AbortSignal): Promise<ActiveChildScope & { authorizationExpiresAt?: number }> {
    if (!refreshChildContext) return scope;
    if (dependencies.restoreSession) {
      const session = await dependencies.restoreSession();
      if (!session || session.guardianId !== scope.guardianId || readSession()?.guardianId !== scope.guardianId) throw createStoreError('UNAUTHORIZED');
    }
    const child = readActiveChild();
    if (!child || child.childId !== scope.childId || child.careSpaceId !== scope.careSpaceId) throw createStoreError('UNAUTHORIZED');
    const result = await acquireChildContext({ guardianId: scope.guardianId, careSpaceId: scope.careSpaceId, childId: scope.childId, signal });
    if (result.status !== 'success') throw createStoreError(result.code);
    const currentChild = readActiveChild();
    if (!currentChild || currentChild.childId !== child.childId || currentChild.careSpaceId !== child.careSpaceId || readSession()?.guardianId !== scope.guardianId) throw createStoreError('STALE');
    setActiveChild({ ...child, name: result.scope.childFirstName, contextToken: result.contextToken });
    return Object.freeze({ ...scope, childFirstName: result.scope.childFirstName, contextToken: result.contextToken, updatedAt: result.scope.updatedAt, authorizationExpiresAt: Date.parse(result.expiresAt) });
  }

  function scopeKey(scope: ActiveChildScope): string {
    return `${scope.guardianId}|${scope.careSpaceId}|${scope.childId}|anthropometry.v1`;
  }

  function isCurrentScope(key: string | null): boolean {
    const scope = activeScope();
    return Boolean(key && scope && scopeKey(scope) === key);
  }

  function discardCachedFacts(): void {
    loadController?.abort();
    loadController = null;
    loadGeneration += 1;
    pendingLoad = null;
    cacheValidatedAt = null;
    cacheAuthorizedUntil = 0;
    summaryRetryAfter = 0;
    measurementsStore = [];
    evaluationsStore.clear();
    loadedScopeKey = null;
    loadedSummaryScopeKey = null;
  }

  function clearForScopeChange(): void {
    discardCachedFacts();
    summaryState = { status: 'idle', points: [], errorCode: undefined };
    notifyListeners();
  }

  function setLoadState(next: GrowthLoadState): void {
    loadState = Object.freeze(next);
    notifyListeners();
  }

  const store: GrowthStore = {
    getMeasurements(): AnthropometryMeasurement[] { return isCurrentScope(loadedScopeKey) ? [...measurementsStore] : []; },

    getMeasurementById(id: string): AnthropometryMeasurement | undefined { return isCurrentScope(loadedScopeKey) ? measurementsStore.find((measurement) => measurement.id === id) : undefined; },

    getEvaluationForMeasurement(measurementId: string): GrowthEvaluationResult | undefined { return isCurrentScope(loadedScopeKey) ? evaluationsStore.get(measurementId) : undefined; },

    getLoadState(): GrowthLoadState { return loadState; },

    getGrowthSummaryState(): GrowthSummaryState {
      const key = loadedSummaryScopeKey ?? loadedScopeKey;
      if (key && !isCurrentScope(key)) return { status: 'idle', points: [] };
      return { ...summaryState, scopeKey: key ?? undefined, points: [...summaryState.points] };
    },

    loadFromSupabase(force = false): Promise<void> {
      const scope = activeScope();
      const key = scope ? scopeKey(scope) : null;
      if (!force && key && pendingLoad?.key === key) return pendingLoad.promise;
      const execute = async (): Promise<void> => {
        const scope = activeScope();
        if (!scope) {
          loadController?.abort();
          loadController = null;
          loadedScopeKey = null;
          loadGeneration += 1;
          loadState = Object.freeze({ status: 'idle', errorCode: undefined });
          if (measurementsStore.length > 0 || evaluationsStore.size > 0 || loadedSummaryScopeKey !== null || summaryState.status !== 'idle' || summaryState.points.length > 0) clearForScopeChange();
          return;
        }
        const key = scopeKey(scope);
        if (loadedScopeKey !== null && loadedScopeKey !== key) clearForScopeChange();
        const historyIsFresh = loadedScopeKey === key && cacheValidatedAt !== null && Date.now() >= cacheValidatedAt && Date.now() - cacheValidatedAt < 60_000 && Date.now() < cacheAuthorizedUntil;
        if (!force && historyIsFresh && (loadedSummaryScopeKey === key || Date.now() < summaryRetryAfter)) return;
        const reuseHistory = !force && historyIsFresh;
        const warm = loadedScopeKey === key;
        if (!reuseHistory) cacheValidatedAt = null;
        loadController?.abort();
        const controller = new AbortController();
        loadController = controller;
        const generation = ++loadGeneration;
        // A refresh must not replace an already populated child's screen with a loader.
        setLoadState({ status: warm ? 'ready' : 'loading', errorCode: undefined });
        if (!warm) summaryState = { status: 'loading', points: [], errorCode: undefined };
        notifyListeners();
        let requestScopeValue: ActiveChildScope & { authorizationExpiresAt?: number } = scope;
        if (refreshChildContext) {
          try {
            requestScopeValue = await requestScope(scope, controller.signal);
          } catch (error) {
            if (generation === loadGeneration && !controller.signal.aborted) {
              loadController = null;
              discardCachedFacts();
              const errorCode = error instanceof Error && 'code' in error ? String((error as Error & { code: unknown }).code) : 'NETWORK_ERROR';
              summaryState = { status: 'error', points: [], errorCode };
              setLoadState({ status: 'error', errorCode });
            }
            return;
          }
        }
        const authorizedUntil = refreshChildContext
          ? (Number.isFinite(requestScopeValue.authorizationExpiresAt) ? requestScopeValue.authorizationExpiresAt! : 0)
          : Number.POSITIVE_INFINITY;
        let result;
        if (!reuseHistory) {
          try {
            result = await growthApiClient.listMeasurements({ scope: requestScopeValue, signal: controller.signal });
          } catch {
            result = undefined;
          }
        }
        const current = activeScope();
        if (generation !== loadGeneration || controller.signal.aborted || !current || scopeKey(current) !== key) return;
        if (!reuseHistory && !result?.ok) {
          loadController = null;
          const errorCode = result && !result.ok ? result.code : 'NETWORK_ERROR';
          discardCachedFacts();
          summaryState = { status: 'error', points: [], errorCode };
          setLoadState({ status: 'error', errorCode });
          return;
        }
        if (result?.ok) measurementsStore = result.measurements.map((measurement) => mapMeasurement(requestScopeValue, measurement));
        loadedScopeKey = key;
        cacheAuthorizedUntil = authorizedUntil;
        if (!reuseHistory) cacheValidatedAt = Date.now();
        setLoadState({ status: 'ready', errorCode: undefined });

        const getGrowthSummary = growthApiClient.getGrowthSummary;
        if (typeof getGrowthSummary !== 'function') {
          summaryState = { status: 'unavailable', points: [], errorCode: undefined };
          loadedSummaryScopeKey = key;
          cacheValidatedAt = Date.now();
          summaryRetryAfter = 0;
          if (loadController === controller) loadController = null;
          notifyListeners();
          return;
        }

        let summaryResult;
        try {
          summaryResult = await getGrowthSummary.call(growthApiClient, { scope: requestScopeValue, signal: controller.signal });
        } catch {
          const latest = activeScope();
          if (generation !== loadGeneration || controller.signal.aborted || !latest || scopeKey(latest) !== key) return;
          summaryState = { status: 'error', points: [], errorCode: 'NETWORK_ERROR' };
          loadedSummaryScopeKey = null;
          summaryRetryAfter = Date.now() + 30_000;
          if (loadController === controller) loadController = null;
          notifyListeners();
          return;
        }
        const latest = activeScope();
        if (generation !== loadGeneration || controller.signal.aborted || !latest || scopeKey(latest) !== key) return;
        if (!summaryResult.ok) {
          if (summaryResult.code === 'NOT_AUTHORIZED') {
            discardCachedFacts();
            loadState = Object.freeze({ status: 'error', errorCode: summaryResult.code });
          }
          summaryState = { status: 'error', points: [], errorCode: summaryResult.code };
          loadedSummaryScopeKey = null;
          if (summaryResult.code !== 'NOT_AUTHORIZED') summaryRetryAfter = Date.now() + 30_000;
          if (loadController === controller) loadController = null;
          notifyListeners();
          return;
        }
        summaryState = { status: summaryResult.status, points: summaryResult.points, chart: summaryResult.chart, errorCode: undefined };
        loadedSummaryScopeKey = key;
        cacheValidatedAt = Date.now();
        summaryRetryAfter = 0;
        if (loadController === controller) loadController = null;
        notifyListeners();

      };
      const request = { key, promise: execute() };
      const requestGeneration=loadGeneration;
      pendingLoad = request;
      let deadline:ReturnType<typeof setTimeout>;
      const timedOut=new Promise<void>(resolve=>{deadline=setTimeout(()=>{
        if(pendingLoad===request&&loadGeneration===requestGeneration&&key&&isCurrentScope(key)){
          const keepConfirmedHistory=loadedScopeKey===key&&Date.now()<cacheAuthorizedUntil;
          if(keepConfirmedHistory){loadController?.abort();loadController=null;loadGeneration+=1;pendingLoad=null;}
          else discardCachedFacts();
          summaryState={status:'error',points:[],errorCode:'NETWORK_ERROR'};
          setLoadState({status:keepConfirmedHistory?'ready':'error',errorCode:keepConfirmedHistory?undefined:'NETWORK_ERROR'});
        }
        resolve();
      },30_000);});
      request.promise = Promise.race([request.promise,timedOut]).finally(() => {
        clearTimeout(deadline);
        if (pendingLoad === request) pendingLoad = null;
      });
      return request.promise;
    },

    async addMeasurement(input): Promise<{ measurement: AnthropometryMeasurement; evaluation?: GrowthEvaluationResult }> {
      const scope = activeScope();
      if (!scope || (input.childId && input.childId !== scope.childId) || (input.careSpaceId && input.careSpaceId !== scope.careSpaceId)) throw createStoreError('NOT_AUTHORIZED');
      const key = scopeKey(scope);
      let requestScopeValue: ActiveChildScope;
      try {
        requestScopeValue = await requestScope(scope);
      } catch (error) {
        if (isCurrentScope(key)) {
          discardCachedFacts();
          const errorCode = error instanceof Error && 'code' in error ? String(error.code) : 'NETWORK_ERROR';
          summaryState = { status: 'error', points: [], errorCode };
          setLoadState({ status: 'error', errorCode });
        }
        throw error;
      }
      const result = await submitClient.submitMeasurement({
        childId: scope.childId,
        careSpaceId: scope.careSpaceId,
        measurementType: input.measurementType,
        value: input.value,
        unit: input.unit,
        method: input.method,
        measuredAt: input.measuredAt ?? now(),
        source: input.source ?? 'GUARDIAN_OBSERVATION',
        notes: input.notes,
      }, { scope: requestScopeValue, idempotencyKey: input.idempotencyKey });
      const current = activeScope();
      if (!current || scopeKey(current) !== key) throw createStoreError('STALE');
      if (result.status !== 'success') {
        if (result.code === 'UNAUTHORIZED') {
          discardCachedFacts();
          summaryState = { status: 'error', points: [], errorCode: result.code };
          setLoadState({ status: 'error', errorCode: result.code });
        }
        throw createStoreError(result.code);
      }
      loadController?.abort();
      loadController = null;
      loadGeneration += 1;
      pendingLoad = null;
      cacheValidatedAt = null;
      summaryRetryAfter = 0;
      measurementsStore = [result.measurement, ...measurementsStore.filter((measurement) => measurement.id !== result.measurement.id)];
      loadedScopeKey = key;
      loadedSummaryScopeKey = null;
      summaryState = { status: 'idle', points: [], errorCode: undefined };
      notifyListeners();
      return { measurement: result.measurement, evaluation: result.evaluation };
    },

    deleteMeasurement(_id: string): boolean {
      // v1 has no delete command; a confirmed backend fact cannot be hidden locally.
      return false;
    },

    clear(): void {
      cacheValidatedAt = null;
      cacheAuthorizedUntil = 0;
      summaryRetryAfter = 0;
      pendingLoad = null;
      loadController?.abort();
      loadController = null;
      loadGeneration += 1;
      measurementsStore = [];
      evaluationsStore.clear();
      loadedScopeKey = null;
      loadedSummaryScopeKey = null;
      loadState = Object.freeze({ status: 'idle', errorCode: undefined });
      summaryState = { status: 'idle', points: [], errorCode: undefined };
      notifyListeners();
    },

    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };

  return store;
}

export const growthStore = createGrowthStore({ refreshChildContext: true, restoreSession: () => getSupabaseClient().restoreSession() });
if (typeof onActiveChildScopeChange === 'function') onActiveChildScopeChange(() => growthStore.clear());
const runtimeClient = getSupabaseClient();
let currentGuardianId = runtimeClient.getSession()?.guardianId;
if (typeof runtimeClient.onAuthStateChange === 'function') runtimeClient.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_OUT' || session?.guardianId !== currentGuardianId) growthStore.clear();
  currentGuardianId = session?.guardianId;
});

export function useGrowthMeasurementsState(enabled = true): { scopeKey?: string; measurements: AnthropometryMeasurement[]; status: GrowthLoadState['status']; errorCode?: string; summary: GrowthSummaryState } {
  const [state, setState] = useState(() => ({ scopeKey: growthStore.getGrowthSummaryState().scopeKey, measurements: growthStore.getMeasurements(), ...growthStore.getLoadState(), summary: growthStore.getGrowthSummaryState() }));
  useEffect(() => {
    if (!enabled) return;
    const unsubscribe = growthStore.subscribe(() => setState({ scopeKey: growthStore.getGrowthSummaryState().scopeKey, measurements: growthStore.getMeasurements(), ...growthStore.getLoadState(), summary: growthStore.getGrowthSummaryState() }));
    void growthStore.loadFromSupabase();
    return unsubscribe;
  }, [enabled]);
  return state;
}

export function useGrowthMeasurements(): AnthropometryMeasurement[] {
  return useGrowthMeasurementsState().measurements;
}
