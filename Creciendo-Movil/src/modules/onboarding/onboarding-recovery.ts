import type { OnboardingDraftPayload } from './onboarding-draft';

export const ONBOARDING_RECOVERY_CONTRACT_VERSION = 'onboarding-recovery.v1' as const;

export type OnboardingRecoveryConflictType =
  | 'DUPLICATE_CHILD'
  | 'CARE_SPACE_DELETED'
  | 'MEMBERSHIP_REVOKED'
  | 'BACKEND_CONFLICT';

export type OnboardingRecoveryAction =
  | { readonly type: 'resume'; readonly draftPayload: OnboardingDraftSnapshot }
  | { readonly type: 'reset'; readonly reason: 'EXPIRED_DRAFT' | 'SCHEMA_MISMATCH' | 'CORRUPT_DATA' | 'EXPIRED_SESSION' }
  | { readonly type: 'resolve_conflict'; readonly conflictType: OnboardingRecoveryConflictType };

export type OnboardingDraftSnapshot = Omit<Readonly<OnboardingDraftPayload>, 'allergies'> & {
  readonly allergies?: readonly string[];
};

export interface OnboardingRecoveryContext {
  readonly guardianId: string;
  readonly membershipStatus: 'active' | 'revoked';
  readonly careSpaceStatus: 'active' | 'deleted';
  readonly duplicateChildSuspected: boolean;
  readonly backendConflict: boolean;
  readonly careSpaceId?: string;
  readonly childId?: string;
}

export type OnboardingRecoveryPhase = 'pre_care_space' | 'scoped';

export interface OnboardingRecoveryScope {
  readonly guardianId: string;
  readonly careSpaceId: string;
  readonly childId: string;
}

export interface OnboardingRecoveryOptions {
  readonly currentGuardianId: string;
  readonly draftPayload: unknown;
  readonly currentAppVersion?: number;
  readonly maxDraftAgeDays?: number;
  readonly now?: string | number | Date;
  readonly context: OnboardingRecoveryContext;
  readonly scope?: OnboardingRecoveryScope;
  readonly phase: OnboardingRecoveryPhase;
}

export type OnboardingRecoveryErrorCode =
  | 'STALE'
  | 'OFFLINE'
  | 'NETWORK_ERROR'
  | 'SERVICE_UNAVAILABLE'
  | 'UNAUTHORIZED'
  | 'REVOKED'
  | 'PERMANENT';

export type OnboardingRecoveryOperationResult =
  | {
      readonly status: 'pending';
      readonly contractVersion: typeof ONBOARDING_RECOVERY_CONTRACT_VERSION;
      readonly operationId: string;
      readonly action: OnboardingRecoveryAction;
    }
  | {
      readonly status: 'completed';
      readonly contractVersion: typeof ONBOARDING_RECOVERY_CONTRACT_VERSION;
      readonly operationId: string;
      readonly action: OnboardingRecoveryAction;
    }
  | {
      readonly status: 'cancelled';
      readonly contractVersion: typeof ONBOARDING_RECOVERY_CONTRACT_VERSION;
      readonly operationId: string;
    }
  | {
      readonly status: 'error';
      readonly contractVersion: typeof ONBOARDING_RECOVERY_CONTRACT_VERSION;
      readonly operationId: string;
      readonly code: OnboardingRecoveryErrorCode;
      readonly canRetry: boolean;
    };

interface PendingRecovery {
  readonly operationId: string;
  readonly action: OnboardingRecoveryAction;
  readonly scope?: OnboardingRecoveryScope;
}

const DEFAULT_MAX_DRAFT_AGE_DAYS = 30;
const CURRENT_SCHEMA_VERSION = 1;
const MAX_CLOCK_SKEW_MS = 5 * 60 * 1_000;
const RETRYABLE_ERRORS: readonly OnboardingRecoveryErrorCode[] = [
  'OFFLINE',
  'NETWORK_ERROR',
  'SERVICE_UNAVAILABLE',
];
const DRAFT_KEYS: readonly string[] = [
  'version',
  'guardianId',
  'countryOfCare',
  'timezone',
  'privacyConsentAccepted',
  'careSpaceOption',
  'careSpaceName',
  'childFirstName',
  'childLastName',
  'familyNames',
  'preferredName',
  'birthDate',
  'timeOfBirth',
  'birthTimeZone',
  'referenceSex',
  'isPremature',
  'gestationalAgeWeeks',
  'gestationalAgeDays',
  'birthWeightGrams',
  'birthLengthCm',
  'birthHeadCircumferenceCm',
  'allergies',
  'relationshipToChild',
  'updatedAt',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u.test(value)) return false;
  const timestamp = new Date(value).getTime();
  return !Number.isNaN(timestamp) && new Date(timestamp).toISOString() === value;
}

function isValidBirthDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isValidTimeOfBirth(value: string): boolean {
  if (!/^\d{2}:\d{2}$/u.test(value)) return false;
  const [hours, minutes] = value.split(':').map(Number);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}

function isValidDraft(value: unknown): value is OnboardingDraftPayload {
  if (!isRecord(value)) return false;
  if (Object.keys(value).some((key) => !DRAFT_KEYS.includes(key))) return false;
  if (typeof value.version !== 'number' || !Number.isInteger(value.version) || value.version < 1) return false;
  if (!isNonEmptyString(value.guardianId) || !isNonEmptyString(value.updatedAt) || !isValidDateString(value.updatedAt)) return false;

  if (value.countryOfCare !== undefined && value.countryOfCare !== 'CO' && value.countryOfCare !== 'US') return false;
  if (value.timezone !== undefined && !isNonEmptyString(value.timezone)) return false;
  if (value.privacyConsentAccepted !== undefined && typeof value.privacyConsentAccepted !== 'boolean') return false;
  if (value.careSpaceOption !== undefined && value.careSpaceOption !== 'create' && value.careSpaceOption !== 'join') return false;
  if (value.careSpaceName !== undefined && typeof value.careSpaceName !== 'string') return false;
  if (value.childFirstName !== undefined && typeof value.childFirstName !== 'string') return false;
  if (value.childLastName !== undefined && typeof value.childLastName !== 'string') return false;
  if (value.familyNames !== undefined && typeof value.familyNames !== 'string') return false;
  if (value.preferredName !== undefined && typeof value.preferredName !== 'string') return false;
  if (value.birthDate !== undefined && (typeof value.birthDate !== 'string' || !isValidBirthDate(value.birthDate))) return false;
  if (value.timeOfBirth !== undefined && (typeof value.timeOfBirth !== 'string' || !isValidTimeOfBirth(value.timeOfBirth))) return false;
  if (value.birthTimeZone !== undefined && typeof value.birthTimeZone !== 'string') return false;
  if (value.referenceSex !== undefined && value.referenceSex !== 'male' && value.referenceSex !== 'female') return false;
  if (value.isPremature !== undefined && typeof value.isPremature !== 'boolean') return false;
  if (value.gestationalAgeWeeks !== undefined && !isFiniteNumber(value.gestationalAgeWeeks)) return false;
  if (value.gestationalAgeDays !== undefined && !isFiniteNumber(value.gestationalAgeDays)) return false;
  if (value.birthWeightGrams !== undefined && !isFiniteNumber(value.birthWeightGrams)) return false;
  for (const field of ['birthLengthCm', 'birthHeadCircumferenceCm'] as const) {
    if (value[field] !== undefined && (!isFiniteNumber(value[field]) || value[field] <= 0 || value[field] > 999.99 || Number(value[field].toFixed(2)) !== value[field])) return false;
  }
  if (value.allergies !== undefined && (!Array.isArray(value.allergies) || value.allergies.some((item) => typeof item !== 'string'))) return false;
  if (value.relationshipToChild !== undefined && typeof value.relationshipToChild !== 'string') return false;
  return true;
}

function isValidContext(
  value: unknown,
  currentGuardianId: string,
  phase: OnboardingRecoveryPhase,
  scope: OnboardingRecoveryScope | undefined,
): value is OnboardingRecoveryContext {
  if (value === undefined || !isRecord(value)) return false;
  const allowedKeys = new Set(['guardianId', 'membershipStatus', 'careSpaceStatus', 'duplicateChildSuspected', 'backendConflict', 'careSpaceId', 'childId']);
  if (Object.keys(value).some((key) => !allowedKeys.has(key))) return false;
  if (value.guardianId !== currentGuardianId) return false;
  if (value.membershipStatus !== 'active' && value.membershipStatus !== 'revoked') return false;
  if (value.careSpaceStatus !== 'active' && value.careSpaceStatus !== 'deleted') return false;
  if (typeof value.duplicateChildSuspected !== 'boolean' || typeof value.backendConflict !== 'boolean') return false;
  if (phase === 'pre_care_space') return scope === undefined && value.careSpaceId === undefined && value.childId === undefined;
  return isValidScope(scope) && value.careSpaceId === scope.careSpaceId && value.childId === scope.childId;
}

function isValidPhase(value: unknown): value is OnboardingRecoveryPhase {
  return value === 'pre_care_space' || value === 'scoped';
}

function isValidScope(value: unknown): value is OnboardingRecoveryScope {
  if (!isRecord(value)) return false;
  return (
    Object.keys(value).length === 3 &&
    isNonEmptyString(value.guardianId) &&
    isNonEmptyString(value.careSpaceId) &&
    isNonEmptyString(value.childId)
  );
}

