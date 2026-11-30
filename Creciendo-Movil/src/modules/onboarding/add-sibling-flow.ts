export const ADD_SIBLING_CONTRACT_VERSION = 'add-sibling.v1' as const;
export const ADD_CHILD_CONTRACT_VERSION = 'add-child.v1' as const;

export type SiblingFlowStep =
  | 'child-identity'
  | 'birth-date'
  | 'reference-sex'
  | 'prematurity'
  | 'gestational-age'
  | 'allergies'
  | 'care-context'
  | 'review';

export type AddSiblingFlowStatus =
  | 'editing'
  | 'submitting'
  | 'awaiting_confirmation'
  | 'failed'
  | 'completed'
  | 'cancelled';

export interface ExistingChildContext {
  readonly childId: string;
  readonly careSpaceId: string;
  readonly displayName?: string;
}

export interface AddSiblingScope {
  readonly guardianId?: string;
  readonly careSpaceId: string;
  readonly activeChildId?: string | null;
  readonly activeChild?: ExistingChildContext;
}

export interface SiblingDraftPayload {
  readonly contractVersion: typeof ADD_SIBLING_CONTRACT_VERSION;
  readonly existingCareSpaceId: string;
  readonly childFirstName?: string;
  readonly familyNames?: string;
  readonly preferredName?: string;
  readonly birthDate?: string;
  readonly timeOfBirth?: string;
  readonly birthTimeZone?: string;
  readonly referenceSex?: 'male' | 'female';
  readonly isPremature?: boolean;
  readonly gestationalAgeWeeks?: number;
  readonly gestationalAgeDays?: number;
  readonly birthWeightGrams?: number;
  readonly birthLengthCm?: number;
  readonly birthHeadCircumferenceCm?: number;
  readonly allergies?: readonly string[];
  readonly countryOfCare?: 'CO' | 'US';
  readonly timezone?: string;
  readonly updatedAt: string;
}

export type SiblingDraftUpdate = Readonly<
  Partial<Omit<SiblingDraftPayload, 'contractVersion' | 'updatedAt'>>
>;

export type AddSiblingErrorCode =
  | 'INVALID_DRAFT'
  | 'INVALID_TRANSITION'
  | 'FOREIGN_SCOPE'
  | 'MALFORMED_RESPONSE'
  | 'STALE_RESULT'
  | 'DOUBLE_ACTION'
  | 'CANCELLED'
  | 'ALREADY_COMPLETED'
  | 'NETWORK_ERROR'
  | 'OFFLINE'
  | 'SERVICE_UNAVAILABLE'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'CONSENT_REQUIRED'
  | 'REVOKED';

export type AddSiblingRetryableErrorCode =
  | 'NETWORK_ERROR'
  | 'OFFLINE'
  | 'SERVICE_UNAVAILABLE';

export interface SiblingCreatedResponse {
  readonly contractVersion: typeof ADD_CHILD_CONTRACT_VERSION;
  readonly status: 'created';
  readonly careSpaceId: string;
  readonly childId: string;
  readonly resourceVersion: number;
}

interface ReadyResult {
  readonly status: 'ready';
  readonly contractVersion: typeof ADD_SIBLING_CONTRACT_VERSION;
  readonly step: SiblingFlowStep;
  readonly draft: Readonly<SiblingDraftPayload>;
  readonly accountConsentReused: true;
}

interface AdvancedResult {
  readonly status: 'advanced';
  readonly contractVersion: typeof ADD_SIBLING_CONTRACT_VERSION;
  readonly step: SiblingFlowStep;
  readonly draft: Readonly<SiblingDraftPayload>;
}

interface PendingResult {
  readonly status: 'pending';
  readonly contractVersion: typeof ADD_SIBLING_CONTRACT_VERSION;
  readonly operationId: string;
  readonly step: 'review';
  readonly draft: Readonly<SiblingDraftPayload>;
}

interface AwaitingConfirmationResult {
  readonly status: 'awaiting_confirmation';
  readonly contractVersion: typeof ADD_SIBLING_CONTRACT_VERSION;
  readonly operationId: string;
  readonly created: Readonly<SiblingCreatedResponse>;
}

