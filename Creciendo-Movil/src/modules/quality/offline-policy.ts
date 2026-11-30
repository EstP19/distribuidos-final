export type OperationType =
  | 'READ_GROWTH_HISTORY'
  | 'READ_IMMUNIZATION_RECORD'
  | 'READ_MEDICATION_REMINDERS'
  | 'STREAM_CHAT_MESSAGE'
  | 'PROCESS_OCR_DOCUMENT'
  | 'SAVE_DRAFT';

export interface OfflineEvaluationResult {
  allowed: boolean;
  isStaleWarningRequired: boolean;
  reason?: string;
}

export function evaluateOfflineOperation(
  op: OperationType,
  isOffline: boolean
): OfflineEvaluationResult {
  if (!isOffline) {
    return {
      allowed: true,
      isStaleWarningRequired: false,
    };
  }

  switch (op) {
    case 'READ_GROWTH_HISTORY':
    case 'READ_IMMUNIZATION_RECORD':
    case 'READ_MEDICATION_REMINDERS':
    case 'SAVE_DRAFT':
      return {
        allowed: true,
        isStaleWarningRequired: true,
        reason: 'Mostrando datos almacenados localmente en caché.',
      };

    case 'STREAM_CHAT_MESSAGE':
    case 'PROCESS_OCR_DOCUMENT':
    default:
      return {
        allowed: false,
        isStaleWarningRequired: false,
        reason: 'Requiere conexión a internet activa para consultar a Creciendo IA.',
      };
  }
}
