export type GrowthMeasurementType = 'WEIGHT' | 'LENGTH_HEIGHT' | 'HEAD_CIRCUMFERENCE';

export type MeasurementUnit = 'kg' | 'g' | 'cm' | 'm';

export type MeasurementMethod = 'STANDING_HEIGHT' | 'RECUMBENT_LENGTH' | 'SCALE_DIGITAL' | 'SCALE_ANALOG' | 'MEASURING_TAPE';

export type GrowthStandard = 'WHO_2006' | 'CDC_2000' | 'PAI_COLOMBIA';

export interface AnthropometryMeasurement {
  id: string;
  childId: string;
  careSpaceId: string;
  measurementType: GrowthMeasurementType;
  value: string | number;
  unit: MeasurementUnit;
  measuredAt: string; // ISO date
  localDate?: string; // Civil date supplied by the backend, never inferred from UTC.
  method?: MeasurementMethod;
  source: 'GUARDIAN_OBSERVATION' | 'CLINICIAN_ENTRY' | 'DEVICE_SYNC';
  notes?: string;
}

export interface AgeInfo {
  chronologicalAgeMonths: number;
  gestationalAgeWeeksAtBirth?: number;
  correctedAgeMonths?: number;
  isPremature: boolean;
}

export interface GrowthEvaluationResult {
  measurementId: string;
  childId: string;
  measurementType: GrowthMeasurementType;
  value: number;
  unit: MeasurementUnit;
  ageInfo: AgeInfo;
  standard: GrowthStandard;
  zScore: number;
  percentile: number;
  categoryLabel: string; // e.g. "Adecuado para la edad", "Alerta de Bajo Peso"
  isExtremeValue: boolean;
  evaluatedAt: string;
}

export type AnthropometrySubmitRequest = Omit<AnthropometryMeasurement, 'id'>;

export type AnthropometrySubmitResult =
  | {
      status: 'success';
      measurement: AnthropometryMeasurement;
      evaluation?: GrowthEvaluationResult;
    }
  | {
      status: 'error';
      code: 'UNAUTHORIZED' | 'INVALID_VALUE' | 'EXTREME_VALUE_REJECTED' | 'EVALUATION_FAILED';
      message: string;
    };

export function parseAnthropometryMeasurement(data: unknown): AnthropometryMeasurement | null {
  if (!data || typeof data !== 'object') return null;

  const obj = data as Record<string, unknown>;
  if (
    typeof obj.id !== 'string' ||
    typeof obj.childId !== 'string' ||
    typeof obj.careSpaceId !== 'string' ||
    typeof obj.value !== 'number' ||
    typeof obj.unit !== 'string' ||
    typeof obj.measuredAt !== 'string'
  ) {
    return null;
  }

  return {
    id: obj.id,
    childId: obj.childId,
    careSpaceId: obj.careSpaceId,
    measurementType: (obj.measurementType as GrowthMeasurementType) || 'WEIGHT',
    value: obj.value,
    unit: obj.unit as MeasurementUnit,
    measuredAt: obj.measuredAt,
    method: obj.method as MeasurementMethod | undefined,
    source: (obj.source as AnthropometryMeasurement['source']) || 'GUARDIAN_OBSERVATION',
    notes: typeof obj.notes === 'string' ? obj.notes : undefined,
  };
}