interface SwitchedResult {
  readonly status: 'switched';
  readonly contractVersion: typeof ADD_SIBLING_CONTRACT_VERSION;
  readonly operationId: string;
  readonly activeChild: Readonly<ExistingChildContext>;
}

interface RetryableFailureResult {
  readonly status: 'retryable_failure';
  readonly contractVersion: typeof ADD_SIBLING_CONTRACT_VERSION;
  readonly operationId: string;
  readonly code: AddSiblingRetryableErrorCode;
  readonly canRetry: true;
}

interface CancelledResult {
  readonly status: 'cancelled';
  readonly contractVersion: typeof ADD_SIBLING_CONTRACT_VERSION;
  readonly previousChildPreserved: true;
}

interface ErrorResult {
  readonly status: 'error';
  readonly code: AddSiblingErrorCode;
  readonly operationId?: string;
}

export type AddSiblingFlowResult =
  | ReadyResult
  | AdvancedResult
  | PendingResult
  | AwaitingConfirmationResult
  | SwitchedResult
  | RetryableFailureResult
  | CancelledResult
  | ErrorResult;

const STEP_ORDER: readonly SiblingFlowStep[] = [
  'child-identity',
  'birth-date',
  'reference-sex',
  'prematurity',
  'gestational-age',
  'allergies',
  'care-context',
  'review',
];

const DRAFT_KEYS = new Set<string>([
  'existingCareSpaceId',
  'childFirstName',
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
  'countryOfCare',
  'timezone',
]);

