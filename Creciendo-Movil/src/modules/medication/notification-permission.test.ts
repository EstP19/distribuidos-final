import {
  checkMedicationNotificationPermission,
  getNotificationPermissionExplanation,
  requestMedicationNotificationPermission,
} from './notification-permission';

describe('notification-permission service', () => {
  test('getNotificationPermissionExplanation returns discreet privacy copy', () => {
    const copy = getNotificationPermissionExplanation();
    expect(copy).toContain('discretas');
    expect(copy).toContain('No incluyen nombres de medicamentos');
  });

  test('checkMedicationNotificationPermission returns initial state', async () => {
    const state = await checkMedicationNotificationPermission();
    expect(state.status).toBe('UNDETERMINED');
    expect(state.canRequest).toBe(true);
  });

  test('requestMedicationNotificationPermission returns granted state', async () => {
    const state = await requestMedicationNotificationPermission();
    expect(state.status).toBe('GRANTED');
    expect(state.canRequest).toBe(false);
  });
});
