import { CreciendoApiError } from '../platform/api-errors';
import { CreciendoHttpClient, HttpRequestOptions } from '../platform/http-client';
import { OnboardingDraftPayload } from './onboarding-draft';
import { OnboardingFormState } from './onboarding-draft-store';

export const ONBOARDING_PATH = '/creciendo/v1/onboarding';

export type OnboardingDraftInput = OnboardingDraftPayload | OnboardingFormState;

export interface OnboardingRequest {
  contractVersion: 'onboarding.v1';
  idempotencyKey: string;
  careSpace: { name: string };
  child: {
    givenNames: string;
    familyNames: string | null;
    preferredName: string | null;
    birthDate: string;
    timeOfBirth: string | null;
    birthTimeZone: string | null;
    referenceSex: 'female' | 'male';
    countryOfCare: 'CO' | 'US';
    timezone: string;
    isPremature: boolean;
    gestationalAgeWeeks: number | null;
    gestationalAgeDays: number | null;
    birthWeightGrams: number | null;
    birthLengthCm?: number;
    birthHeadCircumferenceCm?: number;
    allergies: string[];
  };
  guardianRelationship: 'mother' | 'father' | 'grandparent' | 'guardian' | 'other';
  privacyConsentAccepted: true;
}

export interface OnboardingResponse {
  contractVersion: 'onboarding.v1';
  status: 'created';
  careSpaceId: string;
  childId: string;
  resourceVersion: number;
}

export interface OnboardingHttpClient {
  post<T>(path: string, body?: unknown, options?: HttpRequestOptions): Promise<T>;
}

export type OnboardingPublicErrorCode =
  | 'INVALID_REQUEST'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'IDEMPOTENCY_CONFLICT'
  | 'ONBOARDING_ALREADY_EXISTS'
  | 'SERVICE_UNAVAILABLE'
  | 'INTERNAL_ERROR'
  | 'NETWORK_ERROR';

export type OnboardingAdapterErrorCode =
  | 'INVALID_DRAFT'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'IDEMPOTENCY_CONFLICT'
  | 'ONBOARDING_ALREADY_EXISTS'
  | 'SERVICE_UNAVAILABLE'
  | 'INTERNAL_ERROR'
  | 'NETWORK_ERROR'
  | 'MALFORMED_RESPONSE'
  | 'UNKNOWN_ERROR';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
const IDEMPOTENCY_KEY = /^[A-Za-z0-9._:-]{1,128}$/u;
const LOCAL_TIME = /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/u;
const RESPONSE_KEYS = new Set(['contractVersion', 'status', 'careSpaceId', 'childId', 'resourceVersion']);

const RELATIONSHIP_ALIASES: Record<string, OnboardingRequest['guardianRelationship']> = {
  mother: 'mother',
  madre: 'mother',
  father: 'father',
  padre: 'father',
  grandparent: 'grandparent',
  abuelo: 'grandparent',
  'abuelo/a': 'grandparent',
  abuela: 'grandparent',
  guardian: 'guardian',
  tutor: 'guardian',
  'tutor/a': 'guardian',
  'tutor/a legal': 'guardian',
  'tutor legal': 'guardian',
  other: 'other',
  otro: 'other',
  'otro familiar': 'other',
};

export class OnboardingAdapterError extends Error {
  public readonly code: OnboardingAdapterErrorCode;

  constructor(code: OnboardingAdapterErrorCode) {
    super(code);
    this.name = 'OnboardingAdapterError';
    this.code = code;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function draftValue(draft: OnboardingDraftInput, key: string): unknown {
  return isRecord(draft) ? draft[key] : undefined;
}

function nonEmpty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function normalizedLabel(value: string): string {
  return value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/gu, '');
}

function relationship(value: unknown): OnboardingRequest['guardianRelationship'] | null {
  if (typeof value !== 'string') return null;
  return RELATIONSHIP_ALIASES[normalizedLabel(value)] ?? null;
}

function country(value: unknown): OnboardingRequest['child']['countryOfCare'] | null {
  return value === 'CO' || value === 'US' ? value : null;
}

function referenceSex(value: unknown): OnboardingRequest['child']['referenceSex'] | null {
  return value === 'female' || value === 'male' ? value : null;
}

function normalizedAllergies(value: unknown): string[] | null {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) return null;

  return value
    .map((item) => item.trim())
    .filter((item) => item.length > 0 && normalizedLabel(item) !== 'none');
}

function fingerprintPart(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(fingerprintPart);
  if (isRecord(value)) {
    return Object.keys(value).sort().reduce<Record<string, unknown>>((result, key) => {
      result[key] = fingerprintPart(value[key]);
      return result;
    }, {});
  }
  return value;
}

