import {
  adjustDateForSilentHours,
  formatSilentHoursRange,
  SilentHoursConfig,
  saveReminderPreferences,
  loadReminderPreferences,
  syncChildReminders,
} from './notification-service';
import * as Notifications from 'expo-notifications';

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  setNotificationChannelAsync: jest.fn().mockResolvedValue({}),
  getAllScheduledNotificationsAsync: jest.fn().mockResolvedValue([]),
  cancelScheduledNotificationAsync: jest.fn().mockResolvedValue({}),
  scheduleNotificationAsync: jest.fn().mockResolvedValue('notif-123'),
  AndroidImportance: { HIGH: 4 },
  AndroidNotificationPriority: { HIGH: 'high' },
  SchedulableTriggerInputTypes: { DATE: 'date' },
}));

describe('Notification Service & Reminders Logic', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
  });

  test('formatSilentHoursRange properly formats standard time ranges in Spanish', () => {
    const formatted1 = formatSilentHoursRange(21, 0, 7, 0);
    expect(formatted1).toBe('De 9:00 p. m. a 7:00 a. m.');

    const formatted2 = formatSilentHoursRange(22, 30, 6, 15);
    expect(formatted2).toBe('De 10:30 p. m. a 6:15 a. m.');

    const formatted3 = formatSilentHoursRange(13, 0, 15, 0);
    expect(formatted3).toBe('De 1:00 p. m. a 3:00 p. m.');
  });

  test('adjustDateForSilentHours shifts notifications that fall within midnight-crossing silent hours', () => {
    const config: SilentHoursConfig = {
      startHour: 21,
      startMinute: 0,
      endHour: 7,
      endMinute: 0,
      formattedString: 'De 9:00 p. m. a 7:00 a. m.',
    };

    // Notification set to 11:30 PM (inside silent range)
    const nightDate = new Date(2026, 8, 24, 23, 30, 0);
    const adjusted = adjustDateForSilentHours(nightDate, config);

    // Should be moved to 7:30 AM next morning
    expect(adjusted.getHours()).toBe(7);
    expect(adjusted.getMinutes()).toBe(30);

    // Notification set to 2:00 PM (outside silent range)
    const dayDate = new Date(2026, 8, 24, 14, 0, 0);
    const unchanged = adjustDateForSilentHours(dayDate, config);
    expect(unchanged.getHours()).toBe(14);
    expect(unchanged.getMinutes()).toBe(0);
  });

  test('saves and loads reminder preferences accurately', async () => {
    const customPrefs = {
      remindVaccines: false,
      remindCheckups: true,
      remindGrowth: true,
      silentHours: {
        startHour: 22,
        startMinute: 0,
        endHour: 6,
        endMinute: 0,
        formattedString: 'De 10:00 p. m. a 6:00 a. m.',
      },
    };

    await saveReminderPreferences(customPrefs, 'child-test-1');
    const loaded = await loadReminderPreferences('child-test-1');

    expect(loaded.remindVaccines).toBe(false);
    expect(loaded.remindCheckups).toBe(true);
    expect(loaded.silentHours.startHour).toBe(22);
  });

  test('retired automatic sync does not create reminders from cached clinical data', async () => {
    expect(await syncChildReminders('child-123', 'Fixture')).toEqual({ scheduledCount: 0 });
    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  });
});
