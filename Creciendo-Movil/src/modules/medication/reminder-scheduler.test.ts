import { MedicationPlan } from './medication-contracts';
import {
  cancelRemindersForPlan,
  clearAllRemindersForChild,
  getScheduledRemindersForPlan,
  scheduleRemindersForPlan,
} from './reminder-scheduler';

const samplePlan: MedicationPlan = {
  id: 'plan_100',
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  planState: 'ACTIVE',
  validationCode: 'VALID',
  provenance: 'PRESCRIPTION_TRANSCRIPTION',
  medicineName: 'Amoxicilina 250mg/5ml',
  declaredQuantity: 5,
  quantityUnit: 'ml',
  route: 'ORAL',
  frequencyType: 'EVERY_N_HOURS',
  everyNHours: 8,
  scheduleTimes: ['08:00', '16:00', '00:00'],
  startDate: '2026-03-01T00:00:00Z',
  timezone: 'America/Bogota',
  createdAt: '2026-03-01T00:00:00Z',
};

describe('reminder-scheduler service', () => {
  beforeEach(async () => {
    await clearAllRemindersForChild('ch_1');
  });

  test('schedules discreet reminders for plan without disclosing medicine name in notification content', async () => {
    const reminders = await scheduleRemindersForPlan(samplePlan);
    expect(reminders.length).toBe(3);

    reminders.forEach((r) => {
      expect(r.discreetTitle).not.toContain('Amoxicilina');
      expect(r.discreetBody).not.toContain('Amoxicilina');
      expect(r.discreetTitle).toBe('Recordatorio Creciendo');
      expect(r.childId).toBe('ch_1');
    });

    const retrieved = await getScheduledRemindersForPlan('plan_100');
    expect(retrieved.length).toBe(3);
  });

  test('cancels reminders for a plan cleanly', async () => {
    await scheduleRemindersForPlan(samplePlan);
    const cancelled = await cancelRemindersForPlan('plan_100');
    expect(cancelled).toBe(true);

    const remaining = await getScheduledRemindersForPlan('plan_100');
    expect(remaining.length).toBe(0);
  });

  test('clears all reminders for a child on scope switch/logout', async () => {
    await scheduleRemindersForPlan(samplePlan);
    await clearAllRemindersForChild('ch_1');

    const remaining = await getScheduledRemindersForPlan('plan_100');
    expect(remaining.length).toBe(0);
  });
});
