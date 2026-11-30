import {
  clearOutboxForChild,
  dequeueIntakeEvent,
  enqueueIntakeEvent,
  getPendingIntakeOutbox,
} from './intake-outbox';
import { MedicationIntakeRecord } from './medication-contracts';

const sampleRecord: MedicationIntakeRecord = {
  id: 'rec_10',
  planId: 'plan_1',
  childId: 'ch_1',
  scheduledAt: '2026-03-01T08:00:00Z',
  status: 'TAKEN',
};

describe('intake-outbox service', () => {
  beforeEach(async () => {
    await clearOutboxForChild('ch_1');
    await clearOutboxForChild('ch_2');
  });

  test('enqueues intake events and filters by active child ID', async () => {
    const item1 = await enqueueIntakeEvent('ch_1', 'plan_1', 'MARK_TAKEN', sampleRecord, 'idem_1');
    await enqueueIntakeEvent('ch_2', 'plan_2', 'OMIT', { ...sampleRecord, childId: 'ch_2' }, 'idem_2');

    const pendingCh1 = await getPendingIntakeOutbox('ch_1');
    expect(pendingCh1.length).toBe(1);
    expect(pendingCh1[0].id).toBe(item1.id);
    expect(pendingCh1[0].actionType).toBe('MARK_TAKEN');
  });

  test('dequeues event after successful server sync', async () => {
    const item = await enqueueIntakeEvent('ch_1', 'plan_1', 'MARK_TAKEN', sampleRecord, 'idem_1');
    const dequeued = await dequeueIntakeEvent(item.id);
    expect(dequeued).toBe(true);

    const pending = await getPendingIntakeOutbox('ch_1');
    expect(pending.length).toBe(0);
  });

  test('clears outbox for child on child switch or logout', async () => {
    await enqueueIntakeEvent('ch_1', 'plan_1', 'MARK_TAKEN', sampleRecord, 'idem_1');
    await clearOutboxForChild('ch_1');

    const pending = await getPendingIntakeOutbox('ch_1');
    expect(pending.length).toBe(0);
  });
});