const CREATED_RESPONSE_KEYS = new Set(['contractVersion', 'status', 'careSpaceId', 'childId', 'resourceVersion']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function nonEmpty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function freezeSnapshot<T extends object>(value: T): Readonly<T> {
  return Object.freeze(value);
}

function cloneChild(value: ExistingChildContext): Readonly<ExistingChildContext> {
  return freezeSnapshot({
    childId: value.childId,
    careSpaceId: value.careSpaceId,
    ...(value.displayName === undefined ? {} : { displayName: value.displayName }),
  });
}

function cloneDraft(value: SiblingDraftPayload): Readonly<SiblingDraftPayload> {
  const allergies = value.allergies === undefined ? undefined : Object.freeze([...value.allergies]);
  return freezeSnapshot({ ...value, ...(allergies === undefined ? {} : { allergies }) });
}

function now(): string {
  return new Date().toISOString();
}

function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/u.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validDraft(draft: SiblingDraftPayload): boolean {
  if (
    !nonEmpty(draft.existingCareSpaceId) ||
    !nonEmpty(draft.childFirstName) ||
    !validDate(draft.birthDate) ||
    (draft.referenceSex !== 'male' && draft.referenceSex !== 'female') ||
    typeof draft.isPremature !== 'boolean' ||
    !Array.isArray(draft.allergies) ||
    draft.allergies.some((item) => typeof item !== 'string') ||
    (draft.countryOfCare !== 'CO' && draft.countryOfCare !== 'US') ||
    !nonEmpty(draft.timezone)
  ) {
    return false;
  }

  if (draft.isPremature) {
    const gestationalAgeWeeks = draft.gestationalAgeWeeks;
    if (
      typeof gestationalAgeWeeks !== 'number' ||
      !Number.isInteger(gestationalAgeWeeks) ||
      gestationalAgeWeeks < 20 ||
      gestationalAgeWeeks > 44
    ) {
      return false;
    }
    if (
      draft.gestationalAgeDays !== undefined &&
      (!Number.isInteger(draft.gestationalAgeDays) || draft.gestationalAgeDays < 0 || draft.gestationalAgeDays > 6)
    ) {
      return false;
    }
  } else if (draft.gestationalAgeDays !== undefined || draft.gestationalAgeWeeks !== undefined) {
    return false;
  }

  return true;
}

function validCreatedResponse(value: unknown): value is SiblingCreatedResponse {
  if (!isRecord(value)) return false;
  if (Object.keys(value).some((key) => !CREATED_RESPONSE_KEYS.has(key))) return false;
  return (
    value.contractVersion === ADD_CHILD_CONTRACT_VERSION &&
    value.status === 'created' &&
    nonEmpty(value.careSpaceId) &&
    nonEmpty(value.childId) &&
    typeof value.resourceVersion === 'number' &&
    Number.isInteger(value.resourceVersion) &&
    value.resourceVersion > 0
  );
}

function isRetryable(code: AddSiblingErrorCode): code is AddSiblingRetryableErrorCode {
  return code === 'NETWORK_ERROR' || code === 'OFFLINE' || code === 'SERVICE_UNAVAILABLE';
}

export class AddSiblingFlow {
  private readonly careSpaceId: string;
  private readonly guardianId: string | undefined;
  private activeChild: Readonly<ExistingChildContext> | null;
  private currentStep: SiblingFlowStep = 'child-identity';
  private status: AddSiblingFlowStatus = 'editing';
  private draft: SiblingDraftPayload;
  private operationSequence = 0;
  private operationId: string | null = null;
  private created: Readonly<SiblingCreatedResponse> | null = null;
  private lastFailure: AddSiblingRetryableErrorCode | null = null;

  constructor(context: AddSiblingScope | string) {
    const normalized: AddSiblingScope = typeof context === 'string'
      ? { careSpaceId: context }
      : context;

    if (!nonEmpty(normalized.careSpaceId)) {
      throw new Error('Existing careSpaceId is required for Add Sibling flow.');
    }

    this.careSpaceId = normalized.careSpaceId.trim();
    this.guardianId = normalized.guardianId;
    this.activeChild = normalized.activeChild
      ? cloneChild(normalized.activeChild)
      : normalized.activeChildId
        ? cloneChild({ childId: normalized.activeChildId, careSpaceId: this.careSpaceId })
        : null;

    if (this.activeChild && this.activeChild.careSpaceId !== this.careSpaceId) {
      throw new Error('Existing careSpaceId is required for Add Sibling flow.');
    }

    this.draft = {
      contractVersion: ADD_SIBLING_CONTRACT_VERSION,
      existingCareSpaceId: this.careSpaceId,
      updatedAt: now(),
    };
  }

  public getCareSpaceId(): string {
    return this.careSpaceId;
  }

  public getCurrentStep(): SiblingFlowStep {
    return this.currentStep;
  }

  public getStatus(): AddSiblingFlowStatus {
    return this.status;
  }

  public getDraft(): Readonly<SiblingDraftPayload> | null {
    return this.status === 'cancelled' || (this.status === 'failed' && this.lastFailure === null)
      ? null
      : cloneDraft(this.draft);
  }

  public getActiveChild(): Readonly<ExistingChildContext> | null {
    return this.activeChild;
  }

  public getConsentPolicy(): { readonly accountConsentReused: true } {
    return freezeSnapshot({ accountConsentReused: true });
  }

  public getNextStep(isPremature: boolean): SiblingFlowStep {
    return this.nextStep(this.currentStep, isPremature);
  }

  public goBack(): SiblingFlowStep {
    if (this.status !== 'editing') return this.currentStep;
    const index = STEP_ORDER.indexOf(this.currentStep);
    if (index > 0) this.currentStep = STEP_ORDER[index - 1];
    return this.currentStep;
  }

  public updateDraft(update: SiblingDraftUpdate): AddSiblingFlowResult {
    if (this.status === 'cancelled') return { status: 'error', code: 'CANCELLED' };
    if (this.status === 'completed') return { status: 'error', code: 'ALREADY_COMPLETED' };
    if (this.status !== 'editing' && (this.status !== 'failed' || this.lastFailure === null)) {
      return { status: 'error', code: 'DOUBLE_ACTION' };
    }
    if (!isRecord(update)) return { status: 'error', code: 'INVALID_DRAFT' };
    if (Object.keys(update).some((key) => !DRAFT_KEYS.has(key))) {
      return { status: 'error', code: 'INVALID_DRAFT' };
    }
    if (update.existingCareSpaceId !== undefined && update.existingCareSpaceId !== this.careSpaceId) {
      return { status: 'error', code: 'FOREIGN_SCOPE' };
    }

    const candidate: SiblingDraftPayload = {
      ...this.draft,
      ...update,
      contractVersion: ADD_SIBLING_CONTRACT_VERSION,
      existingCareSpaceId: this.careSpaceId,
      updatedAt: now(),
    };
    if (candidate.allergies !== undefined && (!Array.isArray(candidate.allergies) || candidate.allergies.some((item) => typeof item !== 'string'))) {
      return { status: 'error', code: 'INVALID_DRAFT' };
    }

    this.draft = candidate;
    this.status = 'editing';
    this.lastFailure = null;
    return this.readyResult();
  }

  public advance(isPremature?: boolean): AddSiblingFlowResult {
    if (this.status === 'cancelled') return { status: 'error', code: 'CANCELLED' };
    if (this.status === 'completed') return { status: 'error', code: 'ALREADY_COMPLETED' };
    if (this.status !== 'editing') return { status: 'error', code: 'DOUBLE_ACTION' };
    if (isPremature !== undefined) {
      this.draft = {
        ...this.draft,
        isPremature,
        ...(isPremature ? {} : { gestationalAgeWeeks: undefined, gestationalAgeDays: undefined }),
        updatedAt: now(),
      };
    }

    if (this.currentStep === 'review') return this.readyResult();
    const next = this.nextStep(this.currentStep, this.draft.isPremature === true);
    this.currentStep = next;
    return {
      status: 'advanced',
      contractVersion: ADD_SIBLING_CONTRACT_VERSION,
      step: next,
      draft: cloneDraft(this.draft),
    };
  }

  /** Compatibility adapter for the original screen contract. */
  public navigateNext(isPremature: boolean): SiblingFlowStep {
    const result = this.advance(isPremature);
    return 'step' in result ? result.step : this.currentStep;
  }

  public beginSubmission(): AddSiblingFlowResult {
    if (this.status === 'cancelled') return { status: 'error', code: 'CANCELLED' };
    if (this.status === 'completed') return { status: 'error', code: 'ALREADY_COMPLETED' };
    if (this.status === 'submitting' || this.status === 'awaiting_confirmation') {
      return { status: 'error', code: 'DOUBLE_ACTION' };
    }
    if (this.currentStep !== 'review') return { status: 'error', code: 'INVALID_TRANSITION' };
    if (!validDraft(this.draft)) return { status: 'error', code: 'INVALID_DRAFT' };

    this.operationSequence += 1;
    this.operationId = `add-sibling:${this.operationSequence}`;
    this.created = null;
    this.lastFailure = null;
    this.status = 'submitting';
    return {
      status: 'pending',
      contractVersion: ADD_SIBLING_CONTRACT_VERSION,
      operationId: this.operationId,
      step: 'review',
      draft: cloneDraft(this.draft),
    };
  }

  public resolveSubmission(operationId: string, value: unknown): AddSiblingFlowResult {
    if (this.operationId !== operationId || this.status !== 'submitting') {
      return { status: 'error', code: this.status === 'awaiting_confirmation' ? 'DOUBLE_ACTION' : 'STALE_RESULT' };
    }
    if (!validCreatedResponse(value)) return { status: 'error', code: 'MALFORMED_RESPONSE' };
    if (value.careSpaceId !== this.careSpaceId) return { status: 'error', code: 'FOREIGN_SCOPE' };

    this.created = freezeSnapshot({ ...value });
    this.status = 'awaiting_confirmation';
    return {
      status: 'awaiting_confirmation',
      contractVersion: ADD_SIBLING_CONTRACT_VERSION,
      operationId,
      created: this.created,
    };
  }

  public confirmSwitch(operationId: string, child: unknown): AddSiblingFlowResult {
    if (this.status === 'completed') return { status: 'error', code: 'ALREADY_COMPLETED' };
    if (this.operationId !== operationId || this.status !== 'awaiting_confirmation' || !this.created) {
      return { status: 'error', code: 'STALE_RESULT' };
    }
    if (!isRecord(child) || !nonEmpty(child.childId) || !nonEmpty(child.careSpaceId)) {
      return { status: 'error', code: 'MALFORMED_RESPONSE' };
    }
    if (child.childId !== this.created.childId || child.careSpaceId !== this.careSpaceId) {
      return { status: 'error', code: 'FOREIGN_SCOPE' };
    }

    if (child.displayName !== undefined && typeof child.displayName !== 'string') {
      return { status: 'error', code: 'MALFORMED_RESPONSE' };
    }
    this.activeChild = cloneChild({
      childId: child.childId,
      careSpaceId: child.careSpaceId,
      ...(child.displayName === undefined ? {} : { displayName: child.displayName }),
    });
    this.draft = {
      ...this.draft,
      updatedAt: now(),
    };
    this.status = 'completed';
    this.created = null;
    return {
      status: 'switched',
      contractVersion: ADD_SIBLING_CONTRACT_VERSION,
      operationId,
      activeChild: this.activeChild,
    };
  }

  public failSubmission(operationId: string, code: AddSiblingErrorCode): AddSiblingFlowResult {
    if (this.operationId !== operationId || this.status !== 'submitting') {
      return { status: 'error', code: 'STALE_RESULT' };
    }
    if (isRetryable(code)) {
      this.status = 'failed';
      this.lastFailure = code;
      return {
        status: 'retryable_failure',
        contractVersion: ADD_SIBLING_CONTRACT_VERSION,
        operationId,
        code,
        canRetry: true,
      };
    }
    this.status = 'failed';
    this.draft = {
      contractVersion: ADD_SIBLING_CONTRACT_VERSION,
      existingCareSpaceId: this.careSpaceId,
      updatedAt: now(),
    };
    return { status: 'error', code, operationId };
  }

  public retry(): AddSiblingFlowResult {
    if (this.status !== 'failed' || !this.lastFailure) {
      return { status: 'error', code: 'INVALID_TRANSITION' };
    }
    this.status = 'editing';
    this.lastFailure = null;
    return this.readyResult();
  }

  public cancel(): AddSiblingFlowResult {
    if (this.status === 'cancelled') {
      return {
        status: 'cancelled',
        contractVersion: ADD_SIBLING_CONTRACT_VERSION,
        previousChildPreserved: true,
      };
    }
    if (this.status === 'completed') return { status: 'error', code: 'ALREADY_COMPLETED' };
    this.status = 'cancelled';
    this.operationId = null;
    this.created = null;
    this.lastFailure = null;
    return {
      status: 'cancelled',
      contractVersion: ADD_SIBLING_CONTRACT_VERSION,
      previousChildPreserved: true,
    };
  }

  public failClosed(code: Extract<AddSiblingErrorCode, 'UNAUTHORIZED' | 'REVOKED' | 'SERVICE_UNAVAILABLE'>): AddSiblingFlowResult {
    this.status = 'failed';
    this.operationId = null;
    this.created = null;
    this.draft = {
      contractVersion: ADD_SIBLING_CONTRACT_VERSION,
      existingCareSpaceId: this.careSpaceId,
      updatedAt: now(),
    };
    return { status: 'error', code };
  }

  private readyResult(): ReadyResult {
    return {
      status: 'ready',
      contractVersion: ADD_SIBLING_CONTRACT_VERSION,
      step: this.currentStep,
      draft: cloneDraft(this.draft),
      accountConsentReused: true,
    };
  }

  private nextStep(current: SiblingFlowStep, premature: boolean): SiblingFlowStep {
    const index = STEP_ORDER.indexOf(current);
    if (current === 'prematurity') return premature ? 'gestational-age' : 'allergies';
    if (current === 'gestational-age') return 'allergies';
    if (current === 'allergies') return 'care-context';
    return STEP_ORDER[Math.min(index + 1, STEP_ORDER.length - 1)];
  }
}

/** Historical name retained for existing onboarding route consumers. */
export { AddSiblingFlow as CreciendoAddSiblingFlow };
