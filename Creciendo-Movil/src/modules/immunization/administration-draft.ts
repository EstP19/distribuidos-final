import { CreciendoApiError } from '../platform/api-errors';
import { ActiveChildData, getActiveChild, getSupabaseClient, SupabaseSession } from '../platform/supabase-client';
import { HttpRequestOptions } from '../platform/http-client';
import {
  CRECIENDO_IMMUNIZATION_DRAFT_VERSION,
  parseImmunizationAdministrationDraftResponse,
  VaccineAdministrationSubmitRequest,
  ImmunizationAdministrationDraftResponse,
} from './immunization-contracts';

export interface AdministrationDraftTransport {
  post<T>(path: string, body?: unknown, options?: HttpRequestOptions): Promise<T>;
}

export interface CreateAdministrationDraftOptions {
  idempotencyKey: string;
  signal?: AbortSignal;
  getSession?: () => SupabaseSession | null;
  getActiveChild?: () => ActiveChildData | null;
}

export type CreateAdministrationDraftResult =
  | { status: 'success'; response: ImmunizationAdministrationDraftResponse }
  | { status: 'error'; code: 'UNAUTHORIZED' | 'INVALID_INPUT' | 'INVALID_RESPONSE' | 'CONFLICT' | 'UNAVAILABLE' | 'NETWORK_ERROR'; message: string };

const VALID_IDEMPOTENCY_KEY = /^[a-z][a-z0-9_]*:[a-f0-9]{64}$/;

function administeredOnFrom(value: string): string | null {
  const match = /^(\d{4}-\d{2}-\d{2})(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z)?$/.exec(value);
  if (!match) return null;
  const date = new Date(`${match[1]}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === match[1] ? match[1] : null;
}

function errorResult(code: Extract<CreateAdministrationDraftResult, { status: 'error' }>['code'], message: string): CreateAdministrationDraftResult {
  return { status: 'error', code, message };
}

function mapError(error: unknown): CreateAdministrationDraftResult {
  const status = error instanceof CreciendoApiError ? error.httpStatus : 0;
  const message = error instanceof Error ? error.message : 'No fue posible crear el borrador.';
  if (status === 401 || status === 403) return errorResult('UNAUTHORIZED', message);
  if (status === 409) return errorResult('CONFLICT', message);
  if (status >= 500) return errorResult('UNAVAILABLE', message);
  if (error instanceof CreciendoApiError && error.code === 'NETWORK_ERROR') return errorResult('NETWORK_ERROR', message);
  return errorResult('INVALID_INPUT', message);
}

export async function createVaccineAdministrationDraft(
  request: VaccineAdministrationSubmitRequest,
  options: CreateAdministrationDraftOptions,
  httpClient?: AdministrationDraftTransport
): Promise<CreateAdministrationDraftResult> {
  const administeredOn = administeredOnFrom(request.administeredAt);
  if (!request.childId || !request.careSpaceId || !request.vaccineCode || !administeredOn || !Number.isInteger(request.doseNumber) || request.doseNumber < 1) {
    return errorResult('INVALID_INPUT', 'La declaración de vacunación contiene datos incompletos o inválidos.');
  }
  if (!VALID_IDEMPOTENCY_KEY.test(options.idempotencyKey)) return errorResult('INVALID_INPUT', 'El borrador requiere una clave de idempotencia válida.');
  const session = (options.getSession ?? (() => getSupabaseClient().getSession()))();
  const activeChild = (options.getActiveChild ?? getActiveChild)();
  if (!session?.accessToken || !activeChild?.contextToken || activeChild.childId !== request.childId || activeChild.careSpaceId !== request.careSpaceId) {
    return errorResult('UNAUTHORIZED', 'La sesión o el contexto del niño activo no están disponibles.');
  }
  if (!httpClient) return errorResult('UNAVAILABLE', 'El servicio de inmunización no está disponible en este dispositivo.');
  try {
    const raw = await httpClient.post<unknown>('/creciendo/v1/immunization/administration-drafts', {
      version: CRECIENDO_IMMUNIZATION_DRAFT_VERSION,
      administeredOn,
      productIdentifier: request.vaccineCode,
      doseLabel: `D${request.doseNumber}`,
      ...(request.lotNumber ? { lotNumber: request.lotNumber } : {}),
      ...(request.clinicLocation ? { location: request.clinicLocation } : {}),
    }, {
      idempotencyKey: options.idempotencyKey,
      token: session.accessToken,
      signal: options.signal,
      headers: { 'X-Child-Context': activeChild.contextToken },
    });
    const response = parseImmunizationAdministrationDraftResponse(raw);
    if (!response) return errorResult('INVALID_RESPONSE', 'El servicio devolvió un borrador inválido.');
    return { status: 'success', response };
  } catch (error) {
    return mapError(error);
  }
}
