import { CreciendoAuthDeepLinks } from './auth-deep-links';

describe('PKCE and Recovery Deep-Link Handler', () => {
  test('parses PKCE auth callback deep link', () => {
    const handler = new CreciendoAuthDeepLinks();
    const url = 'creciendo://auth/callback?code=pkce_secret_code_123';

    const intent = handler.parseDeepLink(url);
    expect(intent).toEqual({
      type: 'pkce_callback',
      code: 'pkce_secret_code_123',
    });
  });

  test('parses password recovery deep link', () => {
    const handler = new CreciendoAuthDeepLinks();
    const url = 'creciendo://auth/reset-password?code=recovery_code_456&type=recovery';

    const intent = handler.parseDeepLink(url);
    expect(intent.type).toBe('recovery');
    if (intent.type === 'recovery') {
      expect(intent.code).toBe('recovery_code_456');
    }
  });

  test('parses email confirmation deep link', () => {
    const handler = new CreciendoAuthDeepLinks();
    const url = 'creciendo://auth/confirm-email?token_hash=email_token_hash_789&type=signup';

    const intent = handler.parseDeepLink(url);
    expect(intent).toEqual({
      type: 'email_confirmation',
      tokenHash: 'email_token_hash_789',
    });
  });

  test('deduplicates consumed deep links preventing double processing', () => {
    const handler = new CreciendoAuthDeepLinks();
    const url = 'creciendo://auth/callback?code=one_time_code';

    const firstConsume = handler.consumeDeepLink(url);
    expect(firstConsume.type).toBe('pkce_callback');

    const secondConsume = handler.consumeDeepLink(url);
    expect(secondConsume).toEqual({
      type: 'invalid',
      reason: 'Deep link has already been consumed',
    });
  });

  test('handles malformed or invalid URLs safely', () => {
    const handler = new CreciendoAuthDeepLinks();
    expect(handler.parseDeepLink('')).toEqual({
      type: 'invalid',
      reason: 'Empty or non-string URL',
    });
    expect(handler.parseDeepLink('creciendo://auth/unknown?foo=bar')).toEqual({
      type: 'invalid',
      reason: 'No recognized auth parameters in link',
    });
  });
});
