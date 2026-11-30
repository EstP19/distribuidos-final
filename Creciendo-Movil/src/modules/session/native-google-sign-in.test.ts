import { GoogleAuthNativeAdapter, CreciendoNativeGoogleSignIn } from './native-google-sign-in';

describe('Native Google Sign-In Module', () => {
  test('executes auth successfully via adapter', async () => {
    const mockAdapter: GoogleAuthNativeAdapter = {
      signInAsync: jest.fn().mockResolvedValue({
        idToken: 'mock-google-id-token',
        accessToken: 'mock-google-access-token',
        user: {
          email: 'guardian@gmail.com',
          givenName: 'Ana',
          familyName: 'Martínez',
        },
      }),
    };

    const googleAuth = new CreciendoNativeGoogleSignIn(mockAdapter);
    const result = await googleAuth.signInWithGoogle();

    expect(result.type).toBe('success');
    if (result.type === 'success') {
      expect(result.credential.idToken).toBe('mock-google-id-token');
      expect(result.credential.user?.email).toBe('guardian@gmail.com');
    }
  });

  test('catches user cancellation cleanly', async () => {
    const cancellationErr = new Error('Sign in cancelled by user');
    (cancellationErr as any).code = 'SIGN_IN_CANCELLED';

    const mockAdapter: GoogleAuthNativeAdapter = {
      signInAsync: jest.fn().mockRejectedValue(cancellationErr),
    };

    const googleAuth = new CreciendoNativeGoogleSignIn(mockAdapter);
    const result = await googleAuth.signInWithGoogle();

    expect(result).toEqual({ type: 'cancelled' });
  });

  test('handles missing adapter gracefully', async () => {
    const googleAuth = new CreciendoNativeGoogleSignIn();
    const result = await googleAuth.signInWithGoogle();

    expect(result).toEqual({
      type: 'error',
      message: 'Google Sign-In native adapter is not configured.',
    });
  });
});
