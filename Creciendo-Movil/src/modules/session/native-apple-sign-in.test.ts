import { setTestPlatform } from '../../../test/fakes/platform';
import { AppleAuthNativeAdapter, CreciendoNativeAppleSignIn } from './native-apple-sign-in';

describe('Native Sign in with Apple Module', () => {
  test('returns unavailable state on Android platforms', async () => {
    const restore = setTestPlatform('android');
    const appleAuth = new CreciendoNativeAppleSignIn();

    const available = await appleAuth.isPlatformAvailable();
    expect(available).toBe(false);

    const result = await appleAuth.signInWithApple();
    expect(result).toEqual({
      type: 'unavailable',
      reason: 'Sign in with Apple is only supported on iOS devices.',
    });

    restore();
  });

  test('executes auth successfully via adapter on iOS platform', async () => {
    const restore = setTestPlatform('ios');
    const mockAdapter: AppleAuthNativeAdapter = {
      isAvailableAsync: jest.fn().mockResolvedValue(true),
      performAuthAsync: jest.fn().mockResolvedValue({
        identityToken: 'mock-apple-identity-token',
        fullName: { givenName: 'María', familyName: 'García' },
        email: 'maria@example.com',
      }),
    };

    const appleAuth = new CreciendoNativeAppleSignIn(mockAdapter);
    const result = await appleAuth.signInWithApple();

    expect(result.type).toBe('success');
    if (result.type === 'success') {
      expect(result.credential.identityToken).toBe('mock-apple-identity-token');
      expect(result.credential.email).toBe('maria@example.com');
    }

    restore();
  });

  test('catches user cancellation cleanly without throwing errors', async () => {
    const restore = setTestPlatform('ios');
    const cancellationErr = new Error('The user canceled the authorization request');
    (cancellationErr as any).code = 'ERR_CANCELED';

    const mockAdapter: AppleAuthNativeAdapter = {
      isAvailableAsync: jest.fn().mockResolvedValue(true),
      performAuthAsync: jest.fn().mockRejectedValue(cancellationErr),
    };

    const appleAuth = new CreciendoNativeAppleSignIn(mockAdapter);
    const result = await appleAuth.signInWithApple();

    expect(result).toEqual({ type: 'cancelled' });

    restore();
  });
});