function intentFingerprint(draft: OnboardingDraftInput): string {
  const intent = {
    careSpaceOption: draftValue(draft, 'careSpaceOption'),
    careSpaceName: draftValue(draft, 'careSpaceName'),
    childName: draftValue(draft, 'childName'),
    childFirstName: draftValue(draft, 'childFirstName'),
    childLastName: draftValue(draft, 'childLastName'),
    familyNames: draftValue(draft, 'familyNames'),
    preferredName: draftValue(draft, 'preferredName'),
    birthDate: draftValue(draft, 'birthDate'),
    timeOfBirth: draftValue(draft, 'timeOfBirth'),
    birthTimeZone: draftValue(draft, 'birthTimeZone'),
    referenceSex: draftValue(draft, 'referenceSex'),
    countryOfCare: draftValue(draft, 'countryOfCare'),
    country: draftValue(draft, 'country'),
    timezone: draftValue(draft, 'timezone'),
    isPremature: draftValue(draft, 'isPremature'),
    gestationalAgeWeeks: draftValue(draft, 'gestationalAgeWeeks'),
    gestationalAgeDays: draftValue(draft, 'gestationalAgeDays'),
    birthWeightGrams: draftValue(draft, 'birthWeightGrams'),
    birthLengthCm: draftValue(draft, 'birthLengthCm'),
    birthHeadCircumferenceCm: draftValue(draft, 'birthHeadCircumferenceCm'),
    allergies: draftValue(draft, 'allergies'),
    relationshipToChild: draftValue(draft, 'relationshipToChild'),
    privacyConsentAccepted: draftValue(draft, 'privacyConsentAccepted'),
    privacyAccepted: draftValue(draft, 'privacyAccepted'),
  };

  return JSON.stringify(fingerprintPart(intent));
}

function hashFingerprint(value: string): string {
  let first = 2166136261;
  let second = 16777619;

  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    first ^= code;
    first = Math.imul(first, 16777619);
    second ^= code + index;
    second = Math.imul(second, 2246822519);
  }

  return `${value.length.toString(16)}-${(first >>> 0).toString(16)}-${(second >>> 0).toString(16)}`;
}

const generatedKeysByIntent = new Map<string, string>();

export function createOnboardingIdempotencyKey(): string {
  const random = Math.random().toString(36).slice(2, 14);
  return `onboarding:${Date.now().toString(36)}:${random}`;
}

export function getOrCreateOnboardingIdempotencyKey(
  draft: OnboardingDraftInput,
  suppliedKey?: string,
): string {
  if (suppliedKey !== undefined) return suppliedKey;

  const intentKey = hashFingerprint(intentFingerprint(draft));
  const existing = generatedKeysByIntent.get(intentKey);
  if (existing) return existing;

  const generated = createOnboardingIdempotencyKey();
  generatedKeysByIntent.set(intentKey, generated);
  return generated;
}

