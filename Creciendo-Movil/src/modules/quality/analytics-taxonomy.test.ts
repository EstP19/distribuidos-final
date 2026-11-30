import { trackAnalyticsEvent } from './analytics-taxonomy';

describe('AnalyticsTaxonomy (CR-14-03)', () => {
  test('allows safe technical analytics events with route, category, and duration', () => {
    const event = trackAnalyticsEvent({
      eventName: 'SCREEN_VIEW',
      category: 'NAVIGATION',
      route: '/(app)/chat',
      durationMs: 450,
    });

    expect(event.isValid).toBe(true);
    expect(event.sanitizedPayload.route).toBe('/(app)/chat');
  });

  test('strips forbidden PII/PHI fields from event payload', () => {
    const event = trackAnalyticsEvent({
      eventName: 'CHAT_SENT',
      category: 'INTERACTION',
      route: '/(app)/chat/123',
      rawPayload: {
        childName: 'Mateo',
        messageText: 'Tengo fiebre',
        durationMs: 200,
      },
    });

    expect(event.isValid).toBe(true);
    expect(event.sanitizedPayload.childName).toBeUndefined();
    expect(event.sanitizedPayload.messageText).toBeUndefined();
    expect(event.sanitizedPayload.durationMs).toBe(200);
  });
});
