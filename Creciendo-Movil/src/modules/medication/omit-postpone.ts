import { MedicationIntakeRecord } from './medication-contracts';

export interface IntakeActionInput {
  recordId: string;
  planId: string;
  childId: string;
  reason?: string;
  postponedUntilIso?: string;
  idempotencyKey: string;
}

export interface IntakeActionResult {
  status: 'SUCCESS' | 'SCOPE_MISMATCH' | 'INVALID_INPUT' | 'NETWORK_ERROR';
  updatedRecord?: MedicationIntakeRecord;
  idempotencyKey: string;
  errorMessage?: string;
}

export async function omitIntakeRecord(
  input: IntakeActionInput,
  activeChildId: string
): Promise<IntakeActionResult> {
  if (input.childId !== activeChildId) {
    return {
      status: 'SCOPE_MISMATCH',
      idempotencyKey: input.idempotencyKey,
      errorMessage: 'El niño activo no coincide con la toma omitida.',
    };
  }

  const updatedRecord: MedicationIntakeRecord = {
    id: input.recordId,
    planId: input.planId,
    childId: input.childId,
    scheduledAt: new Date().toISOString(),
    status: 'OMITTED',
    notes: input.reason || 'Omitida por el guardián',
  };

  return {
    status: 'SUCCESS',
    updatedRecord,
    idempotencyKey: input.idempotencyKey,
  };
}

export async function postponeIntakeRecord(
  input: IntakeActionInput,
  activeChildId: string
): Promise<IntakeActionResult> {
  if (input.childId !== activeChildId) {
    return {
      status: 'SCOPE_MISMATCH',
      idempotencyKey: input.idempotencyKey,
      errorMessage: 'El niño activo no coincide con la toma pospuesta.',
    };
  }

  if (!input.postponedUntilIso) {
    return {
      status: 'INVALID_INPUT',
      idempotencyKey: input.idempotencyKey,
      errorMessage: 'Debe especificar una nueva hora para posponer la toma.',
    };
  }

  const updatedRecord: MedicationIntakeRecord = {
    id: input.recordId,
    planId: input.planId,
    childId: input.childId,
    scheduledAt: input.postponedUntilIso,
    status: 'POSTPONED',
    notes: input.reason || 'Pospuesta por el guardián',
  };

  return {
    status: 'SUCCESS',
    updatedRecord,
    idempotencyKey: input.idempotencyKey,
  };
}
