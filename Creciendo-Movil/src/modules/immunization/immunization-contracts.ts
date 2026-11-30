export type ImmunizationScheduleCountry = 'CO_PAI' | 'US_ACIP';

export const CRECIENDO_IMMUNIZATION_VERSION = 'creciendo.immunization.v1' as const;
export const CRECIENDO_IMMUNIZATION_DRAFT_VERSION = 'creciendo.immunization.draft.v1' as const;

export type VaccineDoseStatusCode =
  | 'APPLIED'
  | 'UPCOMING'
  | 'PENDING'
  | 'OVERDUE'
  | 'NOT_APPLICABLE'
  | 'DECLARED_CONTRAINDICATION'
  | 'NEEDS_REVIEW';

export type AdministrationSource = 'OFFICIAL_RECORD' | 'GUARDIAN_DECLARATION' | 'OCR_CARD_DRAFT';

export interface ImmunizationPackageInfo {
  jurisdiction: ImmunizationScheduleCountry;
  packageVersion: string;
  effectiveDate: string;
}

export interface VaccineDoseStatus {
  id: string;
  vaccineCode: string;
  vaccineName: string;
  doseNumber: number;
  targetAgeMonths: number;
  statusCode: VaccineDoseStatusCode;
  dueDate?: string;
  appliedDate?: string;
  source?: AdministrationSource;
  notes?: string;
}

export interface ImmunizationScheduleSummary {
  childId: string;
  careSpaceId: string;
  packageInfo: ImmunizationPackageInfo;
  doses: VaccineDoseStatus[];
  evaluatedAt: string;
}

export interface VaccineAdministrationSubmitRequest {
  childId: string;
  careSpaceId: string;
  vaccineCode: string;
  doseNumber: number;
  administeredAt: string; // ISO date string
  source: AdministrationSource;
  evidenceDraftId?: string;
  lotNumber?: string;
  clinicLocation?: string;
  notes?: string;
}

export type VaccineAdministrationSubmitResult =
  | {
      status: 'success';
      outcome: 'created' | 'idempotent_replay';
      response: ImmunizationAdministrationResponse;
    }
  | {
      status: 'error';
      code:
        | 'UNAUTHORIZED'
        | 'INVALID_INPUT'
        | 'INVALID_RESPONSE'
        | 'CONFLICT'
        | 'NOT_FOUND'
        | 'UNAVAILABLE'
        | 'NETWORK_ERROR';
      message: string;
    };

export interface ImmunizationAdministrationRequest {
  version: typeof CRECIENDO_IMMUNIZATION_VERSION;
  administeredOn: string;
  productLabel?: string;
  productIdentifier?: string;
  doseLabel?: string;
  lotNumber?: string;
  location?: string;
  evidenceDraftId: string;
  confirmed: true;
}

export interface ImmunizationAdministrationDraftResponse {
  version: typeof CRECIENDO_IMMUNIZATION_DRAFT_VERSION;
  requestId: string;
  outcome: 'created' | 'idempotent_replay';
  draftId: string;
  expiresAt: string;
  confirmationRequired: true;
}

export interface ImmunizationSourceReference {
  label: string;
  referenceCode: string;
  sourceDigest: string;
}

export interface ImmunizationAdministrationAssessment {
  ruleCode: string;
  seriesCode: string;
  doseCode: string;
  doseNumber: number;
  status: 'applied' | 'upcoming' | 'due' | 'overdue' | 'not_applicable' | 'review_required';
  reasonCode: string;
  dueFrom: string | null;
  dueUntil: string | null;
  evidence: { matchedFactCount: number };
  sources: ImmunizationSourceReference[];
}

export interface ImmunizationAdministrationResponse {
  version: typeof CRECIENDO_IMMUNIZATION_VERSION;
  requestId: string;
  outcome: 'created' | 'idempotent_replay';
  administeredOn: string;
  country: 'CO' | 'US';
  productCode: string;
  packageVersion: string;
  algorithmId: string;
  assessments: ImmunizationAdministrationAssessment[];
  sources: ImmunizationSourceReference[];
}

const ADMINISTRATION_STATUSES: ImmunizationAdministrationAssessment['status'][] = [
  'applied',
  'upcoming',
  'due',
  'overdue',
  'not_applicable',
  'review_required',
];

function isCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function isIsoDateTime(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(Date.parse(value));
}

function parseSourceReference(data: unknown): ImmunizationSourceReference | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;
  if (
    !isNonEmptyString(obj.label) ||
    !isNonEmptyString(obj.referenceCode) ||
    !/^[a-f0-9]{64}$/.test(String(obj.sourceDigest))
  ) return null;
  return {
    label: obj.label,
    referenceCode: obj.referenceCode,
    sourceDigest: obj.sourceDigest as string,
  };
}

function parseAdministrationAssessment(data: unknown): ImmunizationAdministrationAssessment | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;
  const evidence = obj.evidence;
  if (!evidence || typeof evidence !== 'object') return null;
  const evidenceObj = evidence as Record<string, unknown>;
  if (
    !isNonEmptyString(obj.ruleCode) ||
    !isNonEmptyString(obj.seriesCode) ||
    !isNonEmptyString(obj.doseCode) ||
    typeof obj.doseNumber !== 'number' ||
    !Number.isInteger(obj.doseNumber) ||
    obj.doseNumber < 1 ||
    typeof obj.status !== 'string' ||
    !ADMINISTRATION_STATUSES.includes(obj.status as ImmunizationAdministrationAssessment['status']) ||
    !isNonEmptyString(obj.reasonCode) ||
    (obj.dueFrom !== null && !isCalendarDate(obj.dueFrom)) ||
    (obj.dueUntil !== null && !isCalendarDate(obj.dueUntil)) ||
    typeof evidenceObj.matchedFactCount !== 'number' ||
    !Number.isInteger(evidenceObj.matchedFactCount) ||
    evidenceObj.matchedFactCount < 0 ||
    !Array.isArray(obj.sources) ||
    obj.sources.length < 1
  ) return null;

  const sources = obj.sources.map(parseSourceReference);
  if (sources.some((source) => source === null)) return null;
  return {
    ruleCode: obj.ruleCode,
    seriesCode: obj.seriesCode,
    doseCode: obj.doseCode,
    doseNumber: obj.doseNumber,
    status: obj.status as ImmunizationAdministrationAssessment['status'],
    reasonCode: obj.reasonCode,
    dueFrom: obj.dueFrom as string | null,
    dueUntil: obj.dueUntil as string | null,
    evidence: { matchedFactCount: evidenceObj.matchedFactCount },
    sources: sources as ImmunizationSourceReference[],
  };
}

export function parseImmunizationAdministrationResponse(
  data: unknown
): ImmunizationAdministrationResponse | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;
  if (
    obj.version !== CRECIENDO_IMMUNIZATION_VERSION ||
    !isNonEmptyString(obj.requestId) ||
    (obj.outcome !== 'created' && obj.outcome !== 'idempotent_replay') ||
    !isCalendarDate(obj.administeredOn) ||
    (obj.country !== 'CO' && obj.country !== 'US') ||
    !isNonEmptyString(obj.productCode) ||
    !isNonEmptyString(obj.packageVersion) ||
    !isNonEmptyString(obj.algorithmId) ||
    !Array.isArray(obj.assessments) ||
    obj.assessments.length > 48 ||
    !Array.isArray(obj.sources) ||
    obj.sources.length < 1 ||
    obj.sources.length > 16
  ) return null;

  const assessments = obj.assessments.map(parseAdministrationAssessment);
  const sources = obj.sources.map(parseSourceReference);
  if (assessments.some((assessment) => assessment === null) || sources.some((source) => source === null)) {
    return null;
  }

  return {
    version: CRECIENDO_IMMUNIZATION_VERSION,
    requestId: obj.requestId,
    outcome: obj.outcome,
    administeredOn: obj.administeredOn,
    country: obj.country,
    productCode: obj.productCode,
    packageVersion: obj.packageVersion,
    algorithmId: obj.algorithmId,
    assessments: assessments as ImmunizationAdministrationAssessment[],
    sources: sources as ImmunizationSourceReference[],
  };
}