export function parseGrowthEvaluationResult(data: unknown): GrowthEvaluationResult | null {
  if (!data || typeof data !== 'object') return null;

  const obj = data as Record<string, unknown>;
  if (
    typeof obj.measurementId !== 'string' ||
    typeof obj.childId !== 'string' ||
    typeof obj.zScore !== 'number' ||
    typeof obj.percentile !== 'number' ||
    typeof obj.categoryLabel !== 'string'
  ) {
    return null;
  }

  const ageInfoObj = (obj.ageInfo as Record<string, unknown>) || {};

  return {
    measurementId: obj.measurementId,
    childId: obj.childId,
    measurementType: (obj.measurementType as GrowthMeasurementType) || 'WEIGHT',
    value: typeof obj.value === 'number' ? obj.value : 0,
    unit: (obj.unit as MeasurementUnit) || 'kg',
    ageInfo: {
      chronologicalAgeMonths: typeof ageInfoObj.chronologicalAgeMonths === 'number' ? ageInfoObj.chronologicalAgeMonths : 0,
      gestationalAgeWeeksAtBirth: typeof ageInfoObj.gestationalAgeWeeksAtBirth === 'number' ? ageInfoObj.gestationalAgeWeeksAtBirth : undefined,
      correctedAgeMonths: typeof ageInfoObj.correctedAgeMonths === 'number' ? ageInfoObj.correctedAgeMonths : undefined,
      isPremature: Boolean(ageInfoObj.isPremature),
    },
    standard: (obj.standard as GrowthStandard) || 'WHO_2006',
    zScore: obj.zScore,
    percentile: obj.percentile,
    categoryLabel: obj.categoryLabel,
    isExtremeValue: Boolean(obj.isExtremeValue),
    evaluatedAt: typeof obj.evaluatedAt === 'string' ? obj.evaluatedAt : new Date().toISOString(),
  };
}

export const GROWTH_ANTHROPOMETRY_VERSION = 'creciendo.anthropometry.v1' as const;
export const GROWTH_SUMMARY_VERSION = 'creciendo.growth-summary.v1' as const;

export type BackendMeasurementType = 'weight' | 'recumbent_length' | 'standing_height' | 'head_circumference';
export type BackendMeasurementUnit = 'kg' | 'g' | 'lb' | 'oz' | 'lb_oz' | 'cm' | 'mm' | 'in';
export type BackendNormalizedUnit = 'kg' | 'cm';
export type BackendMeasurementMethod = 'digital_scale' | 'mechanical_scale' | 'length_board' | 'stadiometer' | 'tape_measure' | 'unknown';
export type BackendMeasurementProvenance = 'guardian' | 'professional' | 'import' | 'document' | 'chat';

export interface GrowthCreateMeasurementRequest {
  measurementType: BackendMeasurementType;
  value: string | { pounds: string; ounces: string };
  unit: BackendMeasurementUnit;
  occurredAt: string;
  measurementMethod?: BackendMeasurementMethod;
  provenanceType?: BackendMeasurementProvenance;
  sourceNote?: string;
}

export interface BackendAnthropometryMeasurement {
  id: string;
  measurementType: BackendMeasurementType;
  value: string;
  unit: BackendNormalizedUnit;
  occurredAt: string;
  localDate: string;
  timeZone: string;
  measurementMethod: BackendMeasurementMethod;
  provenanceType: BackendMeasurementProvenance;
  sourceNote?: string | null;
}

export interface BackendGrowthAssessmentUnavailable {
  status: 'rule_unavailable';
  reason: 'APPROVAL_UNAVAILABLE';
  indicator: null;
  ageBasis: null;
  ageDays: null;
  zScore: null;
  percentile: null;
}

export interface BackendGrowthSummaryPoint {
  occurredAt: string;
  measurementType: BackendMeasurementType;
  value: string;
  unit: BackendNormalizedUnit;
  indicator: 'weight_for_age' | 'length_for_age' | 'height_for_age' | 'weight_for_length' | 'weight_for_height' | 'head_circumference_for_age' | 'bmi_for_age';
  ageBasis: 'chronological' | 'corrected';
  ageDays: number;
  status: 'calculated' | 'rule_unavailable' | 'insufficient_data' | 'excluded';
  zScore: string | null;
  percentile: string | null;
  interpretation: 'within_expected' | 'review_required' | 'urgent_review' | 'unavailable';
  warnings: ('age_unavailable' | 'corrected_age_unavailable' | 'standard_unavailable' | 'dataset_unavailable' | 'numerical_instability' | 'insufficient_companion' | 'measurement_excluded' | 'transition_boundary' | 'precision_limited' | 'review_required')[];
  provenance: {
    standardKey: string;
    standardVersion: string;
    referenceCode: string;
    citationHandle: string;
  };
}

