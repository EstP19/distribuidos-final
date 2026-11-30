import { clearOutboxForChild } from './intake-outbox';
import { clearAllRemindersForChild } from './reminder-scheduler';

export type MedicationCleanupTrigger = 'LOGOUT' | 'CHILD_SWITCH' | 'CARE_SPACE_REVOKED' | 'CHILD_REMOVED';

export interface MedicationCleanupSummary {
  trigger: MedicationCleanupTrigger;
  childId: string;
  clearedReminders: boolean;
  clearedOutbox: boolean;
  cleanedAtIso: string;
}

export async function executeMedicationCleanup(
  childId: string,
  trigger: MedicationCleanupTrigger
): Promise<MedicationCleanupSummary> {
  await clearAllRemindersForChild(childId);
  await clearOutboxForChild(childId);

  return {
    trigger,
    childId,
    clearedReminders: true,
    clearedOutbox: true,
    cleanedAtIso: new Date().toISOString(),
  };
}
