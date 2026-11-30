import { sanitizeLogData, sanitizeLogMessage } from './log-redaction';

describe('LogRedaction (CR-14-02)', () => {
  test('redacts sensitive keys from log data objects', () => {
    const rawData = {
      token: 'secret-bearer-token-12345',
      childName: 'Mateo Trujillo',
      weightKg: 12.5,
      statusCode: 200,
      authorization: 'Bearer eyJhbGciOi...',
    };

    const sanitized = sanitizeLogData(rawData);

    expect(sanitized.token).toBe('[REDACTED]');
    expect(sanitized.childName).toBe('[REDACTED]');
    expect(sanitized.authorization).toBe('[REDACTED]');
    expect(sanitized.weightKg).toBe(12.5);
    expect(sanitized.statusCode).toBe(200);
  });

  test('redacts bearer tokens and emails from log message text', () => {
    const rawMessage = 'User parent@example.com logged in with token eyJhbGciOi...';
    const sanitized = sanitizeLogMessage(rawMessage);

    expect(sanitized).not.toContain('parent@example.com');
    expect(sanitized).toContain('[REDACTED_EMAIL]');
  });
});
