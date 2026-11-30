import { MedicationPlan, MedicationPlanState } from './medication-contracts';
import { cancelRemindersForPlan } from './reminder-scheduler';

export interface PlanStateUpdateResult {
  status: 'SUCCESS' | 'SCOPE_MISMATCH' | 'INVALID_TRANSITION' | 'NETWORK_ERROR';
  updatedPlan?: MedicationPlan;
  errorMessage?: string;
}

export async function updatePlanState(
  plan: MedicationPlan,
  targetState: MedicationPlanState,
  activeChildId: string
): Promise<PlanStateUpdateResult> {
  if (plan.childId !== activeChildId) {
    return {
      status: 'SCOPE_MISMATCH',
      errorMessage: 'El niño activo no coincide con el plan especificado.',
    };
  }

  if (plan.planState === 'CANCELLED' && targetState !== 'CANCELLED') {
    return {
      status: 'INVALID_TRANSITION',
      errorMessage: 'Un plan cancelado no puede reactivarse.',
    };
  }

  if (targetState === 'SUSPENDED' || targetState === 'CANCELLED') {
    await cancelRemindersForPlan(plan.id);
  }

  const updatedPlan: MedicationPlan = {
    ...plan,
    planState: targetState,
  };

  return {
    status: 'SUCCESS',
    updatedPlan,
  };
}
