import * as Notifications from 'expo-notifications';
import { getActiveChildNotifications, isCheckupReminderActive, scheduleCheckupReminder, syncChildReminders } from './notification-service';

let mockGuardian = 'guardian-a';
let mockChild = { childId: 'child-a', careSpaceId: 'space-a' };
let mockScheduled: any[] = [];
jest.mock('../platform/supabase-client', () => ({
  getSupabaseClient: () => ({ getSession: () => mockGuardian ? { guardianId: mockGuardian } : null }),
  getActiveChild: () => mockChild,
}));
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(), AndroidImportance: { HIGH: 4 }, SchedulableTriggerInputTypes: { DATE: 'date' },
  getPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  setNotificationChannelAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(async () => mockScheduled),
  scheduleNotificationAsync: jest.fn(async (request: any) => { mockScheduled.push({ identifier: 'receipt-a', ...request }); return 'receipt-a'; }),
  cancelScheduledNotificationAsync: jest.fn(async (id: string) => { mockScheduled = mockScheduled.filter(n => n.identifier !== id); }),
}));
const params = () => ({ childId: 'child-a', childName: 'Private child', checkupTitle: 'Private appointment', targetDate: new Date(Date.now() + 5 * 86400000) });
beforeEach(() => { jest.clearAllMocks(); mockGuardian = 'guardian-a'; mockChild = { childId: 'child-a', careSpaceId: 'space-a' }; mockScheduled = []; });

test('does not invent monthly alerts or enable automatic schedules from cache', async () => {
  expect(await getActiveChildNotifications('child-a', 'Private child')).toEqual([]);
  expect(await syncChildReminders('child-a', 'Private child')).toEqual({ scheduledCount: 0 });
  expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
});
test('lists only OS-confirmed reminders for the current guardian, care space and child', async () => {
  expect((await scheduleCheckupReminder(params())).success).toBe(true);
  const request = jest.mocked(Notifications.scheduleNotificationAsync).mock.calls[0][0];
  expect(JSON.stringify({ title: request.content.title, body: request.content.body })).not.toMatch(/Private/);
  expect(await isCheckupReminderActive('child-a')).toBe(true);
  expect(await getActiveChildNotifications('child-a', 'Private child')).toHaveLength(1);
  mockGuardian = 'guardian-b';
  expect(await getActiveChildNotifications('child-a', 'Private child')).toEqual([]);
  mockGuardian = 'guardian-a'; mockChild = { childId: 'child-a', careSpaceId: 'space-b' };
  expect(await isCheckupReminderActive('child-a')).toBe(false);
});
test('does not count canceled or permission-revoked reminders as active', async () => {
  await scheduleCheckupReminder(params()); mockScheduled = [];
  expect(await isCheckupReminderActive('child-a')).toBe(false);
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({ status: 'denied' } as any);
  expect(await getActiveChildNotifications('child-a', 'Private child')).toEqual([]);
  expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
});
test('compensates a scheduled notification when the child changes during the native request', async () => {
  jest.mocked(Notifications.scheduleNotificationAsync).mockImplementationOnce(async request => {
    mockScheduled.push({ identifier: 'stale', ...request });
    mockChild = { childId: 'child-b', careSpaceId: 'space-a' }; return 'stale';
  });
  expect((await scheduleCheckupReminder(params())).success).toBe(false);
  expect(mockScheduled).toEqual([]);
});
test('a native scheduling failure preserves the existing reminder', async () => {
  await scheduleCheckupReminder(params());
  jest.mocked(Notifications.scheduleNotificationAsync).mockRejectedValueOnce(Error('native failure'));
  expect((await scheduleCheckupReminder(params())).success).toBe(false);
  expect(mockScheduled).toHaveLength(1);
});
test('does not confirm a native receipt missing from the scheduled notification list', async () => {
  jest.mocked(Notifications.scheduleNotificationAsync).mockResolvedValueOnce('missing');
  expect((await scheduleCheckupReminder(params())).success).toBe(false);
});

test('denied permissions never confirm or create a reminder', async () => {
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({ status: 'denied' } as any);
  jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValueOnce({ status: 'denied' } as any);
  expect((await scheduleCheckupReminder(params())).success).toBe(false);
  expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
});
test('replacing a reminder preserves notifications belonging to another child', async () => {
  mockScheduled = [{ identifier: 'foreign', content: { data: { guardianId: 'guardian-a', careSpaceId: 'space-a', childId: 'child-b', type: 'checkup_upcoming', scheduledDate: new Date(Date.now() + 86400000).toISOString(), targetDate: params().targetDate.toISOString() } } }];
  expect((await scheduleCheckupReminder(params())).success).toBe(true);
  expect(mockScheduled.find(item => item.identifier === 'foreign')).toBeTruthy();
  expect(Notifications.cancelScheduledNotificationAsync).not.toHaveBeenCalledWith('foreign');
});
