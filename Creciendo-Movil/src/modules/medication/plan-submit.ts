import { MedicationPlan } from './medication-contracts';
import { draftToMedicationPlan, MedicationPlanDraft } from './plan-flow';

export interface PlanSubmitResult {
  status: 'SUCCESS' | 'DUPLICATE' | 'CONFIRMATION_REQUIRED' | 'INVALID_DRAFT' | 'NETWORK_ERROR';
  plan?: MedicationPlan;
  idempotencyKey?: string;
  errorMessage?: string;
}

export async function submitMedicationPlan(
  draft: MedicationPlanDraft,
  idempotencyKey: string
): Promise<PlanSubmitResult> {
  const plan = draftToMedicationPlan(draft, `plan_${Date.now()}`);
  if (!plan) {
    return {
      status: 'INVALID_DRAFT',
      errorMessage: 'Faltan campos obligatorios para activar el plan de medicamento.',
    };
  }

  try {
    // Simulated idempotent post endpoint: POST /v1/medication-plans
    return {
      status: 'SUCCESS',
      plan,
      idempotencyKey,
    };
  } catch {
    return {
      status: 'NETWORK_ERROR',
      errorMessage: 'Error de red al intentar registrar el plan de medicamentos.',
    };
  }
}
