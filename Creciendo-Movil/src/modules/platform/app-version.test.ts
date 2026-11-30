import { appVersionLabel } from './app-version';
let mockNative: any;
jest.mock('expo', () => ({ requireOptionalNativeModule: () => mockNative }));
jest.mock('expo-constants', () => ({ __esModule: true, default: { expoConfig: { version: '1.0.0', android: { versionCode: 8 } } } }));
test('displays the installed build instead of the stale config build', () => {
  mockNative = { applicationId: 'com.creciendo.app', nativeApplicationVersion: '1.0.0', nativeBuildVersion: '17' };
  expect(appVersionLabel()).toBe('Creciendo 1.0.0 (build 17)');
});
test('omits a build number when the native app identity is unavailable or belongs to Expo Go', () => {
  mockNative = null; expect(appVersionLabel()).toBe('Creciendo 1.0.0');
  mockNative = { applicationId: 'host.exp.exponent', nativeBuildVersion: '123' };
  expect(appVersionLabel()).toBe('Creciendo 1.0.0');
});