function cloneDraft(value: OnboardingDraftPayload): OnboardingDraftSnapshot {
  const allergies = value.allergies === undefined ? undefined : Object.freeze([...value.allergies]);
  const snapshot = Object.fromEntries(
    DRAFT_KEYS.filter((key) => key !== 'allergies' && key in value).map((key) => [key, value[key as keyof OnboardingDraftPayload]]),
  );
  return Object.freeze({ ...snapshot, ...(allergies === undefined ? {} : { allergies }) }) as OnboardingDraftSnapshot;
}

function resolveTimestamp(value: string | number | Date | undefined): number {
  if (value === undefined) return Date.now();
  if (value instanceof Date) return value.getTime();
  return new Date(value).getTime();
}

function isValidTimestampInput(value: string | number | Date | undefined): boolean {
  if (value === undefined) return true;
  if (value instanceof Date) return !Number.isNaN(value.getTime());
  if (typeof value === 'number') return Number.isFinite(value);
  return isValidDateString(value);
}

function isRecoveryErrorCode(value: unknown): value is OnboardingRecoveryErrorCode {
  return value === 'STALE'
    || value === 'OFFLINE'
    || value === 'NETWORK_ERROR'
    || value === 'SERVICE_UNAVAILABLE'
    || value === 'UNAUTHORIZED'
    || value === 'REVOKED'
    || value === 'PERMANENT';
}

function reset(reason: Extract<OnboardingRecoveryAction, { readonly type: 'reset' }>['reason']): OnboardingRecoveryAction {
  return Object.freeze({ type: 'reset', reason });
}

function conflict(conflictType: OnboardingRecoveryConflictType): OnboardingRecoveryAction {
  return Object.freeze({ type: 'resolve_conflict', conflictType });
}

function sameScope(left: OnboardingRecoveryScope | undefined, right: OnboardingRecoveryScope | undefined): boolean {
  if (!left || !right) return left === right;
  return left.guardianId === right.guardianId && left.careSpaceId === right.careSpaceId && left.childId === right.childId;
}

function cloneScope(value: OnboardingRecoveryScope | undefined): OnboardingRecoveryScope | undefined {
  return value === undefined ? undefined : Object.freeze({ ...value });
}

function operationResult<T extends OnboardingRecoveryOperationResult>(result: T): T {
  return Object.freeze(result);
}

export class OnboardingRecovery {
  public static evaluateRecovery(options: OnboardingRecoveryOptions): OnboardingRecoveryAction {
    const {
      currentGuardianId,
      draftPayload,
      currentAppVersion = CURRENT_SCHEMA_VERSION,
      maxDraftAgeDays = DEFAULT_MAX_DRAFT_AGE_DAYS,
      now,
      context,
      scope,
      phase,
    } = options;

    if (!isNonEmptyString(currentGuardianId) || !isValidDraft(draftPayload)) return reset('CORRUPT_DATA');
    if (!isValidPhase(phase)) return reset('CORRUPT_DATA');
    if (scope !== undefined && !isValidScope(scope)) {
      return reset('CORRUPT_DATA');
    }
    if (phase === 'scoped' && !isValidScope(scope)) return reset('CORRUPT_DATA');
    if (phase === 'pre_care_space' && scope !== undefined) return reset('CORRUPT_DATA');
    if (!isValidContext(context, currentGuardianId, phase, scope)) return reset('CORRUPT_DATA');
    if (scope && scope.guardianId !== currentGuardianId) return reset('EXPIRED_SESSION');
    if (!Number.isInteger(currentAppVersion) || currentAppVersion < 1 || !isFiniteNumber(maxDraftAgeDays) || maxDraftAgeDays < 0) {
      return reset('CORRUPT_DATA');
    }
    if (draftPayload.guardianId !== currentGuardianId) return reset('EXPIRED_SESSION');
    if (draftPayload.version > currentAppVersion) return reset('SCHEMA_MISMATCH');

    if (!isValidTimestampInput(now)) return reset('CORRUPT_DATA');
    const draftTimestamp = new Date(draftPayload.updatedAt).getTime();
    const nowTimestamp = resolveTimestamp(now);
    if (Number.isNaN(draftTimestamp) || Number.isNaN(nowTimestamp)) return reset('CORRUPT_DATA');
    if (draftTimestamp > nowTimestamp + MAX_CLOCK_SKEW_MS) return reset('CORRUPT_DATA');
    if (nowTimestamp - draftTimestamp > maxDraftAgeDays * 24 * 60 * 60 * 1_000) return reset('EXPIRED_DRAFT');

    if (context?.membershipStatus === 'revoked') return conflict('MEMBERSHIP_REVOKED');
    if (context?.careSpaceStatus === 'deleted') return conflict('CARE_SPACE_DELETED');
    if (context?.duplicateChildSuspected) return conflict('DUPLICATE_CHILD');
    if (context?.backendConflict) return conflict('BACKEND_CONFLICT');

    return Object.freeze({ type: 'resume', draftPayload: cloneDraft(draftPayload) });
  }

