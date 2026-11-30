import { CreciendoApiError } from '../platform/api-errors';
import { HttpRequestOptions } from '../platform/http-client';
import { ActiveChildData, getActiveChild, getSupabaseClient, SupabaseSession } from '../platform/supabase-client';
import {
  CRECIENDO_IMMUNIZATION_VERSION,
  ImmunizationAdministrationRequest,
  parseImmunizationAdministrationResponse,
  VaccineAdministrationSubmitRequest,
  VaccineAdministrationSubmitResult,
} from './immunization-contracts';

export interface AdministrationTransport {
  post<T>(path: string, body?: unknown, options?: HttpRequestOptions): Promise<T>;
}

export interface SubmitAdministrationOptions {
  confirmedByGuardian: boolean;
  idempotencyKey?: string;
  signal?: AbortSignal;
  getSession?: () => SupabaseSession | null;
  getActiveChild?: () => ActiveChildData | null;
}

const VALID_IDEMPOTENCY_KEY = /^[a-z][a-z0-9_]*:[a-f0-9]{64}$/;

function errorResult(
  code: Extract<VaccineAdministrationSubmitResult, { status: 'error' }>['code'],
  message: string
): VaccineAdministrationSubmitResult {
  return { status: 'error', code, message };
}

function administeredOnFrom(value: string): string | null {
  const match = /^(\d{4}-\d{2}-\d{2})(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z)?$/.exec(value);
  if (!match) return null;
  const date = new Date(`${match[1]}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === match[1] ? match[1] : null;
}

function mapTransportError(error: unknown): VaccineAdministrationSubmitResult {
  const httpStatus = error instanceof CreciendoApiError
    ? error.httpStatus
    : error && typeof error === 'object' && 'httpStatus' in error
      ? Number((error as { httpStatus?: unknown }).httpStatus)
      : 0;
  const message = error instanceof Error ? error.message : 'No fue posible completar el registro.';

  if (httpStatus === 401 || httpStatus === 403) return errorResult('UNAUTHORIZED', message);
  if (httpStatus === 404) return errorResult('NOT_FOUND', message);
  if (httpStatus === 409) return errorResult('CONFLICT', message);
  if (httpStatus === 422) return errorResult('INVALID_INPUT', message);
  if (httpStatus >= 500) return errorResult('UNAVAILABLE', message);
  if (error instanceof CreciendoApiError && error.code === 'NETWORK_ERROR') {
    return errorResult('NETWORK_ERROR', message);
  }
  return errorResult('NETWORK_ERROR', message);
}

function buildDeclaration(
  request: VaccineAdministrationSubmitRequest,
  administeredOn: string
): ImmunizationAdministrationRequest {
  return {
    version: CRECIENDO_IMMUNIZATION_VERSION,
    administeredOn,
    productIdentifier: request.vaccineCode,
    doseLabel: `D${request.doseNumber}`,
    ...(request.lotNumber ? { lotNumber: request.lotNumber } : {}),
    ...(request.clinicLocation ? { location: request.clinicLocation } : {}),
    evidenceDraftId: request.evidenceDraftId as string,
    confirmed: true,
  };
}

export async function submitVaccineAdministration(
  request: VaccineAdministrationSubmitRequest,
  options: SubmitAdministrationOptions,
  httpClient?: AdministrationTransport
): Promise<VaccineAdministrationSubmitResult> {
  if (!options.confirmedByGuardian) {
    return errorResult('UNAUTHORIZED', 'Se requiere la confirmación explícita del guardián para registrar la vacuna.');
  }

  const administeredOn = administeredOnFrom(request.administeredAt);
  if (
    !request.childId ||
    !request.careSpaceId ||
    !request.vaccineCode ||
    !request.evidenceDraftId ||
    !administeredOn ||
    !Number.isInteger(request.doseNumber) ||
    request.doseNumber < 1
  ) {
    return errorResult('INVALID_INPUT', 'La declaración de vacunación contiene datos incompletos o inválidos.');
  }

  if (!options.idempotencyKey || !VALID_IDEMPOTENCY_KEY.test(options.idempotencyKey)) {
    return errorResult('INVALID_INPUT', 'La declaración requiere una clave de idempotencia válida.');
  }

  const session = (options.getSession ?? (() => getSupabaseClient().getSession()))();
  const activeChild = (options.getActiveChild ?? getActiveChild)();
  if (
    !session?.accessToken ||
    !activeChild?.contextToken ||
    activeChild.childId !== request.childId ||
    activeChild.careSpaceId !== request.careSpaceId
  ) {
    return errorResult('UNAUTHORIZED', 'La sesión o el contexto del niño activo no están disponibles.');
  }

  if (!httpClient) {
    return errorResult('UNAVAILABLE', 'El servicio de inmunización no está disponible en este dispositivo.');
  }

  try {
    const rawResponse = await httpClient.post<unknown>(
      '/creciendo/v1/immunization/administrations',
      buildDeclaration(request, administeredOn),
      {
        idempotencyKey: options.idempotencyKey,
        token: session.accessToken,
        signal: options.signal,
        headers: { 'X-Child-Context': activeChild.contextToken },
      }
    );
    const response = parseImmunizationAdministrationResponse(rawResponse);
    if (!response) return errorResult('INVALID_RESPONSE', 'El servicio devolvió una respuesta inválida.');
    return { status: 'success', outcome: response.outcome, response };
  } catch (error) {
    return mapTransportError(error);
  }
}