export function parseImmunizationAdministrationDraftResponse(
  data: unknown
): ImmunizationAdministrationDraftResponse | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;
  if (
    obj.version !== CRECIENDO_IMMUNIZATION_DRAFT_VERSION ||
    !isNonEmptyString(obj.requestId) ||
    (obj.outcome !== 'created' && obj.outcome !== 'idempotent_replay') ||
    !isNonEmptyString(obj.draftId) ||
    !isIsoDateTime(obj.expiresAt) ||
    obj.confirmationRequired !== true
  ) return null;
  return {
    version: CRECIENDO_IMMUNIZATION_DRAFT_VERSION,
    requestId: obj.requestId,
    outcome: obj.outcome,
    draftId: obj.draftId,
    expiresAt: obj.expiresAt,
    confirmationRequired: true,
  };
}

export function parseVaccineDoseStatus(data: unknown): VaccineDoseStatus | null {
  if (!data || typeof data !== 'object') return null;

  const obj = data as Record<string, unknown>;
  if (
    typeof obj.id !== 'string' ||
    typeof obj.vaccineCode !== 'string' ||
    typeof obj.vaccineName !== 'string' ||
    typeof obj.doseNumber !== 'number' ||
    typeof obj.targetAgeMonths !== 'number' ||
    typeof obj.statusCode !== 'string'
  ) {
    return null;
  }

  const validStatuses: VaccineDoseStatusCode[] = [
    'APPLIED',
    'UPCOMING',
    'PENDING',
    'OVERDUE',
    'NOT_APPLICABLE',
    'DECLARED_CONTRAINDICATION',
    'NEEDS_REVIEW',
  ];

  if (!validStatuses.includes(obj.statusCode as VaccineDoseStatusCode)) {
    return null;
  }

  return {
    id: obj.id,
    vaccineCode: obj.vaccineCode,
    vaccineName: obj.vaccineName,
    doseNumber: obj.doseNumber,
    targetAgeMonths: obj.targetAgeMonths,
    statusCode: obj.statusCode as VaccineDoseStatusCode,
    dueDate: typeof obj.dueDate === 'string' ? obj.dueDate : undefined,
    appliedDate: typeof obj.appliedDate === 'string' ? obj.appliedDate : undefined,
    source: typeof obj.source === 'string' ? (obj.source as AdministrationSource) : undefined,
    notes: typeof obj.notes === 'string' ? obj.notes : undefined,
  };
}

export function parseImmunizationScheduleSummary(data: unknown): ImmunizationScheduleSummary | null {
  if (!data || typeof data !== 'object') return null;

  const obj = data as Record<string, unknown>;
  if (
    typeof obj.childId !== 'string' ||
    typeof obj.careSpaceId !== 'string' ||
    !obj.packageInfo ||
    typeof obj.packageInfo !== 'object' ||
    !Array.isArray(obj.doses)
  ) {
    return null;
  }

  const pkgObj = obj.packageInfo as Record<string, unknown>;
  if (
    typeof pkgObj.jurisdiction !== 'string' ||
    typeof pkgObj.packageVersion !== 'string' ||
    typeof pkgObj.effectiveDate !== 'string'
  ) {
    return null;
  }

  const parsedDoses: VaccineDoseStatus[] = [];
  for (const d of obj.doses) {
    const parsed = parseVaccineDoseStatus(d);
    if (parsed) {
      parsedDoses.push(parsed);
    }
  }

  return {
    childId: obj.childId,
    careSpaceId: obj.careSpaceId,
    packageInfo: {
      jurisdiction: pkgObj.jurisdiction as ImmunizationScheduleCountry,
      packageVersion: pkgObj.packageVersion,
      effectiveDate: pkgObj.effectiveDate,
    },
    doses: parsedDoses,
    evaluatedAt: typeof obj.evaluatedAt === 'string' ? obj.evaluatedAt : new Date().toISOString(),
  };
}

// Validate the scoped HTTP projection with the same parser used for administration results.
export function parseLocalImmunizationProjection(raw: unknown, childId: string, careSpaceId: string): readonly ImmunizationAdministrationAssessment[] | null {
  if (!raw || typeof raw !== 'object') return null;
  const body = raw as Record<string, unknown>;
  if (body.version !== CRECIENDO_IMMUNIZATION_VERSION || body.status !== 'ready' || body.country !== 'CO'
    || body.childId !== childId || body.careSpaceId !== careSpaceId
    || !Array.isArray(body.assessments) || body.assessments.length > 48) return null;
  const rows = body.assessments.map(parseAdministrationAssessment);
  return rows.every(row => row !== null) ? rows : null;
}
