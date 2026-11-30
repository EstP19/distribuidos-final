import { AssetRegistry } from 'react-native';

// Expo Asset 58 uses the root export; Jest Expo mocks the public subpath.
jest.spyOn(AssetRegistry, 'getAssetByID').mockImplementation(
  jest.requireMock('react-native/asset-registry').getAssetByID
);

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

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

const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

beforeAll(() => {
  console.error = (...args: unknown[]) => {
    const msg = typeof args[0] === 'string' ? args[0] : '';
    if (msg.includes('overlapping act() calls') || msg.includes('not wrapped in act(...)')) {
      return;
    }
    originalConsoleError(...args);
    throw new Error(`Unhandled console.error: ${args.join(' ')}`);
  };

  console.warn = (...args: unknown[]) => {
    const msg = typeof args[0] === 'string' ? args[0] : '';
    if (msg.includes('DateTimePicker: `onChange` is deprecated') || msg.includes('shadow*') || msg === 'InputAccessoryView is deprecated and will be removed in a future release.') {
      return;
    }
    originalConsoleWarn(...args);
    throw new Error(`Unhandled console.warn: ${args.join(' ')}`);
  };
});

afterAll(() => {
  console.error = originalConsoleError;
  console.warn = originalConsoleWarn;
});

afterEach(() => {
  jest.clearAllMocks();
});