  private operationSequence = 0;
  private active: PendingRecovery | null = null;
  private lastRetryableFailure: { readonly operationId: string; readonly scope?: OnboardingRecoveryScope } | null = null;

  public start(options: OnboardingRecoveryOptions): OnboardingRecoveryOperationResult {
    const operationId = `onboarding-recovery-${++this.operationSequence}`;
    const action = OnboardingRecovery.evaluateRecovery(options);
    if (action.type === 'reset' && action.reason === 'CORRUPT_DATA') return this.error(operationId, 'PERMANENT', false);
    if (action.type === 'reset' && action.reason === 'EXPIRED_SESSION') return this.error(operationId, 'UNAUTHORIZED', false);
    const pending: PendingRecovery = {
      operationId,
      action,
      scope: options.phase === 'scoped' && isValidScope(options.scope) ? cloneScope(options.scope) : undefined,
    };
    this.active = pending;
    this.lastRetryableFailure = null;
    return operationResult({
      status: 'pending',
      contractVersion: ONBOARDING_RECOVERY_CONTRACT_VERSION,
      operationId,
      action: pending.action,
    });
  }

  public complete(operationId: string, currentScope?: OnboardingRecoveryScope): OnboardingRecoveryOperationResult {
    if (!this.active || this.active.operationId !== operationId) return this.stale(operationId);
    const pending = this.active;
    if ((pending.scope !== undefined || currentScope !== undefined) && (!isValidScope(currentScope) || !sameScope(pending.scope, currentScope))) {
      this.active = null;
      this.lastRetryableFailure = null;
      return this.error(operationId, 'UNAUTHORIZED', false);
    }
    this.active = null;
    this.lastRetryableFailure = null;
    return operationResult({
      status: 'completed',
      contractVersion: ONBOARDING_RECOVERY_CONTRACT_VERSION,
      operationId,
      action: pending.action,
    });
  }

  public cancel(operationId: string): OnboardingRecoveryOperationResult {
    if (!this.active || this.active.operationId !== operationId) return this.stale(operationId);
    this.active = null;
    this.lastRetryableFailure = null;
    return operationResult({ status: 'cancelled', contractVersion: ONBOARDING_RECOVERY_CONTRACT_VERSION, operationId });
  }

  public fail(operationId: string, code: OnboardingRecoveryErrorCode): OnboardingRecoveryOperationResult {
    if (!this.active || this.active.operationId !== operationId) return this.stale(operationId);
    if (!isRecoveryErrorCode(code)) {
      this.active = null;
      this.lastRetryableFailure = null;
      return this.error(operationId, 'PERMANENT', false);
    }
    const canRetry = RETRYABLE_ERRORS.includes(code);
    if (canRetry) {
      this.lastRetryableFailure = { operationId, scope: this.active.scope };
    } else {
      this.active = null;
      this.lastRetryableFailure = null;
    }
    return this.error(operationId, code, canRetry);
  }

  public retry(operationId: string, options: OnboardingRecoveryOptions): OnboardingRecoveryOperationResult {
    if (!this.lastRetryableFailure || this.lastRetryableFailure.operationId !== operationId) return this.stale(operationId);
    if ((this.lastRetryableFailure.scope !== undefined || options.scope !== undefined) && (!isValidScope(options.scope) || !sameScope(this.lastRetryableFailure.scope, options.scope))) {
      this.active = null;
      this.lastRetryableFailure = null;
      return this.error(operationId, 'UNAUTHORIZED', false);
    }
    const result = this.start(options);
    if (result.status === 'error') {
      this.active = null;
      this.lastRetryableFailure = null;
    }
    return result;
  }

  private stale(operationId: string): OnboardingRecoveryOperationResult {
    return this.error(operationId, 'STALE', false);
  }

  private error(operationId: string, code: OnboardingRecoveryErrorCode, canRetry: boolean): OnboardingRecoveryOperationResult {
    return operationResult({
      status: 'error',
      contractVersion: ONBOARDING_RECOVERY_CONTRACT_VERSION,
      operationId,
      code,
      canRetry,
    });
  }
}

/** Backwards-compatible name used by the original onboarding recovery consumer. */
export class CreciendoOnboardingRecovery extends OnboardingRecovery {}