export function buildOnboardingRequest(
  draft: OnboardingDraftInput,
  idempotencyKey: string,
): OnboardingRequest {
  const careSpaceNameValue = draftValue(draft, 'careSpaceName');
  const careSpaceName = typeof careSpaceNameValue === 'string' ? careSpaceNameValue.trim() : '';
  const childNameValue = draftValue(draft, 'childName');
  const firstNameValue = draftValue(draft, 'childFirstName');
  const lastNameValue = draftValue(draft, 'childLastName');
  const childName = typeof childNameValue === 'string' ? childNameValue.trim() : '';
  const firstName = typeof firstNameValue === 'string' ? firstNameValue.trim() : '';
  const lastName = typeof lastNameValue === 'string' ? lastNameValue.trim() : '';
  const givenNames = childName || firstName;
  const familyNamesValue = draftValue(draft, 'familyNames');
  const preferredNameValue = draftValue(draft, 'preferredName');
  const familyNames = typeof familyNamesValue === 'string' && familyNamesValue.trim().length > 0
    ? familyNamesValue.trim()
    : lastName || null;
  const preferredName = typeof preferredNameValue === 'string' && preferredNameValue.trim().length > 0
    ? preferredNameValue.trim()
    : null;
  const selectedCountry = country(draftValue(draft, 'countryOfCare') ?? draftValue(draft, 'country'));
  const selectedSex = referenceSex(draftValue(draft, 'referenceSex'));
  const selectedRelationship = relationship(draftValue(draft, 'relationshipToChild'));
  const isPremature = draftValue(draft, 'isPremature');
  const gestationalAgeValue = draftValue(draft, 'gestationalAgeWeeks');
  const gestationalAgeWeeks = isPremature === true && typeof gestationalAgeValue === 'number'
    ? gestationalAgeValue
    : null;
  const gestationalAgeDaysValue = draftValue(draft, 'gestationalAgeDays');
  const gestationalAgeDays = isPremature === true && typeof gestationalAgeDaysValue === 'number'
    ? gestationalAgeDaysValue
    : null;
  const birthWeightValue = draftValue(draft, 'birthWeightGrams');
  const birthWeightGrams = birthWeightValue === undefined || birthWeightValue === null
    ? null
    : birthWeightValue;
  const dimensions: { birthLengthCm?: number; birthHeadCircumferenceCm?: number } = {};
  for (const field of ['birthLengthCm', 'birthHeadCircumferenceCm'] as const) {
    const value = draftValue(draft, field);
    if (value === null || value === undefined) continue;
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0 || value > 999.99 || Number(value.toFixed(2)) !== value) throw new OnboardingAdapterError('INVALID_DRAFT');
    dimensions[field] = value;
  }
  const rawPrivacyConsent = draftValue(draft, 'privacyConsentAccepted');
  const privacyConsentAccepted = rawPrivacyConsent === undefined
    ? draftValue(draft, 'privacyAccepted')
    : rawPrivacyConsent;
  const allergies = normalizedAllergies(draftValue(draft, 'allergies'));
  const birthDateValue = draftValue(draft, 'birthDate');
  const timezoneValue = draftValue(draft, 'timezone');
  const timeOfBirthValue = draftValue(draft, 'timeOfBirth');
  const timeOfBirth = typeof timeOfBirthValue === 'string' && timeOfBirthValue.trim().length > 0
    ? timeOfBirthValue.trim()
    : null;
  const birthTimeZoneValue = draftValue(draft, 'birthTimeZone');
  const configuredBirthTimeZone = typeof birthTimeZoneValue === 'string' ? birthTimeZoneValue.trim() : '';
  const configuredCareTimeZone = typeof timezoneValue === 'string' ? timezoneValue.trim() : '';
  const birthTimeZone = configuredBirthTimeZone || (timeOfBirth !== null ? configuredCareTimeZone : '') || null;
  const careSpaceOption = draftValue(draft, 'careSpaceOption');

  if (
    (careSpaceOption !== undefined && careSpaceOption !== 'create') ||
    !nonEmpty(careSpaceName) ||
    !nonEmpty(givenNames) ||
    !nonEmpty(birthDateValue) ||
    !selectedCountry ||
    !nonEmpty(timezoneValue) ||
    !selectedSex ||
    !selectedRelationship ||
    privacyConsentAccepted !== true ||
    typeof isPremature !== 'boolean' ||
    allergies === null ||
    !IDEMPOTENCY_KEY.test(idempotencyKey) ||
    (isPremature === true &&
      (typeof gestationalAgeWeeks !== 'number' ||
        !Number.isInteger(gestationalAgeWeeks) ||
        gestationalAgeWeeks < 20 ||
        gestationalAgeWeeks > 44 ||
        (gestationalAgeDays !== null &&
          (!Number.isInteger(gestationalAgeDays) || gestationalAgeDays < 0 || gestationalAgeDays > 6)))) ||
    (isPremature === false && gestationalAgeDays !== null) ||
    (timeOfBirth !== null && (!LOCAL_TIME.test(timeOfBirth) || birthTimeZone === null)) ||
    (timeOfBirth === null && birthTimeZone !== null) ||
    (birthWeightGrams !== null &&
      (typeof birthWeightGrams !== 'number' || !Number.isFinite(birthWeightGrams) || birthWeightGrams < 200 || birthWeightGrams > 8_000))
  ) {
    throw new OnboardingAdapterError('INVALID_DRAFT');
  }

  return {
    contractVersion: 'onboarding.v1',
    idempotencyKey,
    careSpace: { name: careSpaceName },
    child: {
      givenNames,
      familyNames,
      preferredName,
      birthDate: birthDateValue.trim(),
      timeOfBirth,
      birthTimeZone,
      referenceSex: selectedSex,
      countryOfCare: selectedCountry,
      timezone: timezoneValue.trim(),
      isPremature,
      gestationalAgeWeeks,
      gestationalAgeDays,
      birthWeightGrams,
      ...dimensions,
      allergies,
    },
    guardianRelationship: selectedRelationship,
    privacyConsentAccepted: true,
  };
}

