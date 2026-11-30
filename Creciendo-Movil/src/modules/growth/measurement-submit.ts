import * as Crypto from 'expo-crypto';
import type { ActiveChildScope } from '../dashboard/active-child-state';
import { GrowthClient, type GrowthClientErrorCode } from './growth-client';
import {
  type AnthropometryMeasurement,
  type AnthropometrySubmitRequest,
  type AnthropometrySubmitResult,
  type BackendMeasurementMethod,
  type BackendMeasurementProvenance,
  type BackendMeasurementType,
  type BackendMeasurementUnit,
  type BackendAnthropometryMeasurement,
} from './growth-contracts';

export interface SubmitMeasurementOptions {
  readonly idempotencyKey?: string;
  readonly scope?: ActiveChildScope;
  readonly signal?: AbortSignal;
  /** @deprecated Extreme-value classification belongs to the backend package. */
  readonly isConfirmedExtreme?: boolean;
}

export interface MeasurementSubmitClientOptions {
  readonly growthClient?: GrowthClient;
}

const DECIMAL_LEXEME = /^(?:0|[1-9][0-9]*)(?:\.[0-9]+)?$/u;

function backendType(value: AnthropometrySubmitRequest['measurementType'], method: AnthropometrySubmitRequest['method']): BackendMeasurementType | null {
  if (value === 'WEIGHT') return 'weight';
  if (value === 'LENGTH_HEIGHT') return method === 'STANDING_HEIGHT' ? 'standing_height' : 'recumbent_length';
  if (value === 'HEAD_CIRCUMFERENCE') return 'head_circumference';
  return null;
}

function backendUnit(value: AnthropometrySubmitRequest['unit']): BackendMeasurementUnit | null {
  return value === 'kg' || value === 'g' || value === 'cm' ? value : null;
}

function backendMethod(value: AnthropometrySubmitRequest['method']): BackendMeasurementMethod | undefined {
  if (value === 'STANDING_HEIGHT') return 'stadiometer';
  if (value === 'RECUMBENT_LENGTH') return 'length_board';
  if (value === 'SCALE_DIGITAL') return 'digital_scale';
  if (value === 'SCALE_ANALOG') return 'mechanical_scale';
  if (value === 'MEASURING_TAPE') return 'tape_measure';
  return undefined;
}

function backendProvenance(value: AnthropometrySubmitRequest['source']): BackendMeasurementProvenance {
  if (value === 'CLINICIAN_ENTRY') return 'professional';
  if (value === 'DEVICE_SYNC') return 'import';
  return 'guardian';
}

function presentationMeasurement(scope: ActiveChildScope, value: BackendAnthropometryMeasurement): AnthropometryMeasurement {
  const measurementType = value.measurementType === 'weight' ? 'WEIGHT' : value.measurementType === 'head_circumference' ? 'HEAD_CIRCUMFERENCE' : 'LENGTH_HEIGHT';
  const method = value.measurementMethod === 'stadiometer' ? 'STANDING_HEIGHT' : value.measurementMethod === 'length_board' ? 'RECUMBENT_LENGTH' : value.measurementMethod === 'digital_scale' ? 'SCALE_DIGITAL' : value.measurementMethod === 'mechanical_scale' ? 'SCALE_ANALOG' : value.measurementMethod === 'tape_measure' ? 'MEASURING_TAPE' : undefined;
  const source = value.provenanceType === 'professional' ? 'CLINICIAN_ENTRY' : value.provenanceType === 'import' ? 'DEVICE_SYNC' : 'GUARDIAN_OBSERVATION';
  return Object.freeze({ id: value.id, childId: scope.childId, careSpaceId: scope.careSpaceId, measurementType, value: value.value, unit: value.unit, measuredAt: value.occurredAt, method, source, notes: value.sourceNote ?? undefined });
}

function mapError(code: GrowthClientErrorCode): Extract<AnthropometrySubmitResult, { status: 'error' }>['code'] {
  if (code === 'NOT_AUTHORIZED') return 'UNAUTHORIZED';
  if (code === 'INVALID_REQUEST') return 'INVALID_VALUE';
  return 'EVALUATION_FAILED';
}

export class MeasurementSubmitClient {
  private readonly growthClient: GrowthClient;
  private readonly pendingIdempotencyKeys = new Map<string, string>();

  public constructor(options: MeasurementSubmitClientOptions = {}) {
    this.growthClient = options.growthClient ?? new GrowthClient();
  }

  public async submitMeasurement(request: AnthropometrySubmitRequest, options: SubmitMeasurementOptions = {}): Promise<AnthropometrySubmitResult> {
    const scope = options.scope;
    if (!scope || !request.childId || !request.careSpaceId || request.childId !== scope.childId || request.careSpaceId !== scope.careSpaceId) return { status: 'error', code: 'UNAUTHORIZED', message: 'Acceso no autorizado o contexto de niño inválido.' };
    const type = backendType(request.measurementType, request.method);
    const unit = backendUnit(request.unit);
    const value = typeof request.value === 'string' ? request.value.trim() : Number.isFinite(request.value) ? String(request.value) : '';
    if (!type || !unit || !DECIMAL_LEXEME.test(value) || !request.measuredAt) return { status: 'error', code: 'INVALID_VALUE', message: 'La medición contiene datos inválidos.' };
    const requestKey = JSON.stringify([scope.guardianId, scope.careSpaceId, scope.childId, type, value, unit, request.measuredAt, backendMethod(request.method) ?? null, backendProvenance(request.source), request.notes ?? null]);
    const ownsGeneratedKey = !options.idempotencyKey;
    const idempotencyKey = options.idempotencyKey ?? this.pendingIdempotencyKeys.get(requestKey) ?? `growth-${Crypto.randomUUID()}`;
    if (ownsGeneratedKey) this.pendingIdempotencyKeys.set(requestKey, idempotencyKey);
    const result = await this.growthClient.createMeasurement({
      scope,
      idempotencyKey,
      signal: options.signal,
      request: { measurementType: type, value, unit, occurredAt: request.measuredAt, measurementMethod: backendMethod(request.method), provenanceType: backendProvenance(request.source), ...(request.notes ? { sourceNote: request.notes } : {}) },
    });
    if (!result.ok) {
      if (ownsGeneratedKey && result.code !== 'NETWORK_ERROR' && result.code !== 'SERVICE_UNAVAILABLE') this.pendingIdempotencyKeys.delete(requestKey);
      return { status: 'error', code: mapError(result.code), message: 'No se pudo registrar la medición. Conservamos los datos para reintentar.' };
    }
    if (ownsGeneratedKey) this.pendingIdempotencyKeys.delete(requestKey);
    return { status: 'success', measurement: presentationMeasurement(scope, result.measurement) };
  }
}

export const measurementSubmitClient = new MeasurementSubmitClient();