export interface BackendGrowthSummaryReady {
  version: typeof GROWTH_SUMMARY_VERSION;
  requestId: string;
  status: 'ready';
  code: null;
  points: BackendGrowthSummaryPoint[];
  chart?: BackendGrowthChart;
}

export interface BackendGrowthChart {
  currentAgeCompletedMonths: number | null;
  observations: readonly { measurementId: string; ageMonths: number; ageBasis: 'chronological' }[];
  copy: { summaryTitle: string; withinExpected: string; reviewRequired: string; unavailable: string; disclaimer: string };
}

export interface BackendAnthropometryCreateResponse {
  version: typeof GROWTH_ANTHROPOMETRY_VERSION;
  requestId: string;
  outcome: 'created' | 'idempotent_replay';
  measurement: BackendAnthropometryMeasurement;
  assessment: BackendGrowthAssessmentUnavailable;
}

export interface BackendAnthropometryListResponse {
  version: typeof GROWTH_ANTHROPOMETRY_VERSION;
  requestId: string;
  measurements: BackendAnthropometryMeasurement[];
  nextCursor: string | null;
}

export interface BackendGrowthSummaryUnavailable {
  version: typeof GROWTH_SUMMARY_VERSION;
  requestId: string;
  status: 'unavailable';
  code: 'RULE_UNAVAILABLE';
  points: [];
}

export type BackendGrowthSummaryResponse = BackendGrowthSummaryUnavailable | BackendGrowthSummaryReady;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isUuid(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
}

function isCalendarDatePrefix(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return false;
  const date = new Date(`${match[1]}-${match[2]}-${match[3]}T00:00:00.000Z`);
  return Number.isFinite(date.getTime())
    && date.getUTCFullYear() === Number(match[1])
    && date.getUTCMonth() + 1 === Number(match[2])
    && date.getUTCDate() === Number(match[3]);
}

function isInstant(value: unknown): value is string {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})$/u.test(value)
    && isCalendarDatePrefix(value)
    && Number.isFinite(Date.parse(value))
    && value.length <= 64;
}

function isUnsignedDecimal(value: unknown): value is string {
  return typeof value === 'string' && /^(?:0|[1-9][0-9]*)(?:\.[0-9]+)?$/u.test(value) && value.length <= 64;
}

function isSignedDecimal(value: unknown): value is string {
  return typeof value === 'string' && /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?$/u.test(value) && value.length <= 64;
}

function isOneOf<T extends string>(value: unknown, values: readonly T[]): value is T {
  return typeof value === 'string' && values.includes(value as T);
}

const BACKEND_TYPES: readonly BackendMeasurementType[] = ['weight', 'recumbent_length', 'standing_height', 'head_circumference'];
const BACKEND_UNITS: readonly BackendNormalizedUnit[] = ['kg', 'cm'];
const BACKEND_METHODS: readonly BackendMeasurementMethod[] = ['digital_scale', 'mechanical_scale', 'length_board', 'stadiometer', 'tape_measure', 'unknown'];
const BACKEND_PROVENANCE: readonly BackendMeasurementProvenance[] = ['guardian', 'professional', 'import', 'document', 'chat'];
const GROWTH_INDICATORS = ['weight_for_age', 'length_for_age', 'height_for_age', 'weight_for_length', 'weight_for_height', 'head_circumference_for_age', 'bmi_for_age'] as const;
const GROWTH_WARNINGS = ['age_unavailable', 'corrected_age_unavailable', 'standard_unavailable', 'dataset_unavailable', 'numerical_instability', 'insufficient_companion', 'measurement_excluded', 'transition_boundary', 'precision_limited', 'review_required'] as const;
const GROWTH_INTERPRETATIONS = ['within_expected', 'review_required', 'urgent_review', 'unavailable'] as const;