export function parseOnboardingResponse(value: unknown): OnboardingResponse {
  if (!isRecord(value)) {
    throw new OnboardingAdapterError('MALFORMED_RESPONSE');
  }

  const keys = Object.keys(value);
  const careSpaceId = value.careSpaceId;
  const childId = value.childId;
  const resourceVersion = value.resourceVersion;

  if (
    keys.length !== RESPONSE_KEYS.size ||
    keys.some((key) => !RESPONSE_KEYS.has(key)) ||
    value.contractVersion !== 'onboarding.v1' ||
    value.status !== 'created' ||
    typeof careSpaceId !== 'string' ||
    !UUID.test(careSpaceId) ||
    typeof childId !== 'string' ||
    !UUID.test(childId) ||
    typeof resourceVersion !== 'number' ||
    !Number.isInteger(resourceVersion) ||
    resourceVersion < 1 ||
    resourceVersion > 100_000
  ) {
    throw new OnboardingAdapterError('MALFORMED_RESPONSE');
  }

  return {
    contractVersion: 'onboarding.v1',
    status: 'created',
    careSpaceId,
    childId,
    resourceVersion,
  };
}

export function getOnboardingPublicErrorCode(error: unknown): OnboardingPublicErrorCode | null {
  const candidate = isRecord(error) ? error.code : undefined;
  if (
    candidate === 'INVALID_REQUEST' ||
    candidate === 'UNAUTHORIZED' ||
    candidate === 'FORBIDDEN' ||
    candidate === 'IDEMPOTENCY_CONFLICT' ||
    candidate === 'ONBOARDING_ALREADY_EXISTS' ||
    candidate === 'SERVICE_UNAVAILABLE' ||
    candidate === 'INTERNAL_ERROR' ||
    candidate === 'NETWORK_ERROR'
  ) {
    return candidate;
  }

  if (error instanceof CreciendoApiError) {
    if (error.httpStatus === 401) return 'UNAUTHORIZED';
    if (error.httpStatus === 403) return 'FORBIDDEN';
    if (error.httpStatus >= 500) return 'SERVICE_UNAVAILABLE';
    if (error.httpStatus === 0) return 'NETWORK_ERROR';
  }

  if (error instanceof Error) return 'NETWORK_ERROR';

  return null;
}

export function mapOnboardingError(error: unknown): OnboardingAdapterErrorCode {
  if (error instanceof OnboardingAdapterError) return error.code;

  switch (getOnboardingPublicErrorCode(error)) {
    case 'INVALID_REQUEST': return 'INVALID_DRAFT';
    case 'UNAUTHORIZED': return 'UNAUTHORIZED';
    case 'FORBIDDEN': return 'FORBIDDEN';
    case 'IDEMPOTENCY_CONFLICT': return 'IDEMPOTENCY_CONFLICT';
    case 'ONBOARDING_ALREADY_EXISTS': return 'ONBOARDING_ALREADY_EXISTS';
    case 'SERVICE_UNAVAILABLE': return 'SERVICE_UNAVAILABLE';
    case 'INTERNAL_ERROR': return 'INTERNAL_ERROR';
    case 'NETWORK_ERROR': return 'NETWORK_ERROR';
    default: return 'UNKNOWN_ERROR';
  }
}

export function onboardingErrorMessage(code: OnboardingAdapterErrorCode): string {
  switch (code) {
    case 'INVALID_DRAFT': return 'Revisa la información del registro.';
    case 'UNAUTHORIZED': return 'La sesión expiró. Inicia sesión nuevamente.';
    case 'FORBIDDEN': return 'No tienes permisos para crear este espacio.';
    case 'IDEMPOTENCY_CONFLICT': return 'La confirmación cambió. Revisa el registro antes de intentar de nuevo.';
    case 'ONBOARDING_ALREADY_EXISTS': return 'Este perfil inicial ya fue creado.';
    case 'NETWORK_ERROR': return 'No se pudo confirmar por la conexión. Conservamos tu registro para reintentar.';
    case 'SERVICE_UNAVAILABLE': return 'El servicio no está disponible. Conservamos tu registro para reintentar.';
    case 'INTERNAL_ERROR':
    case 'MALFORMED_RESPONSE':
    case 'UNKNOWN_ERROR': return 'No se pudo guardar el registro. Intenta nuevamente.';
  }
}

export async function createOnboarding(
  draft: OnboardingDraftInput,
  idempotencyKey: string,
  accessToken: string,
  httpClient: OnboardingHttpClient = new CreciendoHttpClient(),
): Promise<OnboardingResponse> {
  const body = buildOnboardingRequest(draft, idempotencyKey);
  const result = await httpClient.post<unknown>(ONBOARDING_PATH, body, {
    token: accessToken,
    idempotencyKey,
  });
  return parseOnboardingResponse(result);
}
