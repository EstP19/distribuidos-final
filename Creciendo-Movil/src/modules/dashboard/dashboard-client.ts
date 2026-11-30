import { CreciendoApiError } from '../platform/api-errors';
import { CreciendoHttpClient, type HttpRequestOptions } from '../platform/http-client';
import { getSupabaseClient } from '../platform/supabase-client';
import { ActiveChildScope } from './active-child-state';

const DASHBOARD_PATH = '/creciendo/v1/dashboard';
const DASHBOARD_VERSION = 'creciendo.dashboard.v1';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/u;
const INSTANT_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/u;
const CONTROL_PATTERN = /[\u0000-\u001f\u007f\p{Cf}\p{Cs}]/u;

export interface DashboardProjection {
  version: typeof DASHBOARD_VERSION | number;
  childSummary: { childId: string; name: string; birthDate: string; countryOfCare: 'CO' | 'US'; timeZone: string; ageMonths?: number };
  nextActions: readonly { id: string; title: string; subtitle?: string; priority: 'high' | 'medium' | 'low' }[];
  growthPreview: { lastWeightKg?: number; lastHeightCm?: number; measuredAt?: string };
  immunizationPreview: { pendingVaccinesCount?: number; nextVaccineDate?: string };
  medicationPreview: { activeMedicationsCount?: number };
  developmentPreview: { recentObservationsCount?: number };
  nutritionPreview: { ageStage?: string };
  fetchedAt: string;
}

export type DashboardErrorCode = 'UNAUTHORIZED' | 'FORBIDDEN' | 'EXPIRED_CONTEXT' | 'NOT_FOUND' | 'INVALID_RESPONSE' | 'SERVICE_UNAVAILABLE' | 'NETWORK_ERROR' | 'CANCELLED' | 'STALE';
export type FetchDashboardResult = Readonly<{ status: 'success'; projection: DashboardProjection } | { status: 'error'; code: DashboardErrorCode; message: string }>;

export interface FetchDashboardRequest { scope: ActiveChildScope; signal?: AbortSignal; mockTransport?: (req: FetchDashboardRequest) => Promise<FetchDashboardResult> }
export interface DashboardHttpTransport { get<T>(path: string, options?: HttpRequestOptions): Promise<T> }
export interface CreciendoDashboardClientOptions { httpClient?: DashboardHttpTransport; now?: () => Date }

function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
function exactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean { const actual = Object.keys(value).sort(); const keys = [...expected].sort(); return actual.length === keys.length && actual.every((key, index) => key === keys[index]); }
function safeText(value: unknown, max = 512): value is string { return typeof value === 'string' && value.trim().length > 0 && value.length <= max && !CONTROL_PATTERN.test(value); }
function safeDate(value: unknown): value is string { return typeof value === 'string' && DATE_PATTERN.test(value); }
function safeInstant(value: unknown): value is string {
  if (typeof value !== 'string' || !INSTANT_PATTERN.test(value)) return false;
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
}
function canonicalInstant(value: string): string { return new Date(value).toISOString(); }
function nullableNumber(value: unknown): value is number | null { return value === null || (typeof value === 'number' && Number.isFinite(value) && value >= 0); }

function invalidResponse(): FetchDashboardResult { return { status: 'error', code: 'INVALID_RESPONSE', message: 'El resumen recibido no es válido.' }; }

function mapError(error: unknown): FetchDashboardResult {
  if (error instanceof CreciendoApiError) {
    if (error.httpStatus === 401 || error.code === 'UNAUTHORIZED') return { status: 'error', code: 'UNAUTHORIZED', message: 'La sesión ya no está disponible.' };
    if (error.httpStatus === 403) return { status: 'error', code: 'FORBIDDEN', message: 'El niño activo ya no está disponible.' };
    if (error.httpStatus === 404) return { status: 'error', code: 'NOT_FOUND', message: 'El resumen no está disponible.' };
    if (error.httpStatus >= 500) return { status: 'error', code: 'SERVICE_UNAVAILABLE', message: 'El resumen no está disponible temporalmente.' };
    if (error.code === 'NETWORK_ERROR') return { status: 'error', code: 'NETWORK_ERROR', message: 'No se pudo conectar con el resumen.' };
  }
  return { status: 'error', code: 'NETWORK_ERROR', message: 'No se pudo conectar con el resumen.' };
}