function parseBackendMeasurement(value: unknown): BackendAnthropometryMeasurement | null {
  if (!isRecord(value) || !isUuid(value.id) || !isOneOf(value.measurementType, BACKEND_TYPES) || !isUnsignedDecimal(value.value) || !isOneOf(value.unit, BACKEND_UNITS) || !isInstant(value.occurredAt) || typeof value.localDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/u.test(value.localDate) || typeof value.timeZone !== 'string' || value.timeZone.length === 0 || value.timeZone.length > 128 || !isOneOf(value.measurementMethod, BACKEND_METHODS) || !isOneOf(value.provenanceType, BACKEND_PROVENANCE) || (value.sourceNote !== undefined && value.sourceNote !== null && (typeof value.sourceNote !== 'string' || value.sourceNote.length > 500))) return null;
  return Object.freeze({
    id: value.id,
    measurementType: value.measurementType,
    value: value.value,
    unit: value.unit,
    occurredAt: value.occurredAt,
    localDate: value.localDate,
    timeZone: value.timeZone,
    measurementMethod: value.measurementMethod,
    provenanceType: value.provenanceType,
    sourceNote: value.sourceNote ?? null,
  });
}

export function parseBackendAnthropometryCreateResponse(data: unknown): BackendAnthropometryCreateResponse | null {
  if (!isRecord(data) || data.version !== GROWTH_ANTHROPOMETRY_VERSION || typeof data.requestId !== 'string' || data.requestId.length === 0 || !isOneOf(data.outcome, ['created', 'idempotent_replay'] as const)) return null;
  const measurement = parseBackendMeasurement(data.measurement);
  if (!measurement || !isRecord(data.assessment) || data.assessment.status !== 'rule_unavailable' || data.assessment.reason !== 'APPROVAL_UNAVAILABLE' || data.assessment.indicator !== null || data.assessment.ageBasis !== null || data.assessment.ageDays !== null || data.assessment.zScore !== null || data.assessment.percentile !== null) return null;
  return Object.freeze({
    version: GROWTH_ANTHROPOMETRY_VERSION,
    requestId: data.requestId,
    outcome: data.outcome,
    measurement,
    assessment: Object.freeze({ status: 'rule_unavailable' as const, reason: 'APPROVAL_UNAVAILABLE' as const, indicator: null, ageBasis: null, ageDays: null, zScore: null, percentile: null }),
  });
}

export function parseBackendAnthropometryListResponse(data: unknown): BackendAnthropometryListResponse | null {
  if (!isRecord(data) || data.version !== GROWTH_ANTHROPOMETRY_VERSION || typeof data.requestId !== 'string' || !Array.isArray(data.measurements) || (data.nextCursor !== null && typeof data.nextCursor !== 'string')) return null;
  const measurements = data.measurements.map(parseBackendMeasurement);
  if (measurements.some((measurement) => measurement === null)) return null;
  return Object.freeze({ version: GROWTH_ANTHROPOMETRY_VERSION, requestId: data.requestId, measurements: measurements as BackendAnthropometryMeasurement[], nextCursor: data.nextCursor });
}

