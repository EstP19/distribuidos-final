import { CreciendoApiError } from '../platform/api-errors';
import { CreciendoHttpClient, type HttpRequestOptions } from '../platform/http-client';
import { getSupabaseClient } from '../platform/supabase-client';
import { ADD_CHILD_CONTRACT_VERSION, type SiblingDraftPayload, type SiblingCreatedResponse } from './add-sibling-flow';

const PATH = '/creciendo/v1/children';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

export type AddSiblingClientResult =
  | Readonly<{ status: 'success'; response: SiblingCreatedResponse }>
  | Readonly<{ status: 'error'; code: 'INVALID_DRAFT' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'CONSENT_REQUIRED' | 'NETWORK_ERROR' | 'SERVICE_UNAVAILABLE'; message: string }>;

export interface AddSiblingHttpTransport { post<T>(path: string, body?: unknown, options?: HttpRequestOptions): Promise<T> }

function response(value: unknown): SiblingCreatedResponse | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const item = value as Record<string, unknown>;
  if (Object.keys(item).some((key) => !['contractVersion', 'status', 'careSpaceId', 'childId', 'resourceVersion'].includes(key))) return null;
  if (item.contractVersion !== ADD_CHILD_CONTRACT_VERSION || item.status !== 'created' || typeof item.careSpaceId !== 'string' || !UUID.test(item.careSpaceId) || typeof item.childId !== 'string' || !UUID.test(item.childId) || typeof item.resourceVersion !== 'number' || !Number.isInteger(item.resourceVersion) || item.resourceVersion < 1) return null;
  return item as unknown as SiblingCreatedResponse;
}

function error(error: unknown): AddSiblingClientResult {
  if (error instanceof CreciendoApiError) {
    if (error.httpStatus === 401) return { status: 'error', code: 'UNAUTHORIZED', message: 'La sesión ya no está disponible.' };
    if (error.httpStatus === 403) return { status: 'error', code: 'FORBIDDEN', message: 'No tienes permiso para agregar niños en este espacio.' };
    if (error.httpStatus === 409 && error.code === 'CONSENT_REQUIRED') return { status: 'error', code: 'CONSENT_REQUIRED', message: 'Debes completar el consentimiento antes de agregar otro niño.' };
    if (error.httpStatus >= 500) return { status: 'error', code: 'SERVICE_UNAVAILABLE', message: 'No se pudo guardar el perfil. Intenta nuevamente.' };
  }
  return { status: 'error', code: 'NETWORK_ERROR', message: 'No se pudo conectar con el servicio.' };
}

export class CreciendoAddSiblingClient {
  private readonly transport: AddSiblingHttpTransport;
  public constructor(transport?: AddSiblingHttpTransport) { this.transport = transport ?? new CreciendoHttpClient(getSupabaseClient().getAgentUrl()); }

  public async create(draft: Readonly<SiblingDraftPayload>, idempotencyKey: string, signal?: AbortSignal): Promise<AddSiblingClientResult> {
    const client = getSupabaseClient();
    const guardianId = client.getSession()?.guardianId;
    const session = await client.restoreSession();
    if (!guardianId || session?.guardianId !== guardianId || client.getSession()?.guardianId !== guardianId) return { status: 'error', code: 'UNAUTHORIZED', message: 'La sesión ya no está disponible.' };
    if (!session?.accessToken) return { status: 'error', code: 'UNAUTHORIZED', message: 'La sesión ya no está disponible.' };
    if (signal?.aborted || !draft.childFirstName || !draft.birthDate || !draft.referenceSex || typeof draft.isPremature !== 'boolean' || !draft.allergies || !draft.countryOfCare || !draft.timezone) return { status: 'error', code: 'INVALID_DRAFT', message: 'Completa el país y la zona horaria de atención antes de guardar.' };
    const dimensions: { birthLengthCm?: number; birthHeadCircumferenceCm?: number } = {};
    for (const field of ['birthLengthCm', 'birthHeadCircumferenceCm'] as const) {
      const value = draft[field];
      if (value === undefined) continue;
      if (!Number.isFinite(value) || value <= 0 || value > 999.99 || Number(value.toFixed(2)) !== value) return { status: 'error', code: 'INVALID_DRAFT', message: 'Revisa las medidas al nacer en centímetros.' };
      dimensions[field] = value;
    }
    try {
      const raw = await this.transport.post<unknown>(PATH, {
        contractVersion: ADD_CHILD_CONTRACT_VERSION, idempotencyKey, careSpaceId: draft.existingCareSpaceId,
        child: {
          givenNames: draft.childFirstName, familyNames: draft.familyNames ?? null, preferredName: draft.preferredName ?? null,
          birthDate: draft.birthDate, timeOfBirth: draft.timeOfBirth ?? null, birthTimeZone: draft.birthTimeZone ?? null,
          referenceSex: draft.referenceSex, countryOfCare: draft.countryOfCare, timezone: draft.timezone,
          isPremature: draft.isPremature, gestationalAgeWeeks: draft.gestationalAgeWeeks ?? null,
          gestationalAgeDays: draft.gestationalAgeDays ?? null, birthWeightGrams: draft.birthWeightGrams ?? null,
          ...dimensions,
          allergies: draft.allergies.map((item) => item.trim()).filter((item) => item.length > 0 && item.toLowerCase() !== 'none'),
        }, privacyConsentAccepted: true,
      }, { token: session.accessToken, signal, idempotencyKey });
      if (signal?.aborted || client.getSession()?.guardianId !== guardianId) return { status: 'error', code: 'UNAUTHORIZED', message: 'La sesión cambió durante el registro.' };
      const parsed = response(raw); return parsed && parsed.careSpaceId === draft.existingCareSpaceId ? { status: 'success', response: parsed } : { status: 'error', code: 'SERVICE_UNAVAILABLE', message: 'El servicio devolvió una respuesta inválida.' };
    } catch (caught) { return error(caught); }
  }
}
