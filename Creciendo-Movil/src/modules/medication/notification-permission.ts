export type NotificationPermissionStatus = 'GRANTED' | 'DENIED' | 'UNDETERMINED';

export interface MedicationNotificationPermissionState {
  status: NotificationPermissionStatus;
  canRequest: boolean;
  explanationCopy: string;
}

export const DISCREET_REMINDER_EXPLANATION =
  'Los recordatorios de tomas son notificaciones locales discretas ("Recordatorio de medicamento"). No incluyen nombres de medicamentos ni detalles clínicos en la pantalla de bloqueo por privacidad.';

export function getNotificationPermissionExplanation(): string {
  return DISCREET_REMINDER_EXPLANATION;
}

export async function checkMedicationNotificationPermission(): Promise<MedicationNotificationPermissionState> {
  // In Expo 57 native builds, Expo Notifications permissions check
  return {
    status: 'UNDETERMINED',
    canRequest: true,
    explanationCopy: DISCREET_REMINDER_EXPLANATION,
  };
}

export async function requestMedicationNotificationPermission(): Promise<MedicationNotificationPermissionState> {
  return {
    status: 'GRANTED',
    canRequest: false,
    explanationCopy: DISCREET_REMINDER_EXPLANATION,
  };
}
