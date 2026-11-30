import {
  buildSendMessagePayload,
  SendMessageGuard,
} from './send-message';

describe('Send Message (CR-13-17)', () => {
  test('buildSendMessagePayload generates payload with idempotency key', () => {
    const payload = buildSendMessagePayload({
      conversationId: 'c1',
      childId: 'child-1',
      text: '¿Puedo darle huevo?',
    });

    expect(payload).not.toBeNull();
    expect(payload?.conversationId).toBe('c1');
    expect(payload?.childId).toBe('child-1');
    expect(payload?.text).toBe('¿Puedo darle huevo?');
    expect(payload?.idempotencyKey).toContain('send-c1');
  });

  test('buildSendMessagePayload returns null for empty text', () => {
    expect(
      buildSendMessagePayload({
        conversationId: 'c1',
        childId: 'child-1',
        text: '   ',
      })
    ).toBeNull();
  });

  test('SendMessageGuard prevents double submit of same idempotency key', () => {
    const guard = new SendMessageGuard();
    const payload = buildSendMessagePayload({
      conversationId: 'c1',
      childId: 'child-1',
      text: 'Test',
    })!;

    expect(guard.canSubmit(payload.idempotencyKey)).toBe(true);
    guard.markSubmitted(payload.idempotencyKey);
    expect(guard.canSubmit(payload.idempotencyKey)).toBe(false);
  });
});