function validateResponse(raw: unknown, scope: ActiveChildScope, now: Date): DashboardProjection | null {
  const keys = ['version', 'requestId', 'scopeVersion', 'child', 'nextActions', 'growth', 'immunization', 'medication', 'development', 'nutrition', 'generatedAt'] as const;
  if (!isRecord(raw) || !exactKeys(raw, keys) || raw.version !== DASHBOARD_VERSION || !safeText(raw.requestId, 128) || raw.scopeVersion !== 'authorized-child-scope.v1' || !safeInstant(raw.generatedAt)) return null;
  if (new Date(raw.generatedAt).getTime() > now.getTime() + 60_000) return null;
  if (!isRecord(raw.child) || !exactKeys(raw.child, ['childId', 'displayName', 'birthDate', 'countryOfCare', 'timeZone']) || !UUID_PATTERN.test(String(raw.child.childId)) || raw.child.childId !== scope.childId || !safeText(raw.child.displayName, 160) || !safeDate(raw.child.birthDate) || (raw.child.countryOfCare !== 'CO' && raw.child.countryOfCare !== 'US') || !safeText(raw.child.timeZone, 64)) return null;
  if (!Array.isArray(raw.nextActions) || raw.nextActions.length > 16) return null;
  const actions = raw.nextActions.map((item) => {
    if (!isRecord(item) || !exactKeys(item, ['id', 'title', 'subtitle', 'priority']) || !safeText(item.id, 128) || !safeText(item.title, 256) || (item.subtitle !== null && !safeText(item.subtitle, 512)) || !['high', 'medium', 'low'].includes(item.priority as string)) return null;
    return { id: item.id, title: item.title, ...(item.subtitle === null ? {} : { subtitle: item.subtitle }), priority: item.priority } as DashboardProjection['nextActions'][number];
  });
  if (actions.some((item) => item === null)) return null;
  const sectionKeys = { growth: ['lastWeightKg', 'lastHeightCm', 'measuredAt'], immunization: ['pendingCount', 'nextDueDate'], medication: ['activePlanCount'], development: ['recentObservationCount'], nutrition: ['stageLabel'] } as const;
  if (!(Object.entries(sectionKeys) as Array<[keyof typeof sectionKeys, readonly string[]]>).every(([name, expected]) => isRecord(raw[name]) && exactKeys(raw[name] as Record<string, unknown>, expected))) return null;
  const growth = raw.growth as Record<string, unknown>;
  const immunization = raw.immunization as Record<string, unknown>;
  const medication = raw.medication as Record<string, unknown>;
  const development = raw.development as Record<string, unknown>;
  const nutrition = raw.nutrition as Record<string, unknown>;
  const pendingCount = immunization.pendingCount;
  const activePlanCount = medication.activePlanCount;
  const observationCount = development.recentObservationCount;
  if (!nullableNumber(growth.lastWeightKg) || !nullableNumber(growth.lastHeightCm) || (growth.measuredAt !== null && !safeInstant(growth.measuredAt)) || (pendingCount !== null && (typeof pendingCount !== 'number' || !Number.isInteger(pendingCount) || pendingCount < 0)) || (immunization.nextDueDate !== null && !safeDate(immunization.nextDueDate)) || (activePlanCount !== null && (typeof activePlanCount !== 'number' || !Number.isInteger(activePlanCount) || activePlanCount < 0)) || (observationCount !== null && (typeof observationCount !== 'number' || !Number.isInteger(observationCount) || observationCount < 0)) || (nutrition.stageLabel !== null && !safeText(nutrition.stageLabel, 160))) return null;
  return Object.freeze({
    version: DASHBOARD_VERSION,
    childSummary: { childId: raw.child.childId as string, name: raw.child.displayName.trim().normalize('NFKC'), birthDate: raw.child.birthDate, countryOfCare: raw.child.countryOfCare as 'CO' | 'US', timeZone: raw.child.timeZone },
    nextActions: Object.freeze(actions as DashboardProjection['nextActions']),
    growthPreview: Object.freeze({ ...(growth.lastWeightKg === null ? {} : { lastWeightKg: growth.lastWeightKg as number }), ...(growth.lastHeightCm === null ? {} : { lastHeightCm: growth.lastHeightCm as number }), ...(growth.measuredAt === null ? {} : { measuredAt: canonicalInstant(growth.measuredAt as string) }) }),
    immunizationPreview: Object.freeze({ ...(pendingCount === null ? {} : { pendingVaccinesCount: pendingCount as number }), ...(immunization.nextDueDate === null ? {} : { nextVaccineDate: immunization.nextDueDate as string }) }),
    medicationPreview: Object.freeze({ ...(activePlanCount === null ? {} : { activeMedicationsCount: activePlanCount as number }) }),
    developmentPreview: Object.freeze({ ...(observationCount === null ? {} : { recentObservationsCount: observationCount as number }) }),
    nutritionPreview: Object.freeze({ ...(nutrition.stageLabel === null ? {} : { ageStage: nutrition.stageLabel }) }),
    fetchedAt: raw.generatedAt,
  });
}

