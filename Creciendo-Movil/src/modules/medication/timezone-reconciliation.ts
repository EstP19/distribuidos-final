import { MedicationPlan } from './medication-contracts';
import { scheduleRemindersForPlan } from './reminder-scheduler';

export interface TimezoneReconciliationResult {
  requiresGuardianConfirmation: boolean;
  previousTimezone: string;
  currentTimezone: string;
  reconciledPlan?: MedicationPlan;
  message: string;
}

export async function reconcilePlanTimezone(
  plan: MedicationPlan,
  deviceTimezone: string,
  guardianConfirmed: boolean = false
): Promise<TimezoneReconciliationResult> {
  if (plan.timezone === deviceTimezone) {
    return {
      requiresGuardianConfirmation: false,
      previousTimezone: plan.timezone,
      currentTimezone: deviceTimezone,
      reconciledPlan: plan,
      message: 'Zona horaria sin cambios.',
    };
  }

  if (!guardianConfirmed) {
    return {
      requiresGuardianConfirmation: true,
      previousTimezone: plan.timezone,
      currentTimezone: deviceTimezone,
      message: `La zona horaria cambió de ${plan.timezone} a ${deviceTimezone}. ¿Desea mantener la hora local fija o ajustar las alarmas al nuevo huso horario?`,
    };
  }

  const reconciledPlan: MedicationPlan = {
    ...plan,
    timezone: deviceTimezone,
  };

  await scheduleRemindersForPlan(reconciledPlan);

  return {
    requiresGuardianConfirmation: false,
    previousTimezone: plan.timezone,
    currentTimezone: deviceTimezone,
    reconciledPlan,
    message: 'Recordatorios reprogramados exitosamente para la nueva zona horaria.',
  };
}
