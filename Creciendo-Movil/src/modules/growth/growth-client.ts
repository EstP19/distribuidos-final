import { CreciendoApiError } from '../platform/api-errors';
import { CreciendoHttpClient, type HttpRequestOptions } from '../platform/http-client';
import { getSupabaseClient } from '../platform/supabase-client';
import type { ActiveChildScope } from '../dashboard/active-child-state';
import {
  GROWTH_ANTHROPOMETRY_VERSION,
  GROWTH_SUMMARY_VERSION,
  parseBackendAnthropometryCreateResponse,
  parseBackendAnthropometryListResponse,
  parseBackendGrowthSummaryResponse,
  type BackendAnthropometryCreateResponse,
  type BackendAnthropometryListResponse,
  type BackendGrowthSummaryResponse,
  type BackendGrowthChart,
  type GrowthCreateMeasurementRequest,
} from './growth-contracts';

const CREATE_PATH = '/creciendo/v1/anthropometry';
const LIST_PATH = '/creciendo/v1/anthropometry';
const SUMMARY_PATH = '/creciendo/v1/anthropometry/growth';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const OPAQUE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,199}$/u;

export interface GrowthTransport {
  post<T>(path: string, body?: unknown, options?: HttpRequestOptions): Promise<T>;
  get<T>(path: string, options?: HttpRequestOptions): Promise<T>;
}

export interface GrowthClientOptions {
  readonly transport?: GrowthTransport;
  readonly getSession?: () => Readonly<{ accessToken: string; guardianId: string }> | null;
}

export type GrowthClientErrorCode = 'NOT_AUTHORIZED' | 'INVALID_REQUEST' | 'INVALID_RESPONSE' | 'CONFLICT' | 'SERVICE_UNAVAILABLE' | 'NETWORK_ERROR';
export type GrowthClientError = Readonly<{ ok: false; code: GrowthClientErrorCode }>;

export type CreateGrowthMeasurementResult = Readonly<{ ok: true; outcome: BackendAnthropometryCreateResponse['outcome']; measurement: BackendAnthropometryCreateResponse['measurement']; assessment: BackendAnthropometryCreateResponse['assessment'] }> | GrowthClientError;
export type ListGrowthMeasurementsResult = Readonly<{ ok: true; measurements: BackendAnthropometryListResponse['measurements']; nextCursor: string | null }> | GrowthClientError;
export type GrowthSummaryResult = Readonly<{ ok: true; status: BackendGrowthSummaryResponse['status']; points: BackendGrowthSummaryResponse['points']; chart?: BackendGrowthChart }> | GrowthClientError;

function validScope(scope: ActiveChildScope): boolean {
  return Boolean(scope && UUID.test(scope.guardianId) && UUID.test(scope.careSpaceId) && UUID.test(scope.childId) && typeof scope.contextToken === 'string' && scope.contextToken.length > 0 && scope.contextToken.length <= 4096);
}

function mapError(error: unknown): GrowthClientError {
  if (error instanceof CreciendoApiError) {
    if (error.httpStatus === 401 || error.httpStatus === 403) return { ok: false, code: 'NOT_AUTHORIZED' };
    if (error.httpStatus === 409) return { ok: false, code: 'CONFLICT' };
    if (error.httpStatus === 422) return { ok: false, code: 'INVALID_REQUEST' };
    if (error.httpStatus >= 500) return { ok: false, code: 'SERVICE_UNAVAILABLE' };
    if (error.code === 'NETWORK_ERROR') return { ok: false, code: 'NETWORK_ERROR' };
  }
  return { ok: false, code: 'NETWORK_ERROR' };
}

export class GrowthClient {
  private readonly transport: GrowthTransport;
  private readonly getSession: NonNullable<GrowthClientOptions['getSession']>;

  public constructor(options: GrowthClientOptions = {}) {
    this.transport = options.transport ?? new CreciendoHttpClient();
    this.getSession = options.getSession ?? (() => {
      const session = getSupabaseClient().getSession();
      return session ? { accessToken: session.accessToken, guardianId: session.guardianId } : null;
    });
  }

  public async createMeasurement(input: Readonly<{ scope: ActiveChildScope; request: GrowthCreateMeasurementRequest; idempotencyKey: string; signal?: AbortSignal }>): Promise<CreateGrowthMeasurementResult> {
    const session = this.getSession();
    if (!validScope(input.scope) || !session?.accessToken || session.guardianId !== input.scope.guardianId || !OPAQUE.test(input.idempotencyKey)) return { ok: false, code: 'NOT_AUTHORIZED' };
    try {
      const raw = await this.transport.post<unknown>(CREATE_PATH, { version: GROWTH_ANTHROPOMETRY_VERSION, measurement: input.request, confirmed: true }, { token: session.accessToken, signal: input.signal, idempotencyKey: input.idempotencyKey, headers: { 'X-Child-Context': input.scope.contextToken! } });
      const parsed = parseBackendAnthropometryCreateResponse(raw);
      if (!parsed) return { ok: false, code: 'INVALID_RESPONSE' };
      return { ok: true, outcome: parsed.outcome, measurement: parsed.measurement, assessment: parsed.assessment };
    } catch (error) {
      return mapError(error);
    }
  }

  public async listMeasurements(input: Readonly<{ scope: ActiveChildScope; cursor?: string; signal?: AbortSignal }>): Promise<ListGrowthMeasurementsResult> {
    const session = this.getSession();
    if (!validScope(input.scope) || !session?.accessToken || session.guardianId !== input.scope.guardianId) return { ok: false, code: 'NOT_AUTHORIZED' };
    try {
      const path = input.cursor ? `${LIST_PATH}?cursor=${encodeURIComponent(input.cursor)}` : LIST_PATH;
      const raw = await this.transport.get<unknown>(path, { token: session.accessToken, signal: input.signal, headers: { 'X-Child-Context': input.scope.contextToken! } });
      const parsed = parseBackendAnthropometryListResponse(raw);
      if (!parsed) return { ok: false, code: 'INVALID_RESPONSE' };
      return { ok: true, measurements: parsed.measurements, nextCursor: parsed.nextCursor };
    } catch (error) {
      return mapError(error);
    }
  }

  public async getGrowthSummary(input: Readonly<{ scope: ActiveChildScope; signal?: AbortSignal }>): Promise<GrowthSummaryResult> {
    const session = this.getSession();
    if (!validScope(input.scope) || !session?.accessToken || session.guardianId !== input.scope.guardianId) return { ok: false, code: 'NOT_AUTHORIZED' };
    try {
      const raw = await this.transport.get<unknown>(SUMMARY_PATH, { token: session.accessToken, signal: input.signal, headers: { 'X-Child-Context': input.scope.contextToken! } });
      const parsed = parseBackendGrowthSummaryResponse(raw);
      if (!parsed || parsed.version !== GROWTH_SUMMARY_VERSION) return { ok: false, code: 'INVALID_RESPONSE' };
      return { ok: true, status: parsed.status, points: parsed.points, ...(parsed.status === 'ready' && parsed.chart ? { chart: parsed.chart } : {}) };
    } catch (error) {
      return mapError(error);
    }
  }
}
