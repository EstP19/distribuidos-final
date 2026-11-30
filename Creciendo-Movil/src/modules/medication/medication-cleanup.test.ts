import { executeMedicationCleanup } from './medication-cleanup';

describe('medication-cleanup service', () => {
  test('executes complete cleanup on LOGOUT', async () => {
    const summary = await executeMedicationCleanup('ch_1', 'LOGOUT');
    expect(summary.trigger).toBe('LOGOUT');
    expect(summary.childId).toBe('ch_1');
    expect(summary.clearedReminders).toBe(true);
    expect(summary.clearedOutbox).toBe(true);
  });

  test('executes complete cleanup on CHILD_SWITCH', async () => {
    const summary = await executeMedicationCleanup('ch_2', 'CHILD_SWITCH');
    expect(summary.trigger).toBe('CHILD_SWITCH');
    expect(summary.childId).toBe('ch_2');
  });
});
