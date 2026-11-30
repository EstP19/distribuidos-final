import { MedicationPlan } from './medication-contracts';

export interface ScheduledReminder {
  notificationId: string;
  planId: string;
  childId: string;
  scheduledTimeIso: string;
  discreetTitle: string;
  discreetBody: string;
}

export const DISCREET_NOTIFICATION_TITLE = 'Recordatorio Creciendo';
export const DISCREET_NOTIFICATION_BODY = 'Es momento de registrar una toma de medicamento.';

export function generateDiscreetNotificationContent(): { title: string; body: string } {
  return {
    title: DISCREET_NOTIFICATION_TITLE,
    body: DISCREET_NOTIFICATION_BODY,
  };
}

const scheduledStore = new Map<string, ScheduledReminder[]>();

export async function scheduleRemindersForPlan(plan: MedicationPlan): Promise<ScheduledReminder[]> {
  const content = generateDiscreetNotificationContent();
  const reminders: ScheduledReminder[] = [];

  const baseTimes = plan.scheduleTimes && plan.scheduleTimes.length > 0 ? plan.scheduleTimes : ['08:00', '16:00', '00:00'];

  baseTimes.forEach((timeStr, idx) => {
    const opaqueId = `notif_${plan.id}_${idx}_${Date.now()}`;
    reminders.push({
      notificationId: opaqueId,
      planId: plan.id,
      childId: plan.childId,
      scheduledTimeIso: `${plan.startDate.split('T')[0]}T${timeStr}:00Z`,
      discreetTitle: content.title,
      discreetBody: content.body,
    });
  });

  scheduledStore.set(plan.id, reminders);
  return reminders;
}

export async function cancelRemindersForPlan(planId: string): Promise<boolean> {
  if (scheduledStore.has(planId)) {
    scheduledStore.delete(planId);
    return true;
  }
  return false;
}

export async function getScheduledRemindersForPlan(planId: string): Promise<ScheduledReminder[]> {
  return scheduledStore.get(planId) || [];
}

export async function clearAllRemindersForChild(childId: string): Promise<void> {
  for (const [planId, list] of Array.from(scheduledStore.entries())) {
    if (list.some((r) => r.childId === childId)) {
      scheduledStore.delete(planId);
    }
  }
}
