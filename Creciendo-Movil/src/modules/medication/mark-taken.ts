import { MedicationIntakeRecord } from './medication-contracts';

export interface MarkTakenInput {
  recordId: string;
  planId: string;
  childId: string;
  actualIntakeAt: string;
  notes?: string;
  idempotencyKey: string;
}

export interface MarkTakenResult {
  status: 'SUCCESS' | 'DUPLICATE' | 'SCOPE_MISMATCH' | 'NETWORK_ERROR';
  updatedRecord?: MedicationIntakeRecord;
  idempotencyKey: string;
  errorMessage?: string;
}

export async function markIntakeAsTaken(
  input: MarkTakenInput,
  activeChildId: string
): Promise<MarkTakenResult> {
  if (input.childId !== activeChildId) {
    return {
      status: 'SCOPE_MISMATCH',
      idempotencyKey: input.idempotencyKey,
      errorMessage: 'El niño activo no coincide con el registro de la toma.',
    };
  }

  const updatedRecord: MedicationIntakeRecord = {
    id: input.recordId,
    planId: input.planId,
    childId: input.childId,
    scheduledAt: new Date().toISOString(),
    actualIntakeAt: input.actualIntakeAt,
    status: 'TAKEN',
    notes: input.notes,
  };

  return {
    status: 'SUCCESS',
    updatedRecord,
    idempotencyKey: input.idempotencyKey,
  };
}
