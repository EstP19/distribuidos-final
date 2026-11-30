import { MedicationIntakeRecord } from './medication-contracts';

export interface QueuedIntakeEvent {
  id: string;
  childId: string;
  planId: string;
  actionType: 'MARK_TAKEN' | 'OMIT' | 'POSTPONE';
  record: MedicationIntakeRecord;
  idempotencyKey: string;
  createdAtIso: string;
  retryCount: number;
}

const outboxQueue: QueuedIntakeEvent[] = [];

export async function enqueueIntakeEvent(
  childId: string,
  planId: string,
  actionType: 'MARK_TAKEN' | 'OMIT' | 'POSTPONE',
  record: MedicationIntakeRecord,
  idempotencyKey: string
): Promise<QueuedIntakeEvent> {
  const queuedEvent: QueuedIntakeEvent = {
    id: `queue_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    childId,
    planId,
    actionType,
    record,
    idempotencyKey,
    createdAtIso: new Date().toISOString(),
    retryCount: 0,
  };

  outboxQueue.push(queuedEvent);
  return queuedEvent;
}

export async function getPendingIntakeOutbox(childId: string): Promise<QueuedIntakeEvent[]> {
  return outboxQueue.filter((ev) => ev.childId === childId);
}

export async function dequeueIntakeEvent(eventId: string): Promise<boolean> {
  const idx = outboxQueue.findIndex((ev) => ev.id === eventId);
  if (idx !== -1) {
    outboxQueue.splice(idx, 1);
    return true;
  }
  return false;
}

export async function clearOutboxForChild(childId: string): Promise<void> {
  for (let i = outboxQueue.length - 1; i >= 0; i--) {
    if (outboxQueue[i].childId === childId) {
      outboxQueue.splice(i, 1);
    }
  }
}