function parseGrowthSummaryPoint(data: unknown): BackendGrowthSummaryPoint | null {
  if (!isRecord(data) || !isInstant(data.occurredAt) || !isOneOf(data.measurementType, BACKEND_TYPES) || !isUnsignedDecimal(data.value) || !isOneOf(data.unit, BACKEND_UNITS) || !isOneOf(data.indicator, GROWTH_INDICATORS) || !isOneOf(data.ageBasis, ['chronological', 'corrected'] as const) || typeof data.ageDays !== 'number' || !Number.isInteger(data.ageDays) || data.ageDays < 0 || data.ageDays > 10000 || !isOneOf(data.status, ['calculated', 'rule_unavailable', 'insufficient_data', 'excluded'] as const) || !isOneOf(data.interpretation, GROWTH_INTERPRETATIONS) || !Array.isArray(data.warnings) || data.warnings.length > 12 || data.warnings.some((warning) => !isOneOf(warning, GROWTH_WARNINGS)) || !isRecord(data.provenance) || typeof data.provenance.standardKey !== 'string' || data.provenance.standardKey.length === 0 || typeof data.provenance.standardVersion !== 'string' || data.provenance.standardVersion.length === 0 || typeof data.provenance.referenceCode !== 'string' || data.provenance.referenceCode.length === 0 || typeof data.provenance.citationHandle !== 'string' || !/^citation:v1:[a-f0-9]{64}$/u.test(data.provenance.citationHandle)) return null;
  const zScore = data.zScore === null ? null : isSignedDecimal(data.zScore) ? data.zScore : undefined;
  const percentile = data.percentile === null ? null : isUnsignedDecimal(data.percentile) ? data.percentile : undefined;
  if (zScore === undefined || percentile === undefined || (data.status === 'calculated') !== (zScore !== null && percentile !== null)) return null;
  return Object.freeze({
    occurredAt: data.occurredAt,
    measurementType: data.measurementType,
    value: data.value,
    unit: data.unit,
    indicator: data.indicator,
    ageBasis: data.ageBasis,
    ageDays: data.ageDays,
    status: data.status,
    zScore,
    percentile,
    interpretation: data.interpretation,
    warnings: [...data.warnings] as BackendGrowthSummaryPoint['warnings'],
    provenance: Object.freeze({
      standardKey: data.provenance.standardKey,
      standardVersion: data.provenance.standardVersion,
      referenceCode: data.provenance.referenceCode,
      citationHandle: data.provenance.citationHandle,
    }),
  });
}

export function parseBackendGrowthSummaryResponse(data: unknown): BackendGrowthSummaryResponse | null {
  if (!isRecord(data) || data.version !== GROWTH_SUMMARY_VERSION || typeof data.requestId !== 'string' || data.requestId.length === 0 || !Array.isArray(data.points)) return null;
  if (data.status === 'unavailable' && data.code === 'RULE_UNAVAILABLE' && data.points.length === 0) {
    return Object.freeze({ version: GROWTH_SUMMARY_VERSION, requestId: data.requestId, status: 'unavailable' as const, code: 'RULE_UNAVAILABLE' as const, points: [] as [] });
  }
  if (data.status !== 'ready' || data.code !== null || data.points.length > 48) return null;
  const points = data.points.map(parseGrowthSummaryPoint);
  if (points.some((point) => point === null)) return null;
  let chart: BackendGrowthChart | undefined;
  if (data.chart !== undefined) {
    const raw = data.chart;
    if (!isRecord(raw) || (raw.currentAgeCompletedMonths !== null && (typeof raw.currentAgeCompletedMonths !== 'number' || !Number.isInteger(raw.currentAgeCompletedMonths) || raw.currentAgeCompletedMonths < 0 || raw.currentAgeCompletedMonths > 2000)) || !Array.isArray(raw.observations) || raw.observations.length > 48 || !isRecord(raw.copy)) return null;
    if (raw.observations.some((point) => !isRecord(point) || !isUuid(point.measurementId) || typeof point.ageMonths !== 'number' || !Number.isFinite(point.ageMonths) || point.ageMonths < 0 || point.ageMonths > 2000 || point.ageBasis !== 'chronological')) return null;
    const copy = raw.copy;
    if (new Set(raw.observations.map((point) => (point as Record<string, unknown>).measurementId)).size !== raw.observations.length) return null;
    if (['summaryTitle', 'withinExpected', 'reviewRequired', 'unavailable', 'disclaimer'].some((key) => typeof copy[key] !== 'string' || copy[key].length === 0 || copy[key].length > (key === 'summaryTitle' ? 80 : 240))) return null;
    chart = { currentAgeCompletedMonths: raw.currentAgeCompletedMonths as number | null, observations: raw.observations as unknown as BackendGrowthChart['observations'], copy: raw.copy as unknown as BackendGrowthChart['copy'] };
  }
  return Object.freeze({ version: GROWTH_SUMMARY_VERSION, requestId: data.requestId, status: 'ready' as const, code: null, points: points as BackendGrowthSummaryPoint[], ...(chart ? { chart } : {}) });
}