export class CreciendoDashboardClient {
  private readonly httpClient: DashboardHttpTransport;
  private readonly now: () => Date;
  private generation = 0;
  private controller: AbortController | null = null;

  public constructor(options: CreciendoDashboardClientOptions = {}) { this.httpClient = options.httpClient || new CreciendoHttpClient(getSupabaseClient().getAgentUrl()); this.now = options.now || (() => new Date()); }

  public async fetchDashboard(request: FetchDashboardRequest): Promise<FetchDashboardResult> {
    const { scope } = request;
    if (!scope || !UUID_PATTERN.test(scope.guardianId) || !UUID_PATTERN.test(scope.careSpaceId) || !UUID_PATTERN.test(scope.childId)) return { status: 'error', code: 'UNAUTHORIZED', message: 'El contexto del niño no está disponible.' };
    if (!scope.contextToken || !safeText(scope.contextToken, 4096)) return { status: 'error', code: 'EXPIRED_CONTEXT', message: 'El contexto del niño expiró.' };
    const session = getSupabaseClient().getSession();
    if (!session?.accessToken || session.guardianId !== scope.guardianId) return { status: 'error', code: 'UNAUTHORIZED', message: 'La sesión ya no está disponible.' };
    if (request.signal?.aborted) return { status: 'error', code: 'CANCELLED', message: 'La solicitud fue cancelada.' };
    this.controller?.abort();
    const controller = new AbortController();
    const generation = ++this.generation;
    const detach = request.signal ? (() => { const abort = () => controller.abort(); request.signal!.addEventListener('abort', abort, { once: true }); return () => request.signal!.removeEventListener('abort', abort); })() : () => undefined;
    this.controller = controller;
    try {
      const raw = request.mockTransport ? await request.mockTransport({ ...request, signal: controller.signal }) : await this.httpClient.get<unknown>(DASHBOARD_PATH, { token: session.accessToken, signal: controller.signal, timeoutMs: 15_000, headers: { 'X-Child-Context': scope.contextToken } });
      if (generation !== this.generation) return { status: 'error', code: 'STALE', message: 'La solicitud ya no es actual.' };
      if (controller.signal.aborted) return { status: 'error', code: 'CANCELLED', message: 'La solicitud fue cancelada.' };
      if (request.mockTransport) return raw as FetchDashboardResult;
      const projection = validateResponse(raw, scope, this.now());
      return projection ? { status: 'success', projection } : invalidResponse();
    } catch (error) {
      if (controller.signal.aborted) return { status: 'error', code: 'CANCELLED', message: 'La solicitud fue cancelada.' };
      return mapError(error);
    } finally { detach(); if (generation === this.generation) this.controller = null; }
  }

  public cancelPending(): void { this.controller?.abort(); this.controller = null; this.generation += 1; }
}
